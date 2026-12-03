import assert from "node:assert/strict";
import fs from "node:fs/promises";
import test from "node:test";
import vm from "node:vm";
import { IDBFactory } from "fake-indexeddb";

const [backgroundSource, asrSource, streamSource, storeSource, subtitleUtilsSource] = await Promise.all(
  ["background.js", "bailian-subtitles.js", "stream-utils.js", "bailian-subtitle-store.js", "bailian-subtitle-utils.js"].map((file) => fs.readFile(new URL(`../extension/${file}`, import.meta.url), "utf8"))
);
const bailianSource = subtitleUtilsSource + asrSource;
const tab = { id: 4, url: "https://www.bilibili.com/video/BV123ABC/?p=2", title: "测试视频" };
const panelUrl = "chrome-extension://example/sidepanel.html";
const sender = { url: panelUrl, tab };

function backgroundWithTracks(tracks, flags = {}, { indexedDB = new IDBFactory(), activeTab = tab } = {}) {
  const stored = {};
  const requests = [];
  const events = { addListener() {} };
  const session = {
    async get(key) { return { [key]: stored[key] }; },
    async set(data) { Object.assign(stored, data); },
    async remove(keys) { for (const key of [].concat(keys)) delete stored[key]; }
  };
  const context = vm.createContext({
    URL, URLSearchParams, AbortSignal, indexedDB, importScripts() {},
    chrome: {
      storage: { local: {}, session },
      runtime: { getURL: () => panelUrl, onMessage: events, onInstalled: events },
      action: { onClicked: events }, tabs: { get: async () => activeTab },
      declarativeNetRequest: { async updateSessionRules() {} }
    },
    async fetch(value) {
      const url = new URL(value);
      requests.push(url);
      let data;
      if (url.pathname === "/x/web-interface/view") {
        data = { aid: 1, pages: [{ cid: 101, page: 1 }, { cid: 102, page: 2 }] };
      } else if (url.pathname === "/x/player/wbi/v2") {
        data = { login_mid: 1, subtitle: { subtitles: tracks }, ...flags };
      } else if (url.pathname === "/x/player/playurl") {
        data = { dash: { audio: [{ baseUrl: "https://example.org/audio.m4s", backupUrl: ["https://cdn.bilivideo.com/audio.m4s"] }] } };
      } else if (url.hostname === "aisubtitle.hdslb.com") {
        return Response.json({ body: [{ from: 1, to: 2, content: "站内字幕" }] });
      } else {
        throw new Error(`Unexpected URL: ${url}`);
      }
      return Response.json({ code: 0, data });
    }
  });
  vm.runInContext(subtitleUtilsSource + storeSource + backgroundSource, context);
  return { context, requests, stored };
}

test("Bailian is offered only after Bilibili reports an empty subtitle track list", async () => {
  const empty = backgroundWithTracks([]);
  await assert.rejects(empty.context.loadTranscriptForActiveTab(tab), (error) => error.details.missingSubtitleVideo.cid === 102);
  for (const { tracks, flags, code } of [
    { tracks: [], flags: { need_login_subtitle: true, login_mid: 0 }, code: "LOGIN_REQUIRED" },
    { tracks: [{ lan: "en", subtitle_url: "https://aisubtitle.hdslb.com/native.json" }], code: "AI_SUBTITLE_NOT_FOUND" },
    { tracks: undefined, code: "AI_SUBTITLE_NOT_FOUND" }
  ]) {
    const blocked = backgroundWithTracks(tracks, flags);
    await assert.rejects(blocked.context.loadTranscriptForActiveTab(tab), (error) => error.code === code && !error.details.missingSubtitleVideo);
    assert.equal(blocked.requests.length, 2);
  }
});

test("Bailian selects audio for this part and reopens generated subtitles through the same transcript path", async () => {
  const { context, requests, stored } = backgroundWithTracks([]);
  const video = { bvid: "BV123ABC", cid: 102, page: 2 };
  const prepared = await context.prepareBailianSubtitles({ video }, sender);
  assert.equal(requests.at(-1).searchParams.get("cid"), "102");
  assert.deepEqual(Array.from(prepared.audioUrls), ["https://cdn.bilivideo.com/audio.m4s"]);
  const segments = [{ id: 0, from: 4, to: 6, text: "生成字幕" }];
  const saved = await context.saveBailianSubtitles({ video: prepared.video, segments }, sender);
  assert.equal(saved.track.label, "百炼生成字幕 · 已缓存");
  assert.equal(saved.page.tabId, tab.id);
  assert.deepEqual(structuredClone(stored.lastTranscript.segments), segments);
  assert.deepEqual(structuredClone((await context.loadTranscriptForActiveTab(tab)).segments), segments);
  await assert.rejects(context.saveBailianSubtitles({ video: { ...video, page: 1 }, segments }, sender), { code: "SUBTITLE_VIDEO_CHANGED" });
});

