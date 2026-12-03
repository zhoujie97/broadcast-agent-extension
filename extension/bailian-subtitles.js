const BAILIAN_ASR_ORIGIN = "https://dashscope.aliyuncs.com";
const BAILIAN_KEY_STORAGE = "bailianUserApiKey";
const BAILIAN_ASR_MODEL = "fun-asr-flash-2026-06-15";
const BAILIAN_SAMPLE_RATE = 16000;
const BAILIAN_CHUNK_SECONDS = 300;
const BAILIAN_MAX_PARALLEL_REQUESTS = 4;
// The observed 90-minute video took about three minutes across five groups of requests.
const BAILIAN_INITIAL_GROUP_WAIT_MS = 36_000;

function estimateBailianRemainingMs(elapsedMs, completed, count) {
  if (completed >= count) return 0;
  const parallel = BAILIAN_MAX_PARALLEL_REQUESTS;
  // Recalibrate the finish time once a full group provides a throughput sample.
  if (completed % parallel !== 0) return null;
  const elapsedPerGroup = completed ? elapsedMs / (completed / parallel) : BAILIAN_INITIAL_GROUP_WAIT_MS;
  return Math.ceil((count - completed) / parallel) * elapsedPerGroup;
}

function formatBailianWait(remainingMs) {
  if (remainingMs === null) return "正在估算剩余时间";
  return `预计还需约 ${Math.max(1, Math.ceil(remainingMs / 60_000))} 分钟`;
}

function formatBailianActiveChunks(activeChunks) {
  if (!activeChunks.length) return "";
  const ranges = [];
  for (const chunk of activeChunks) {
    const range = ranges.at(-1);
    if (range && chunk === range[1] + 1) range[1] = chunk;
    else ranges.push([chunk, chunk]);
  }
  const label = ranges.map(([first, last]) => first === last ? `${first}` : `${first} 到 ${last}`).join("、");
  return `正在处理第 ${label} 段`;
}

