import assert from "node:assert/strict";
import test from "node:test";
import vm from "node:vm";
import fs from "node:fs/promises";
const source = await fs.readFile(new URL("../extension/background.js", import.meta.url), "utf8");
function storage(values = {}) {
  return { values, async get(key) { return key === null ? { ...values } : typeof key === "string" ? { [key]: values[key] } : Object.fromEntries(key.map(k => [k, values[k]])); },
    async set(input) { Object.assign(values, input); }, async remove(keys) { for (const k of [].concat(keys)) delete values[k]; }, async setAccessLevel() {} };
}
function setup({ key = "", consent = true, reply = {} , status = 200 } = {}) {
  const calls = [];
  const local = storage({ aiDataConsent: { granted: consent, version: 2 } });
  const session = storage(key ? { deepseekUserApiKeySession: key } : {});
  const event = { addListener() {} };
  const context = vm.createContext({ Headers, Response, URL, TextDecoder, AbortController, setTimeout, clearTimeout, console,
    crypto: globalThis.crypto, importScripts() {},
    chrome: { storage: { local, session }, runtime: { onInstalled: event, onMessage: event }, action: { onClicked: event } },
    fetch: async (url, options) => { calls.push({ url, options }); return new Response(JSON.stringify(reply), { status, headers: { "content-type": "application/json" } }); }
  });
  vm.runInContext(source, context);
  return { context, calls, local, session };
}
const key = "sk-personal-test-key";
test("missing personal key blocks chat and search without network requests", async () => {
  const { context, calls } = setup();
  await assert.rejects(context.sendAiProxyRequest({ messages: [] }), e => e.code === "USER_API_KEY_REQUIRED");
  await assert.rejects(context.performWebSearch("人物", 2), e => e.code === "USER_API_KEY_REQUIRED");
  assert.equal(calls.length, 0);
});
test("consent must be granted before sending content", async () => {
  const { context, calls } = setup({ key, consent: false });
  await assert.rejects(context.sendAiProxyRequest({ messages: [] }), e => e.code === "AI_CONSENT_REQUIRED");
  assert.equal(calls.length, 0);
});
test("chat uses only personal authorization and fixed DeepSeek model", async () => {
  const { context, calls } = setup({ key, reply: { choices: [{ message: { content: "ok" } }] } });
  await context.sendAiProxyRequest({ messages: [{ role: "user", content: "摘要" }], maxTokens: 32, enforceJson: true, stream: false });
  assert.equal(calls.length, 1);
  assert.equal(calls[0].url, "https://api.deepseek.com/chat/completions");
  assert.equal(calls[0].options.headers.get("Authorization"), `Bearer ${key}`);
  assert.equal(calls[0].options.headers.has("X-DeepSeek-API-Key"), false);
  const body = JSON.parse(calls[0].options.body);
  assert.equal(body.model, "deepseek-v4-flash");
  assert.equal(body.response_format.type, "json_object");
  assert.equal(body.stream, false);
});
test("search goes directly to DeepSeek and normalizes unique evidence", async () => {
  const item = { type: "web_search_result", title: "人物", url: "https://example.com/person", content: "简介" };
  const { context, calls } = setup({ key, reply: { content: [{ type: "web_search_tool_result", content: [item, item] }] } });
  const results = await context.performWebSearch("人物", 2, "example.com");
  assert.equal(calls.length, 1);
  assert.equal(calls[0].url, "https://api.deepseek.com/anthropic/v1/messages");
  assert.equal(calls[0].options.headers.get("x-api-key"), key);
  assert.equal(JSON.parse(calls[0].options.body).tools[0].allowed_domains[0], "example.com");
  assert.equal(results.length, 1);
  assert.equal(results[0].content, "简介");
});
test("invalid key and insufficient balance do not retry another account", async () => {
  for (const status of [401, 402, 429]) {
    const { context, calls } = setup({ key, status, reply: { error: { message: "账户错误" } } });
    await assert.rejects(context.requestAiProxyCompletion({ messages: [] }), /账户错误/);
    assert.equal(calls.length, 1);
  }
});
test("key test requires no registration, and deleting a key blocks subsequent requests", async () => {
  const { context, calls, session, local } = setup();
  await context.testDeepSeekUserKey(key);
  assert.equal(calls.length, 1);
  assert.equal(calls[0].options.headers.Authorization, `Bearer ${key}`);
  await context.saveDeepSeekUserKey(key, false);
  assert.equal(session.values.deepseekUserApiKeySession, key);
  assert.equal(local.values.deepseekUserApiKey, undefined);
  await context.saveDeepSeekUserKey(key, true);
  assert.equal(session.values.deepseekUserApiKeySession, undefined);
  assert.equal(local.values.deepseekUserApiKey, key);
  await context.clearDeepSeekUserKey();
  await assert.rejects(context.sendAiProxyRequest({ messages: [] }), e => e.code === "USER_API_KEY_REQUIRED");
  assert.equal(calls.length, 1);
});
test("status performs no network requests and redirects cannot leak user keys", async () => {
  const { context, calls } = setup({ key });
  assert.equal((await context.getAiServiceStatus()).available, true);
  assert.equal(calls.length, 0);
  await assert.rejects(context.deepSeekFetch("https://example.com"), e => e.code === "INVALID_AI_ENDPOINT");
  assert.equal(calls.length, 0);
  await context.deepSeekFetch("https://api.deepseek.com/chat/completions");
  assert.equal(calls[0].options.redirect, "error");
});