test("native Bilibili subtitles remain preferred over saved Bailian output", async () => {
  const { context, requests } = backgroundWithTracks([{ id: 2, lan: "ai-zh", subtitle_url: "https://aisubtitle.hdslb.com/native.json" }]);
  const video = { bvid: "BV123ABC", cid: 102, page: 2 };
  await context.BailianSubtitleStore.put("BV123ABC:102", [{ from: 1, to: 2, text: "缓存" }]);
  const prepared = await context.prepareBailianSubtitles({ video }, sender);
  assert.equal(prepared.transcript.segments[0].text, "站内字幕");
  assert.equal(requests.some((url) => url.pathname.endsWith("/playurl")), false);
});

test("Bailian persists different videos and parts across empty browser sessions without paying again", async () => {
  const indexedDB = new IDBFactory();
  const videos = [
    { bvid: "BV123ABC", cid: 102, page: 2, text: "第二集" },
    { bvid: "BV123ABC", cid: 101, page: 1, text: "第一集" },
    { bvid: "BV456DEF", cid: 102, page: 2, text: "另一视频" }
  ];
  for (const { bvid, cid, page, text } of videos) {
    const activeTab = { ...tab, url: `https://www.bilibili.com/video/${bvid}/?p=${page}` };
    const initial = backgroundWithTracks([], {}, { indexedDB, activeTab });
    await initial.context.saveBailianSubtitles({ video: { bvid, cid, page }, segments: [{ id: 0, from: 1, to: 2, text }] }, { ...sender, tab: activeTab });
    assert.equal(initial.stored.bailianTranscript, undefined);
  }
  for (const { bvid, cid, page, text } of videos) {
    const activeTab = { ...tab, url: `https://www.bilibili.com/video/${bvid}/?p=${page}` };
    const restarted = backgroundWithTracks([], { need_login_subtitle: true, login_mid: 0 }, { indexedDB, activeTab });
    const loaded = await restarted.context.prepareBailianSubtitles({ video: { bvid, cid, page } }, { ...sender, tab: activeTab });
    assert.equal(loaded.transcript.track.label, "百炼生成字幕 · 本地缓存");
    assert.equal(loaded.transcript.segments[0].text, text);
    assert.equal(restarted.requests.some((url) => url.pathname.endsWith("/playurl")), false);
  }
});

test("Bailian migrates an available session transcript and supports clearing the persistent cache", async () => {
  const indexedDB = new IDBFactory();
  const original = backgroundWithTracks([], {}, { indexedDB });
  original.stored.bailianTranscript = { video: { bvid: "BV123ABC", cid: 102, page: 2 }, segments: [{ id: 0, from: 1, to: 2, text: "旧缓存" }] };
  assert.equal((await original.context.loadTranscriptForActiveTab(tab)).track.label, "百炼生成字幕 · 本地缓存");

  const restarted = backgroundWithTracks([], {}, { indexedDB });
  assert.equal((await restarted.context.loadTranscriptForActiveTab(tab)).segments[0].text, "旧缓存");
  assert.equal((await restarted.context.clearSavedBailianSubtitles(sender)).ok, true);
  assert.equal(restarted.stored.lastTranscript, undefined);
  await assert.rejects(restarted.context.loadTranscriptForActiveTab(tab), { code: "AI_SUBTITLE_NOT_FOUND" });
});

test("Bailian cleans repeated cues from an existing local cache without fetching audio again", async () => {
  const { context, requests, stored } = backgroundWithTracks([]);
  const video = { bvid: "BV123ABC", cid: 102, page: 2 };
  const phrase = "其实人类也从来不是这样。";
  const original = [
    { id: 0, from: 3730, to: 3732, text: phrase.repeat(8) },
    { id: 1, from: 3730.025, to: 3732, text: phrase },
    { id: 2, from: 3732, to: 3734, text: phrase },
    { id: 3, from: 3736, to: 3743, text: phrase.repeat(3) }
  ];
  await context.BailianSubtitleStore.put("BV123ABC:102", original);

  const { transcript } = await context.prepareBailianSubtitles({ video }, sender);
  assert.equal(transcript.track.label, "百炼生成字幕 · 本地缓存");
  assert.deepEqual(Array.from(transcript.segments, ({ from, to, text }) => [from, to, text]), [
    [3730, 3732, phrase], [3732, 3734, phrase], [3736, 3743, phrase.repeat(3)]
  ]);
  assert.equal(stored.lastTranscript.segments, transcript.segments);
  assert.equal(requests.some((url) => url.pathname.endsWith("/playurl")), false);
});