function parseBailianApiKey(value, allowEmpty = false) {
  const apiKey = String(value ?? "")
    .replace(/[\u200B-\u200F\u202A-\u202E\u2060\u2066-\u2069\uFEFF]/gu, "")
    .trim()
    .replace(/^(?:DASHSCOPE_API_KEY\s*=\s*|Bearer\s+)/i, "")
    .replace(/^(["'`])(.+)\1$/u, "$2")
    .trim()
    .replace(/^sk[\u2010-\u2015\u2212\uFF0D]/u, "sk-");

  if (!apiKey && allowEmpty) return "";
  if (!apiKey) throw new Error("请先粘贴百炼控制台复制的完整 API Key。");
  if (/[＊*•…]|\.{3}/u.test(apiKey)) throw new Error("当前内容含有遮挡符号，请从百炼控制台复制完整 Key。");
  if (apiKey.startsWith("sk-sp-")) throw new Error("这是 Token Plan Key。生成字幕请使用华北 2（北京）的百炼按量付费 Key。");
  if (!/^sk-[A-Za-z0-9._~+/-]+=*$/u.test(apiKey)) {
    throw new Error("请粘贴完整的 sk- 开头的百炼 API Key。请检查是否带有空格、标签或其他文字。");
  }
  return apiKey;
}

async function readBailianKey() {
  const [session, local] = await Promise.all([
    chrome.storage.session.get(BAILIAN_KEY_STORAGE),
    chrome.storage.local.get(BAILIAN_KEY_STORAGE)
  ]);
  const sessionKey = session[BAILIAN_KEY_STORAGE];
  const localKey = local[BAILIAN_KEY_STORAGE];
  return { apiKey: sessionKey || localKey || "", remember: !sessionKey && Boolean(localKey) };
}

async function saveBailianKey(apiKey, remember) {
  const [selected, other] = remember
    ? [chrome.storage.local, chrome.storage.session]
    : [chrome.storage.session, chrome.storage.local];
  await selected.set({ [BAILIAN_KEY_STORAGE]: apiKey });
  await other.remove(BAILIAN_KEY_STORAGE);
}

async function verifyBailianKey(apiKey, signal) {
  const response = await fetch(`${BAILIAN_ASR_ORIGIN}/api/v1/models?page_size=1`, {
    credentials: "omit",
    redirect: "error",
    signal,
    headers: { Authorization: `Bearer ${apiKey}` }
  });
  const result = await response.json().catch(() => null);
  if ([401, 403].includes(response.status) || result?.code === "InvalidApiKey") {
    throw new Error("百炼鉴权失败。请确认 Key 有效，且来自华北 2（北京）的按量付费服务。");
  }
  const hasModelList = result?.success !== false && Array.isArray(result?.output?.models);
  if (!response.ok || result?.code || (result?.success !== true && !hasModelList)) {
    throw new Error(`无法验证百炼 Key（HTTP ${response.status}），请稍后重试。`);
  }
}

async function decodeBilibiliAudio(urls, signal) {
  const context = new OfflineAudioContext(1, 1, BAILIAN_SAMPLE_RATE);
  for (const url of urls) {
    signal.throwIfAborted();
    try {
      const response = await fetch(url, { signal, credentials: "omit", redirect: "error" });
      if (!response.ok) continue;
      const buffer = await context.decodeAudioData(await response.arrayBuffer());
      if (buffer.length) return buffer;
    } catch {
      signal.throwIfAborted();
    }
  }
  throw new Error("无法下载或解码当前视频的音轨，请重新检测后再试。");
}

function encodeBailianWav(audio, start, end) {
  const channels = Array.from({ length: audio.numberOfChannels }, (_, index) => audio.getChannelData(index));
  const dataSize = (end - start) * 2;
  const wav = new DataView(new ArrayBuffer(44 + dataSize));
  wav.setUint32(0, 0x52494646); // RIFF
  wav.setUint32(4, 36 + dataSize, true);
  wav.setUint32(8, 0x57415645); // WAVE
  wav.setUint32(12, 0x666d7420); // fmt
  wav.setUint32(16, 16, true);
  wav.setUint16(20, 1, true); // PCM
  wav.setUint16(22, 1, true); // Mono
  wav.setUint32(24, audio.sampleRate, true);
  wav.setUint32(28, audio.sampleRate * 2, true);
  wav.setUint16(32, 2, true);
  wav.setUint16(34, 16, true);
  wav.setUint32(36, 0x64617461); // data
  wav.setUint32(40, dataSize, true);
  for (let position = start; position < end; position++) {
    let sample = 0;
    for (const channel of channels) sample += channel[position];
    sample = Math.max(-1, Math.min(1, sample / channels.length));
    wav.setInt16(44 + (position - start) * 2, Math.round(sample * (sample < 0 ? 32768 : 32767)), true);
  }
  return new Blob([wav.buffer], { type: "audio/wav" });
}

function readBailianAudioData(wav) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error("无法编码当前音频片段。"));
    reader.readAsDataURL(wav);
  });
}