const panelSource = await fs.readFile(new URL("../extension/sidepanel.js", import.meta.url), "utf8");
const panelStyles = await fs.readFile(new URL("../extension/sidepanel.css", import.meta.url), "utf8");
const consentGate = panelSource.slice(panelSource.indexOf("async function ensureAiConsent()"), panelSource.indexOf("async function revokeAiConsent()"));
test("generation UI prompts for a key before consent or generation", async () => {
  let prompts = 0;
  let consentReads = 0;
  const context = vm.createContext({
    chrome: { runtime: { sendMessage: async () => ({ ok: true, configured: false }) } },
    showKeyRequiredDialog() { prompts++; },
    async readAiConsent() { consentReads++; return true; }
  });
  vm.runInContext(consentGate, context);
  assert.equal(await context.ensureAiConsent(), false);
  assert.equal(prompts, 1);
  assert.equal(consentReads, 0);
});
test("configured and consented users pass the generation UI gate", async () => {
  const context = vm.createContext({
    chrome: { runtime: { sendMessage: async () => ({ ok: true, configured: true }) } },
    showKeyRequiredDialog() { throw new Error("Unexpected key prompt"); },
    async readAiConsent() { return true; }
  });
  vm.runInContext(consentGate, context);
  assert.equal(await context.ensureAiConsent(), true);
});

test("highlight card keeps a long title separate from the top-right timestamp", () => {
  assert.match(panelSource, /heading\.append\(title, range\)/u);
  assert.match(panelSource, /card\.append\(heading, originalLabel/u);
  assert.match(panelStyles, /\.clip-card-heading\s*\{[^}]*grid-template-columns:\s*minmax\(0, 1fr\) auto/su);
  assert.doesNotMatch(panelStyles, /\.clip-range\s*\{[^}]*position:\s*absolute/su);
});

test("highlight card aligns copy typography and fills the row with two large actions", () => {
  assert.match(panelStyles, /\.clip-card-heading h3,\s*\.clip-card-heading \.clip-range\s*\{[^}]*line-height:\s*1\.45/su);
  assert.match(panelStyles, /\.clip-card \.clip-copy-label\s*\{[^}]*font-size:\s*14px[^}]*font-weight:\s*700/su);
  assert.match(panelStyles, /\.clip-card \.clip-quote,\s*\.clip-card \.clip-reason\s*\{[^}]*font-size:\s*14px[^}]*line-height:\s*1\.7/su);
  assert.match(panelStyles, /\.clip-card \.clip-actions\s*\{[^}]*grid-template-columns:\s*repeat\(2, minmax\(0, 1fr\)\)[^}]*width:\s*100%/su);
  assert.match(panelStyles, /\.clip-card \.clip-actions button\s*\{[^}]*min-height:\s*44px[^}]*font-size:\s*14px/su);
});

test("custom highlight range accepts hours, minutes and raw seconds", () => {
  const start = panelSource.indexOf("function initializeCustomClipRange()");
  const end = panelSource.indexOf("async function generateClipCandidates()", start);
  const context = vm.createContext({});
  vm.runInContext(panelSource.slice(start, end), context);
  assert.equal(context.parseClipTime("01:02:03"), 3723);
  assert.equal(context.parseClipTime("02:30"), 150);
  assert.equal(context.parseClipTime("95"), 95);
  assert.equal(Number.isNaN(context.parseClipTime("01:72")), true);
});