test("Bailian preserves already-paid subtitles for the session when disk storage fails", async () => {
  const original = backgroundWithTracks([], {}, { indexedDB: { open() { throw new Error("fixture unavailable"); } } });
  await assert.rejects(original.context.prepareBailianSubtitles({ video: { bvid: "BV123ABC", cid: 102, page: 2 } }, sender), { code: "BAILIAN_CACHE_READ_FAILED" });
  const video = { bvid: "BV123ABC", cid: 102, page: 2 };
  const saved = await original.context.saveBailianSubtitles({ video, segments: [{ id: 0, from: 1, to: 2, text: "仍可使用" }] }, sender);
  assert.equal(saved.track.label, "百炼生成字幕 · 本次会话");
  assert.equal((await original.context.loadTranscriptForActiveTab(tab)).segments[0].text, "仍可使用");
});

test("Bailian sends one WAV per audio chunk and offsets vendor timestamps in seconds", async () => {
  const calls = [];
  const context = vm.createContext({
    Blob, AbortController,
    FileReader: class {
      async readAsDataURL(blob) {
        this.result = `data:${blob.type};base64,${Buffer.from(await blob.arrayBuffer()).toString("base64")}`;
        this.onload();
      }
    },
    async fetch(url, options) {
      calls.push({ url, options });
      return Response.json({ output: { sentence: { begin_time: 100, end_time: 800, text: "测试" } } });
    }
  });
  vm.runInContext(bailianSource, context);
  const sampleRate = 16000;
  const samples = new Float32Array(sampleRate * 301);
  const audio = { sampleRate, length: samples.length, numberOfChannels: 1, getChannelData: () => samples };
  const segments = await context.transcribeBilibiliAudio(audio, "test-key", new AbortController().signal, () => {});
  assert.deepEqual(JSON.parse(JSON.stringify(segments)), [
    { id: 0, from: 0.1, to: 0.8, text: "测试" },
    { id: 1, from: 300.1, to: 300.8, text: "测试" }
  ]);
  assert.equal(calls.length, 2);
  const chunkSeconds = [];
  for (const { url, options } of calls) {
    assert.equal(new URL(url).hostname, "dashscope.aliyuncs.com");
    assert.equal(options.headers.Authorization, "Bearer test-key");
    assert.equal(options.redirect, "error");
    assert.equal(options.headers["X-DashScope-SSE"], "enable");
    const request = JSON.parse(options.body);
    const encoded = request.input.messages[0].content[0].input_audio.data.split(",")[1];
    const wav = Buffer.from(encoded, "base64");
    assert.equal(wav.toString("ascii", 0, 4), "RIFF");
    assert.equal(wav.readUInt16LE(22), 1);
    assert.equal(wav.readUInt32LE(24), sampleRate);
    chunkSeconds.push(wav.readUInt32LE(40) / (sampleRate * 2));
  }
  assert.deepEqual(chunkSeconds.sort((a, b) => a - b), [1, 300]);
});