function bailianSubtitleSegments(output, offsetMs, durationMs) {
  const sentences = Array.isArray(output?.sentences) ? output.sentences : [output?.sentence];
  const segments = [];
  const timedRange = (item) => {
    if (!Number.isFinite(item?.begin_time) || !Number.isFinite(item?.end_time)) return null;
    const start = Math.max(0, item.begin_time);
    const end = Math.min(durationMs, item.end_time);
    return end > start ? { from: (offsetMs + start) / 1000, to: (offsetMs + end) / 1000 } : null;
  };

  const drafts = sentences.map((sentence) => {
    const range = timedRange(sentence);
    const text = String(sentence?.text || "").trim();
    const fallback = range && text ? { ...range, text } : null;
    const words = Array.isArray(sentence?.words) ? sentence.words : [];
    const timedWords = words.map((word) => {
      const timing = timedRange(word);
      const text = String(word?.text || "") + String(word?.punctuation || "");
      return timing && text ? { ...timing, text } : null;
    });
    return {
      fallback,
      words: timedWords.every(Boolean)
        ? timedWords.filter((word) => !range || (word.from < range.to && word.to > range.from))
        : []
    };
  });
  const uniqueWords = new Set(BailianSubtitleUtils.uniqueTimedItems(drafts.flatMap(({ words }) => words)));

  for (const { fallback, words } of drafts) {
    if (!words.length && fallback) segments.push(fallback);
    let line = null;
    const orderedWords = words.filter((word) => uniqueWords.has(word)).sort((left, right) => left.from - right.from);
    for (const word of orderedWords) {
      // Keep the spacing supplied by the service; add a space between adjacent English tokens if needed.
      const space = line && /[A-Za-z0-9]$/.test(line.text) && /^[A-Za-z0-9]/.test(word.text) ? " " : "";
      line = line ? { ...line, to: Math.max(line.to, word.to), text: line.text + space + word.text } : { ...word };
      if (/[。！？；.!?;]\s*$/.test(line.text) || line.text.length >= 32 || line.to - line.from >= 6) {
        segments.push({ ...line, text: line.text.trim() });
        line = null;
      }
    }
    if (line) segments.push({ ...line, text: line.text.trim() });
  }
  if (!segments.length && (String(output?.text || "").trim() || sentences.some((sentence) => String(sentence?.text || "").trim()))) {
    throw new Error("百炼返回了文字，但缺少可用时间戳，请重试。");
  }
  return segments.filter((segment) => segment.text);
}

function waitForBailianRetry(delay, signal) {
  signal.throwIfAborted();
  return new Promise((resolve, reject) => {
    const abort = () => {
      clearTimeout(timer);
      reject(signal.reason);
    };
    const timer = setTimeout(() => {
      signal.removeEventListener("abort", abort);
      resolve();
    }, delay);
    signal.addEventListener("abort", abort, { once: true });
  });
}

async function readBailianSseOutput(body, signal) {
  if (!body) throw new Error("百炼没有返回可读取的转写结果。");
  const completedSentences = new Map();
  const pendingSentences = new Set();
  let text = "";
  let receivedOutput = false;

  for await (const block of StreamUtils.readSseBlocks(body)) {
    signal.throwIfAborted();
    const data = StreamUtils.getSseData(block);
    if (!data || data === "[DONE]") continue;
    let event;
    try {
      event = JSON.parse(data);
    } catch {
      throw new Error("百炼返回了无法解析的转写数据，请重试。");
    }
    if (event?.code) throw new Error("百炼在转写过程中返回错误，请稍后重试。");
    const output = event?.output;
    if (!output) continue;
    receivedOutput = true;
    if (typeof output.text === "string") text = output.text;
    const sentence = output.sentence;
    if (!sentence) continue;

    const id = `${sentence.channel_id ?? 0}:${sentence.sentence_id ?? sentence.begin_time}`;
    if (sentence.sentence_end === true) {
      pendingSentences.delete(id);
      completedSentences.set(id, sentence);
    } else if (!completedSentences.has(id) && (sentence.text?.trim() || sentence.words?.length)) {
      pendingSentences.add(id);
    }
  }
  signal.throwIfAborted();
  if (!receivedOutput || pendingSentences.size) {
    throw new Error("百炼转写连接提前结束，未收到完整字幕，请重试。");
  }
  return { text, sentences: [...completedSentences.values()] };
}