test("highlight normalization keeps only the simplified knowledge-slice fields", () => {
  const { context } = setup();
  const result = context.normalizeClipCandidates({ clips: [{
    title: "转折片段", from: 0, to: 60, valueScore: 88,
    copyRecommendation: "这段内容解释了关键转折，适合直接分享给关注这一话题的读者。",
    scenarios: [
      { type: "短视频传播", fit: "高", title: "视频标题", advice: "保留转折背景" },
      { type: "深度文章", fit: "高", title: "文章标题", advice: "扩写文章" }
    ]
  }] }, [{ from: 0, to: 60, text: "一段完整的访谈内容。" }]);
  assert.equal(result.clips[0].valueScore, 88);
  assert.match(result.clips[0].copyRecommendation, /关键转折/);
  assert.equal("scenarios" in result.clips[0], false);
  assert.equal("valuePortrait" in result.clips[0], false);
});

test("highlight normalization keeps 30–60 second clips and shortens the displayed quote", () => {
  const { context } = setup();
  const longQuote = "真正重要的不是把每件事情都做到完美，而是在有限时间里识别最关键的问题，然后集中精力完成真正能够改变结果的行动，并接受其他部分暂时不够理想。";
  const result = context.normalizeClipCandidates({ clips: [
    { title: "太短片段", from: 0, to: 20, quote: longQuote, copyRecommendation: "这是一段长度不合要求的测试文案。", valueScore: 70 },
    { title: "有效片段", from: 20, to: 65, quote: longQuote, copyRecommendation: "这段话提醒我们把注意力留给真正重要的问题。", valueScore: 90 },
    { title: "太长片段", from: 65, to: 130, quote: longQuote, copyRecommendation: "这是一段长度不合要求的测试文案。", valueScore: 80 }
  ] }, [
    { from: 0, to: 20, text: longQuote },
    { from: 20, to: 65, text: longQuote },
    { from: 65, to: 130, text: longQuote }
  ]);
  assert.equal(result.clips.length, 1);
  assert.equal(result.clips[0].title, "有效片段");
  assert.ok(result.clips[0].quote.length <= 61);
});

test("transcript edit notification preserves stored and displayed AI results", async () => {
  const start = panelSource.indexOf("async function notifyGeneratedContentAfterTranscriptEdit()");
  const end = panelSource.indexOf("function renderTranscript(", start);
  let notice = "";
  const existing = { title: "已有结果" };
  const context = vm.createContext({ currentOverview: existing, currentClipRadar: existing, currentRemix: existing,
    setAiStatus(message) { notice = message; },
    chrome: { storage: { local: { remove() { throw new Error("Must preserve cache"); } }, session: { remove() { throw new Error("Must preserve cache"); } } } }
  });
  vm.runInContext(panelSource.slice(start, end), context);
  await context.notifyGeneratedContentAfterTranscriptEdit();
  assert.equal(context.currentOverview, existing);
  assert.equal(context.currentClipRadar, existing);
  assert.equal(context.currentRemix, existing);
  assert.match(notice, /已保留/);
});

test("new highlight output omits score details, production advice and songs", () => {
  const { context } = setup();
  const result = context.normalizeClipCandidates({ clips: [{ from: 0, to: 60, title: "片段", valueScore: 76,
    copyRecommendation: "一段可以直接发布的推荐文案，准确概括其中的核心观点。",
    scores: { emotionalIntensity: 90, depthOfThought: 60, storyTension: 80, spreadPotential: 70, practicalInspiration: 99 },
    scoreReasons: { storyTension: "转折前后的叙述形成冲突，同时保留必要背景。" },
    bgmSuggestions: [1, 2, 3].map(i => ({ title: `歌${i}`, artist: "歌手", reason: "情绪匹配" }))
  }] }, [{ from: 0, to: 60, text: "完整访谈内容" }]);
  assert.equal(result.clips[0].valueScore, 76);
  assert.equal("scores" in result.clips[0], false);
  assert.equal("scoreReasons" in result.clips[0], false);
  assert.equal("bgmSuggestions" in result.clips[0], false);
});

test("highlight generation requests eight candidates but accepts however many are returned", () => {
  const generationSource = source.slice(
    source.indexOf("async function generateClipCandidates(payload = {})"),
    source.indexOf("function normalizeClipCandidates(")
  );
  assert.match(generationSource, /minItems: 1/);
  assert.match(generationSource, /maxItems: 8/);
  assert.match(generationSource, /提取8个/);
  assert.match(generationSource, /发布到小红书、抖音等社交媒体/u);
  assert.match(generationSource, /1至3句话/);
  assert.match(generationSource, /认知突破、故事高潮、争议观点之一/);
  assert.match(generationSource, /每段时长必须控制在30至60秒/u);
  assert.match(generationSource, /建议1至2句、20至60个汉字/u);
  assert.match(generationSource, /情绪张力和共情入口/u);
  assert.doesNotMatch(generationSource, /情绪共鸣|金句传播/);

  const { context } = setup();
  const segments = Array.from({ length: 4 }, (_, index) => ({
    from: index * 60,
    to: (index + 1) * 60,
    text: `第${index + 1}段完整访谈内容`
  }));
  const result = context.normalizeClipCandidates({
    clips: segments.map((segment, index) => ({
      from: segment.from,
      to: segment.to,
      title: `片段${index + 1}`
    }))
  }, segments);
  assert.equal(result.clips.length, 4);
});