test("Bailian limits parallel requests, reports completions and preserves out-of-order timestamps", async () => {
  const waiting = [];
  const arrivals = [];
  const progress = [];
  let inFlight = 0;
  let maxInFlight = 0;
  const context = vm.createContext({
    Blob, AbortController,
    fetch(_url, { body }) {
      maxInFlight = Math.max(maxInFlight, ++inFlight);
      const data = JSON.parse(body).input.messages[0].content[0].input_audio.data;
      const id = Buffer.from(data, "base64").readInt16LE(44);
      const response = new Promise((resolve) => {
        waiting[id] = () => {
          inFlight--;
          const text = `第${id}段`;
          const word = { begin_time: 0, end_time: 500, text };
          const sentence = { ...word, words: [word, word] };
          resolve(Response.json({ output: { sentences: [sentence, sentence] } }));
        };
      });
      arrivals.push(id);
      return response;
    }
  });
  vm.runInContext(bailianSource, context);
  context.readBailianAudioData = async (wav) => Buffer.from(await wav.arrayBuffer()).toString("base64");
  const samples = new Float32Array(300 * 5);
  for (let index = 0; index < 5; index++) samples[index * 300] = (index + 1) / 32767;
  const audio = { sampleRate: 1, length: samples.length, numberOfChannels: 1, getChannelData: () => samples };
  const result = context.transcribeBilibiliAudio(audio, "fixture-key", new AbortController().signal, ({ completed, count, activeChunks }) => {
    progress.push([completed, count, Array.from(activeChunks)]);
  });
  await new Promise(setImmediate);
  assert.equal(arrivals.length, 4);
  waiting[2]();
  await new Promise(setImmediate);
  waiting[5]();
  waiting[4]();
  waiting[3]();
  waiting[1]();
  const segments = await result;
  assert.equal(maxInFlight, 4);
  assert.deepEqual(progress, [
    [0, 5, []], [0, 5, [1]], [0, 5, [1, 2]], [0, 5, [1, 2, 3]], [0, 5, [1, 2, 3, 4]],
    [1, 5, [1, 3, 4, 5]], [2, 5, [1, 3, 4]], [3, 5, [1, 3]], [4, 5, [1]], [5, 5, []]
  ]);
  assert.deepEqual(Array.from(segments, (segment) => [segment.from, segment.text]), [
    [0, "第1段"], [300, "第2段"], [600, "第3段"], [900, "第4段"], [1200, "第5段"]
  ]);
});

test("Bailian estimates the wait by parallel groups and recalibrates from actual completions", () => {
  const context = vm.createContext({});
  vm.runInContext(bailianSource, context);
  const { estimateBailianRemainingMs, formatBailianWait } = context;
  assert.equal(formatBailianWait(null), "正在估算剩余时间");
  assert.equal(formatBailianWait(estimateBailianRemainingMs(0, 0, 18)), "预计还需约 3 分钟");
  assert.equal(formatBailianWait(estimateBailianRemainingMs(0, 0, 7)), "预计还需约 2 分钟");
  assert.equal(estimateBailianRemainingMs(40_000, 0, 7), 72_000);
  assert.equal(estimateBailianRemainingMs(35_000, 3, 7), null);
  assert.equal(formatBailianWait(estimateBailianRemainingMs(36_000, 4, 7)), "预计还需约 1 分钟");
  assert.equal(formatBailianWait(estimateBailianRemainingMs(75_000, 4, 7)), "预计还需约 2 分钟");
  assert.equal(estimateBailianRemainingMs(10_000, 1, 18), null);
  assert.equal(estimateBailianRemainingMs(30_000, 4, 18), 120_000);
  assert.equal(estimateBailianRemainingMs(70_000, 8, 18), 105_000);
  assert.equal(estimateBailianRemainingMs(135_000, 16, 18), 33_750);
  assert.equal(estimateBailianRemainingMs(160_000, 18, 18), 0);
});

test("Bailian shows approximate minutes and keeps a one-minute floor", () => {
  const context = vm.createContext({});
  vm.runInContext(bailianSource, context);
  const { formatBailianWait } = context;
  assert.equal(formatBailianWait(71_000), "预计还需约 2 分钟");
  assert.equal(formatBailianWait(60_001), "预计还需约 2 分钟");
  assert.equal(formatBailianWait(60_000), "预计还需约 1 分钟");
  assert.equal(formatBailianWait(33_750), "预计还需约 1 分钟");
  assert.equal(formatBailianWait(-1000), "预计还需约 1 分钟");
});

test("Bailian displays active segment numbers without including completed gaps", () => {
  const context = vm.createContext({});
  vm.runInContext(bailianSource, context);
  const { formatBailianActiveChunks } = context;
  assert.equal(formatBailianActiveChunks([]), "");
  assert.equal(formatBailianActiveChunks([1, 2, 3, 4]), "正在处理第 1 到 4 段");
  assert.equal(formatBailianActiveChunks([2, 5, 6, 7]), "正在处理第 2、5 到 7 段");
  assert.equal(formatBailianActiveChunks([13]), "正在处理第 13 段");
});