async function requestBailianAudioChunk(data, sampleRate, apiKey, signal) {
  const body = JSON.stringify({
    model: BAILIAN_ASR_MODEL,
    input: { messages: [{ role: "user", content: [{ type: "input_audio", input_audio: { data } }] }] },
    parameters: { format: "wav", sample_rate: String(sampleRate) }
  });

  for (let attempt = 0; ; attempt++) {
    signal.throwIfAborted();
    const response = await fetch(`${BAILIAN_ASR_ORIGIN}/api/v1/services/aigc/multimodal-generation/generation`, {
      method: "POST",
      redirect: "error",
      credentials: "omit",
      signal,
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json", "X-DashScope-SSE": "enable" },
      body
    });
    if (response.ok && response.headers.get("Content-Type")?.includes("text/event-stream")) {
      return readBailianSseOutput(response.body, signal);
    }
    const result = await response.json().catch(() => null);
    signal.throwIfAborted();
    if (response.ok && result?.output && !result.code) return result.output;
    if ([401, 403].includes(response.status) || result?.code === "InvalidApiKey") {
      throw new Error("百炼鉴权失败，请确认 Key 有效、属于华北 2（北京）且已开通模型服务。");
    }
    if (response.status === 429) {
      if (/AllocationQuota|insufficient_quota|QuotaLimit/i.test(result?.code || "")) {
        throw new Error("百炼额度不足，请检查账户额度后再试。");
      }
      const retryAfter = response.headers.get("Retry-After");
      const suggestedDelay = retryAfter && /^\d+$/u.test(retryAfter)
        ? Number(retryAfter) * 1000
        : Date.parse(retryAfter) - Date.now();
      const delay = Number.isFinite(suggestedDelay) ? Math.max(0, suggestedDelay) : 1000 * 2 ** attempt;
      if (attempt < 2 && delay <= 10000) {
        await waitForBailianRetry(delay, signal);
        continue;
      }
      throw new Error("百炼请求达到限额，请稍后重试。");
    }
    throw new Error(`百炼未完成转写（HTTP ${response.status}），请检查账户余额或稍后重试。`);
  }
}

async function transcribeBilibiliAudio(audio, apiKey, signal, onProgress) {
  signal.throwIfAborted();
  const chunkLength = audio.sampleRate * BAILIAN_CHUNK_SECONDS;
  const chunkCount = Math.ceil(audio.length / chunkLength);
  const results = new Array(chunkCount);
  const activeChunks = new Set();
  let nextChunk = 0;
  let completed = 0;
  const requests = new AbortController();
  const cancelRequests = () => requests.abort(signal.reason);
  signal.addEventListener("abort", cancelRequests, { once: true });
  const reportProgress = () => onProgress({ completed, count: chunkCount, activeChunks: [...activeChunks] });
  const processChunks = async () => {
    while (nextChunk < chunkCount) {
      requests.signal.throwIfAborted();
      const index = nextChunk++;
      const chunkNumber = index + 1;
      const start = index * chunkLength;
      const end = Math.min(start + chunkLength, audio.length);
      activeChunks.add(chunkNumber);
      reportProgress();
      const data = await readBailianAudioData(encodeBailianWav(audio, start, end));
      const output = await requestBailianAudioChunk(data, audio.sampleRate, apiKey, requests.signal);
      results[index] = bailianSubtitleSegments(output, start * 1000 / audio.sampleRate, (end - start) * 1000 / audio.sampleRate);
      activeChunks.delete(chunkNumber);
      completed++;
    }
    reportProgress();
  };

  let workers = [];
  try {
    reportProgress();
    workers = Array.from({ length: Math.min(BAILIAN_MAX_PARALLEL_REQUESTS, chunkCount) }, processChunks);
    await Promise.all(workers);
    signal.throwIfAborted();
  } catch (error) {
    requests.abort(error);
    await Promise.allSettled(workers);
    throw error;
  } finally {
    signal.removeEventListener("abort", cancelRequests);
  }

  const segments = BailianSubtitleUtils.normalizeCues(results.flat());
  if (!segments.length) throw new Error("没有识别到可用字幕，请确认当前分 P 有可辨识的语音。");
  return segments.map((segment, id) => ({ id, ...segment }));
}