test("four valid AI highlights pass validation without a retry or local supplementation", () => {
  const { context } = setup();
  const segments = Array.from({ length: 12 }, (_, index) => ({
    from: index * 15,
    to: (index + 1) * 15,
    text: `第${index + 1}段谈到一个真正重要的选择，因为它会影响之后的生活方向。`
  }));
  const aiResult = context.normalizeClipCandidates({
    intro: "这些片段整理了访谈里值得反复回看的核心观点。",
    clips: Array.from({ length: 4 }, (_, index) => ({
      from: index * 45,
      to: index * 45 + 45,
      type: "认知突破",
      title: `推荐片段${index + 1}`,
      quote: segments[index * 3].text,
      copyRecommendation: "有些答案不会立刻出现，但这段话替我们说清了共同的困惑。",
      valueScore: 90 - index
    }))
  }, segments);
  assert.equal(aiResult.clips.length, 4);
  assert.deepEqual(Array.from(context.clipCandidateValidationIssues(aiResult)), []);
  const renderCheck = panelSource.slice(
    panelSource.indexOf("function isRenderableClipRadar(result)"),
    panelSource.indexOf("function renderClipCandidates(result)")
  );
  assert.match(renderCheck, /\.length >= 1/u);
  assert.doesNotMatch(renderCheck, /\.length >= 6/u);
});

test("content map never treats the video publisher as an interviewer fallback", () => {
  const { context } = setup();
  const overview = {
    interviewers: [],
    interviewees: [{ name: "莫言" }, { name: "余华" }]
  };
  context.canonicalizePeopleFromVideo(overview, {
    title: "今天是世界读书日，莫言与余华和年轻人谈谈心",
    publisher: "凝神绯红"
  });
  assert.deepEqual(Array.from(overview.interviewers), []);
  assert.deepEqual(
    Array.from(overview.interviewees, (person) => person.name),
    ["莫言", "余华"]
  );
});

test("content map correction preserves AI-confirmed person deletion", () => {
  const correctionSource = source.slice(
    source.indexOf("async function correctOverview(payload = {})"),
    source.indexOf("async function generateClipCandidates(payload = {})")
  );
  assert.doesNotMatch(correctionSource, /canonicalizePeopleFromVideo\(/);
});

test("remix can identify and apply guests without generating a content map", async () => {
  const start = panelSource.indexOf("async function identifyRemixGuests()");
  const end = panelSource.indexOf("function updateRemixGuestControl()", start);
  const requests = [];
  let applied;
  const context = vm.createContext({
    currentVideo: { bvid: "BVtest", cid: 1 }, currentOverview: null,
    transcriptSegments: [{ text: "嘉宾甲和嘉宾乙" }],
    elements: { identifyRemixGuests: { disabled: false }, remixGuestsStatus: { textContent: "" } },
    ensureAiConsent: async () => true,
    setModuleBusy: () => {},
    completeModuleProgress: async () => {},
    videoStorageKey: () => "identifiedPeopleV1:BVtest:1",
    transcriptForAi: () => [{ text: "嘉宾甲和嘉宾乙" }],
    chrome: { runtime: { sendMessage: async message => {
      requests.push(message);
      return { ok: true, people: { interviewees: [{ name: "嘉宾甲" }, { name: "嘉宾乙" }] } };
    } } },
    applyIdentifiedPeople: async people => { applied = people; return true; },
    loadSelectedRemix: async () => {}
  });
  vm.runInContext(panelSource.slice(start, end), context);
  context.sendRecoverableAiRequest = context.chrome.runtime.sendMessage;
  await context.identifyRemixGuests();
  assert.equal(requests.length, 1);
  assert.equal(requests[0].type, "IDENTIFY_REMIX_GUESTS");
  assert.equal(applied.interviewees.length, 2);
  assert.equal(context.elements.identifyRemixGuests.disabled, false);
  assert.match(context.elements.remixGuestsStatus.textContent, /可以选择/);
});