test("Bailian stops in-flight requests when the user cancels", async () => {
  const started = [];
  const stopped = [];
  const context = vm.createContext({
    Blob, AbortController,
    fetch(_url, { signal }) {
      const index = started.push(signal);
      return new Promise((_, reject) => signal.addEventListener("abort", () => {
        stopped.push(index);
        reject(signal.reason);
      }, { once: true }));
    }
  });
  vm.runInContext(bailianSource, context);
  context.readBailianAudioData = async () => "fixture-wave";
  const samples = new Float32Array(300 * 5);
  const audio = { sampleRate: 1, length: samples.length, numberOfChannels: 1, getChannelData: () => samples };
  const controller = new AbortController();
  const result = context.transcribeBilibiliAudio(audio, "fixture-key", controller.signal, () => {});
  await new Promise(setImmediate);
  controller.abort(new Error("fixture cancelled"));
  await assert.rejects(result, /fixture cancelled/);
  assert.equal(started.length, 4);
  assert.deepEqual(stopped, [1, 2, 3, 4]);
});

function bailianSseResponse(events) {
  const encoded = new TextEncoder().encode(events.map((event) => `event:result\r\n:HTTP_STATUS/200\r\ndata:${JSON.stringify(event)}\r\n\r\n`).join(""));
  return new Response(new ReadableStream({
    start(controller) {
      // Deliberately split some event delimiters and UTF-8 code points across network reads.
      for (let offset = 0; offset < encoded.length; offset += 7) controller.enqueue(encoded.subarray(offset, offset + 7));
      controller.close();
    }
  }), { headers: { "Content-Type": "text/event-stream;charset=UTF-8" } });
}

test("Bailian keeps every finalized sentence in a five-minute streaming response", async () => {
  const context = vm.createContext({ TextDecoder, fetch: async () => bailianSseResponse([
    { output: { sentence: { sentence_id: 1, sentence_end: false, begin_time: 100, text: "错字" } } },
    { output: { sentence: { sentence_id: 1, sentence_end: true, begin_time: 100, end_time: 900, text: "第一句" } } },
    { output: { sentence: { sentence_id: 2, sentence_end: true, begin_time: 127000, end_time: 128000, text: "第二句" } } },
    { output: { sentence: { sentence_id: 2, sentence_end: true, begin_time: 127100, end_time: 128000, text: "第二句" } } },
    { output: { text: "第一句第二句最后一句", sentence: { sentence_id: 3, sentence_end: true, begin_time: 298000, end_time: 300000, text: "最后一句" } } }
  ]) });
  vm.runInContext(streamSource + bailianSource, context);
  const output = await context.requestBailianAudioChunk("fixture-wave", 16000, "fixture-key", new AbortController().signal);
  const segments = context.bailianSubtitleSegments(output, 300000, 300000);
  assert.deepEqual(Array.from(segments, ({ from, to, text }) => [from, to, text]), [
    [300.1, 300.9, "第一句"], [427.1, 428, "第二句"], [598, 600, "最后一句"]
  ]);
});

test("Bailian removes replayed timed words and keeps the same phrase spoken later", async () => {
  const word = (text, begin_time, end_time, punctuation) => ({ text, begin_time, end_time, punctuation });
  const sentence = (sentence_id, begin_time, end_time, text, words) => ({
    output: { sentence: { sentence_id, sentence_end: true, begin_time, end_time, text, words } }
  });
  const first = word("其实人类", 130000, 130600);
  const second = word("也从来不是这样", 130600, 132000, "。");
  const phrase = "其实人类也从来不是这样。";
  const context = vm.createContext({ TextDecoder, fetch: async () => bailianSseResponse([
    sentence(1, 130000, 132000, phrase, [first, second, first, second]),
    sentence(2, 130010, 132000, phrase, [word(first.text, 130010, 130600), second]),
    sentence(3, 132000, 134000, "我们讲理论的，讲康德。", [
      first, second, word("我们讲理论的", 132000, 133000, "，"), word("讲康德", 133000, 134000, "。")
    ]),
    sentence(4, 134000, 136000, phrase, [
      word(first.text, 134000, 134600), word(second.text, 134600, 136000, "。")
    ])
  ]) });
  vm.runInContext(streamSource + bailianSource, context);
  const output = await context.requestBailianAudioChunk("fixture-wave", 16000, "fixture-key", new AbortController().signal);
  const segments = context.bailianSubtitleSegments(output, 3600000, 300000);
  assert.deepEqual(Array.from(segments, ({ from, to, text }) => [from, to, text]), [
    [3730, 3732, phrase], [3732, 3734, "我们讲理论的，讲康德。"], [3734, 3736, phrase]
  ]);
});

test("Bailian rejects a stream that ends during an unfinished sentence or returns an inline error", async () => {
  const responses = [
    bailianSseResponse([
      { output: { sentence: { sentence_id: 1, sentence_end: true, begin_time: 100, end_time: 900, text: "第一句" } } },
      { output: { sentence: { sentence_id: 2, sentence_end: false, begin_time: 2000, text: "第二" } } }
    ]),
    bailianSseResponse([{ code: "InternalError" }])
  ];
  const context = vm.createContext({ TextDecoder, fetch: async () => responses.shift() });
  vm.runInContext(streamSource + bailianSource, context);
  const send = () => context.requestBailianAudioChunk("fixture-wave", 16000, "fixture-key", new AbortController().signal);
  await assert.rejects(send, /未收到完整字幕/);
  await assert.rejects(send, /转写过程中返回错误/);
});

test("Bailian retries short rate limits and stops immediately on exhausted quota", async () => {
  const replies = [
    Response.json({ code: "Throttling.RateQuota" }, { status: 429, headers: { "Retry-After": "0" } }),
    Response.json({ output: { text: "fixture" } }),
    Response.json({ code: "insufficient_quota" }, { status: 429 })
  ];
  const context = vm.createContext({ setTimeout, clearTimeout, async fetch() { return replies.shift(); } });
  vm.runInContext(bailianSource, context);
  const send = () => context.requestBailianAudioChunk("fixture-wave", 16000, "fixture-key", new AbortController().signal);
  assert.equal((await send()).text, "fixture");
  await assert.rejects(send, /额度不足/);
  assert.equal(replies.length, 0);
});

test("Bailian verification checks authentication without sending audio or storing the key", async () => {
  const calls = [];
  let status = 200;
  let payload = { success: true, output: { models: [] } };
  const context = vm.createContext({
    async fetch(url, options) {
      calls.push({ url, options });
      return Response.json(payload, { status });
    }
  });
  vm.runInContext(bailianSource, context);
  const signal = new AbortController().signal;
  await context.verifyBailianKey("fixture-key", signal);
  assert.equal(calls[0].url, "https://dashscope.aliyuncs.com/api/v1/models?page_size=1");
  assert.equal(calls[0].options.headers.Authorization, "Bearer fixture-key");
  assert.equal(calls[0].options.body, undefined);
  assert.equal(calls[0].options.redirect, "error");
  payload = { output: { models: [] } };
  await context.verifyBailianKey("fixture-key", signal);
  payload = { success: false, output: { models: [] } };
  await assert.rejects(context.verifyBailianKey("fixture-key", signal), /无法验证百炼 Key/);
  status = 401;
  await assert.rejects(context.verifyBailianKey("fixture-key", signal), /百炼鉴权失败/);
});

test("Bailian normalizes pasted keys and distinguishes empty, masked and unsupported values", () => {
  const context = vm.createContext({});
  vm.runInContext(bailianSource, context);
  const parse = context.parseBailianApiKey;
  assert.equal(parse(' DASHSCOPE_API_KEY="sk－te\u200Bst123" '), "sk-test123");
  assert.equal(parse("\uFEFF Bearer sk-test123 \n"), "sk-test123");
  assert.equal(parse("sk-AA._+~/-Bb=="), "sk-AA._+~/-Bb==");
  assert.equal(parse(" ", true), "");
  assert.throws(() => parse(" "), /请先粘贴/);
  assert.throws(() => parse("sk-••••1234"), /遮挡符号/);
  assert.throws(() => parse("sk-sp-fixture"), /Token Plan/);
  assert.throws(() => parse("sk-"), /完整/);
  assert.throws(() => parse("sk-first second"), /空格/);
});

test("Bailian moves the saved key between the browser session and device storage", async () => {
  const storage = () => {
    const state = {};
    return {
      state,
      async get(key) { return { [key]: state[key] }; },
      async set(values) { Object.assign(state, values); },
      async remove(key) { delete state[key]; }
    };
  };
  const session = storage();
  const local = storage();
  const context = vm.createContext({ chrome: { storage: { session, local } } });
  vm.runInContext(bailianSource, context);

  await context.saveBailianKey("session-fixture", false);
  assert.equal((await context.readBailianKey()).apiKey, "session-fixture");
  assert.deepEqual(local.state, {});
  await context.saveBailianKey("persistent-fixture", true);
  const persisted = await context.readBailianKey();
  assert.equal(persisted.apiKey, "persistent-fixture");
  assert.equal(persisted.remember, true);
  assert.deepEqual(session.state, {});
  await context.saveBailianKey("new-session-fixture", false);
  assert.equal((await context.readBailianKey()).remember, false);
  assert.deepEqual(local.state, {});
});
