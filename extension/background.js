importScripts("person-utils.js", "content-utils.js", "stream-utils.js");
importScripts("prompts.js");
importScripts("ai-jobs.js", "publish-store.js", "publish-background.js");
importScripts("bailian-subtitle-utils.js", "bailian-subtitle-store.js");

const SUPPORTED_VIDEO_URL = /^https:\/\/www\.bilibili\.com\/video\/BV[a-zA-Z0-9]+/;
const AI_CONFIG = Object.freeze({
  chatUrl: "https://api.deepseek.com/chat/completions",
  searchUrl: "https://api.deepseek.com/anthropic/v1/messages",
  model: "deepseek-v4-flash",
  defaultMaxTokens: 4096
});
const DEEPSEEK_USER_KEY_LOCAL = "deepseekUserApiKey";
const DEEPSEEK_USER_KEY_SESSION = "deepseekUserApiKeySession";
const WEB_SEARCH_CACHE_TTL_MS = 30 * 60 * 1000;
const pendingWebSearches = new Map();

const storageAccessReady = Promise.all([
  setStorageAccessLevel(
    chrome.storage.local,
    "TRUSTED_AND_UNTRUSTED_CONTEXTS"
  ),
  setStorageAccessLevel(chrome.storage.session, "TRUSTED_CONTEXTS")
]);

function setStorageAccessLevel(storageArea, accessLevel) {
  try {
    return Promise.resolve(
      storageArea?.setAccessLevel?.({ accessLevel })
    ).catch(() => {});
  } catch {
    return Promise.resolve();
  }
}

chrome.runtime.onInstalled.addListener(() => {
  chrome.storage.session.remove("aiConfig").catch(() => {});
  chrome.storage.local.remove(["aiPreferences", "proxyInstallationId", "proxyAnonymousSession"]).catch(() => {});
  Promise.all([
    caches.delete("webllm/model"),
    caches.delete("webllm/config"),
    caches.delete("webllm/wasm")
  ]).catch(() => {});
  removeLegacyTranscriptAiCaches().catch(() => {});
});

chrome.action.onClicked.addListener(async (tab) => {
  if (!tab?.id || !SUPPORTED_VIDEO_URL.test(tab.url || "")) {
    if (tab?.id) {
      await showActionError(tab.id, "请先打开普通的 Bilibili BV 视频页面。");
    }
    return;
  }
  try {
    await storageAccessReady;
    await togglePanelInTab(tab.id);
    await clearActionError(tab.id);
  } catch (firstError) {
    console.warn("首次打开悬浮面板失败，正在重新注入页面脚本。", firstError);
    try {
      await storageAccessReady;
      await chrome.scripting.executeScript({
        target: { tabId: tab.id },
        files: ["ai-costs.js", "content.js"]
      });
      await togglePanelInTab(tab.id);
      await clearActionError(tab.id);
    } catch (error) {
      console.error("无法打开悬浮面板。", error);
      await showActionError(
        tab.id,
        `无法打开 VideoMind：${error?.message || "未知错误"}`
      );
    }
  }
});

async function togglePanelInTab(tabId) {
  const response = await chrome.tabs.sendMessage(tabId, {
    type: "TOGGLE_FLOATING_PANEL"
  });
  if (!response?.ok) {
    throw createError(
      response?.error?.code || "PANEL_OPEN_FAILED",
      response?.error?.message || "页面脚本没有成功打开悬浮面板。"
    );
  }
  return response;
}

async function showActionError(tabId, message) {
  await Promise.all([
    chrome.action.setBadgeBackgroundColor({ tabId, color: "#a8433b" }),
    chrome.action.setBadgeText({ tabId, text: "!" }),
    chrome.action.setTitle({ tabId, title: message })
  ]).catch(() => {});
}

async function clearActionError(tabId) {
  await Promise.all([
    chrome.action.setBadgeText({ tabId, text: "" }),
    chrome.action.setTitle({ tabId, title: "VideoMind" })
  ]).catch(() => {});
}

async function removeLegacyTranscriptAiCaches() {
  const [localValues, sessionValues] = await Promise.all([
    chrome.storage.local.get(null),
    chrome.storage.session.get(null)
  ]);
  const localKeys = Object.keys(localValues)
    .filter((key) =>
      key.startsWith("polishedTranscript:") ||
      key.startsWith("clipRadar:") ||
      key.startsWith("clipFavorites:") ||
      key.startsWith("contentValueRadarV3:") ||
      key.startsWith("contentValueRadarV4:") ||
      key.startsWith("contentValueRadarV5:") ||
      key.startsWith("contentValueRadarV6:") ||
      key.startsWith("contentValueRadarV7:") ||
      key.startsWith("contentMap:") ||
      key.startsWith("contentMapV2:") ||
      key.startsWith("contentMapV3:") ||
      key.startsWith("contentMapV4:") ||
      key.startsWith("contentMapV5:") ||
      key.startsWith("contentMapV6:") ||
      key.startsWith("contentMapV7:") ||
      key.startsWith("remix:") ||
      key.startsWith("remixV2:") ||
      key.startsWith("remixV3:") ||
      key.startsWith("remixV4:") ||
      key.startsWith("followupV2:") ||
      key.startsWith("followupV3:") ||
      key.startsWith("followupV4:")
    );
  const sessionKeys = Object.keys(sessionValues)
    .filter((key) => key.startsWith("speakerLabels:"));
  await Promise.all([
    localKeys.length ? chrome.storage.local.remove(localKeys) : Promise.resolve(),
    sessionKeys.length ? chrome.storage.session.remove(sessionKeys) : Promise.resolve()
  ]);
}

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message?.type === "CLEAR_AI_RECOVERY") {
    clearAiJobCache().then(() => sendResponse({ ok: true })).catch(error => sendResponse(toFailure(error)));
    return true;
  }
  if (message?.type?.startsWith("PUBLISH_") && message.type !== "PUBLISH_STATUS") {
    handlePublishMessage(message, sender).then(sendResponse).catch(error => sendResponse(toFailure(error)));
    return true;
  }
  const recoverableActions = {
    GENERATE_OVERVIEW: generateOverview, GENERATE_CLIP_CANDIDATES: generateClipCandidates,
    GENERATE_REMIX: generateRemix, GENERATE_FOLLOWUP: generateFollowup,
    SELECT_COLLAGE_SUBTITLES: selectCollageSubtitles,
    ASK_PODCAST: askPodcast, CORRECT_OVERVIEW: correctOverview,
    EXPLAIN_SEGMENT: payload => explainSegment(payload, message.force === true),
    IDENTIFY_REMIX_GUESTS: async payload => ({ ok: true, people: await identifyInterviewPeople(payload) })
  };
  if (message?.requestId && recoverableActions[message.type]) {
    runRecoverableAiJob(message, () => recoverableActions[message.type](message.payload))
      .then(sendResponse).catch(error => sendResponse(toFailure(error)));
    return true;
  }
  if (message?.type === "LOAD_TRANSCRIPT") {
    loadTranscriptForActiveTab()
      .then(sendResponse)
      .catch((error) => sendResponse(toFailure(error)));
    return true;
  }

  if (message?.type === "PREPARE_BAILIAN_SUBTITLES" || message?.type === "SAVE_BAILIAN_SUBTITLES") {
    const action = message.type === "PREPARE_BAILIAN_SUBTITLES"
      ? prepareBailianSubtitles
      : saveBailianSubtitles;
    action(message, sender).then(sendResponse).catch((error) => sendResponse(toFailure(error)));
    return true;
  }

  if (message?.type === "CLEAR_BAILIAN_SUBTITLES") {
    clearSavedBailianSubtitles(sender).then(sendResponse).catch((error) => sendResponse(toFailure(error)));
    return true;
  }

  if (message?.type === "SEEK_ACTIVE_VIDEO") {
    seekActiveVideo(message.seconds)
      .then(sendResponse)
      .catch((error) => sendResponse(toFailure(error)));
    return true;
  }

  if (message?.type === "GET_PLAYBACK_STATE") {
    getPlaybackState()
      .then(sendResponse)
      .catch((error) => sendResponse(toFailure(error)));
    return true;
  }

  if (["GET_DANMAKU_STATE", "CLOSE_DANMAKU"].includes(message?.type)) {
    sendVideoClipCommand(message.type, message).then(sendResponse).catch(error => sendResponse(toFailure(error)));
    return true;
  }

  if (message?.type === "PREPARE_COLLAGE_FRAME") {
    prepareCollageFrame(message.seconds)
      .then(sendResponse)
      .catch((error) => sendResponse(toFailure(error)));
    return true;
  }

  if (message?.type === "CAPTURE_VIDEO_FRAME") {
    captureActiveVideoFrame(message.danmakuConfirmed === true)
      .then(sendResponse)
      .catch((error) => sendResponse(toFailure(error)));
    return true;
  }

  if (message?.type === "PREPARE_VIDEO_CLIP_RECORDING") {
    sendVideoClipCommand("PREPARE_VIDEO_CLIP_RECORDING", message)
      .then(sendResponse)
      .catch((error) => sendResponse(toFailure(error)));
    return true;
  }

  if (message?.type === "START_VIDEO_CLIP_PLAYBACK") {
    sendVideoClipCommand("START_VIDEO_CLIP_PLAYBACK", message)
      .then(sendResponse)
      .catch((error) => sendResponse(toFailure(error)));
    return true;
  }

  if (message?.type === "CANCEL_VIDEO_CLIP_RECORDING") {
    sendVideoClipCommand("CANCEL_VIDEO_CLIP_RECORDING", message)
      .then(sendResponse)
      .catch((error) => sendResponse(toFailure(error)));
    return true;
  }

  if (message?.type === "SAVE_PAGE_NOTE") {
    savePageNote(message.payload, sender.tab)
      .then(sendResponse)
      .catch((error) => sendResponse(toFailure(error)));
    return true;
  }

  if (message?.type === "GET_ACTIVE_PAGE") {
    getActiveBilibiliTab()
      .then((tab) =>
        sendResponse({
          ok: true,
          page: {
            tabId: tab.id,
            title: tab.title || "",
            url: tab.url || ""
          }
        })
      )
      .catch((error) => sendResponse(toFailure(error)));
    return true;
  }

  if (message?.type === "GET_AI_STATUS") {
    getAiServiceStatus()
      .then(sendResponse)
      .catch((error) => sendResponse(toFailure(error)));
    return true;
  }

  if (message?.type === "GET_DEEPSEEK_KEY_STATUS") {
    getDeepSeekKeyStatus()
      .then(sendResponse)
      .catch((error) => sendResponse(toFailure(error)));
    return true;
  }

  if (message?.type === "SAVE_DEEPSEEK_KEY") {
    saveDeepSeekUserKey(message.apiKey, message.remember === true)
      .then(sendResponse)
      .catch((error) => sendResponse(toFailure(error)));
    return true;
  }

  if (message?.type === "CLEAR_DEEPSEEK_KEY") {
    clearDeepSeekUserKey()
      .then(sendResponse)
      .catch((error) => sendResponse(toFailure(error)));
    return true;
  }

  if (message?.type === "TEST_DEEPSEEK_KEY") {
    testDeepSeekUserKey(message.apiKey)
      .then(sendResponse)
      .catch((error) => sendResponse(toFailure(error)));
    return true;
  }

  if (message?.type === "IDENTIFY_REMIX_GUESTS") {
    identifyInterviewPeople(message.payload)
      .then((people) => sendResponse({ ok: true, people }))
      .catch((error) => sendResponse(toFailure(error)));
    return true;
  }

  if (message?.type === "EXPLAIN_SEGMENT") {
    explainSegment(message.payload, message.force === true)
      .then(sendResponse)
      .catch((error) => sendResponse(toFailure(error)));
    return true;
  }

  if (message?.type === "GENERATE_OVERVIEW") {
    generateOverview(message.payload)
      .then(sendResponse)
      .catch((error) => sendResponse(toFailure(error)));
    return true;
  }

  if (message?.type === "CORRECT_OVERVIEW") {
    correctOverview(message.payload)
      .then(sendResponse)
      .catch((error) => sendResponse(toFailure(error)));
    return true;
  }

  if (message?.type === "GENERATE_CLIP_CANDIDATES") {
    generateClipCandidates(message.payload)
      .then(sendResponse)
      .catch((error) => sendResponse(toFailure(error)));
    return true;
  }

  if (message?.type === "GENERATE_REMIX") {
    generateRemix(message.payload)
      .then(sendResponse)
      .catch((error) => sendResponse(toFailure(error)));
    return true;
  }

  if (message?.type === "ASK_PODCAST") {
    askPodcast(message.payload)
      .then(sendResponse)
      .catch((error) => sendResponse(toFailure(error)));
    return true;
  }

  if (message?.type === "ASK_PAGE_CONTEXT") {
    askPageContext(message.payload, sender.tab)
      .then(sendResponse)
      .catch((error) => sendResponse(toFailure(error)));
    return true;
  }

  if (message?.type === "GENERATE_FOLLOWUP") {
    generateFollowup(message.payload)
      .then(sendResponse)
      .catch((error) => sendResponse(toFailure(error)));
    return true;
  }

  if (message?.type === "SET_CORRECTED_TRANSCRIPT") {
    setCorrectedTranscript(message.payload)
      .then(sendResponse)
      .catch((error) => sendResponse(toFailure(error)));
    return true;
  }

  return false;
});

async function loadTranscriptForActiveTab(tab) {
  tab ??= await getActiveBilibiliTab();
  const pageInfo = parseVideoPage(tab.url);
  let result;
  try {
    result = await fetchBilibiliTranscript(pageInfo, tab.title);
  } catch (error) {
    const video = error.details?.videoForCache;
    if (!video) throw error;
    result = await loadSavedBailianSubtitles(video);
    if (!result) throw error;
  }
  return storeTranscriptForTab(tab, result);
}

async function loadSavedBailianSubtitles(video) {
  const videoKey = getVideoCacheKey(video);
  let segments;
  let readFailed = false;
  try {
    segments = await BailianSubtitleStore.get(videoKey);
  } catch {
    readFailed = true;
  }
  if (segments?.length) return makeBailianTranscript(video, segments, "百炼生成字幕 · 本地缓存");

  const { bailianTranscript } = await chrome.storage.session.get("bailianTranscript");
  if (bailianTranscript?.segments?.length && getVideoCacheKey(bailianTranscript.video) === videoKey) {
    try {
      await BailianSubtitleStore.put(videoKey, bailianTranscript.segments);
      return makeBailianTranscript(video, bailianTranscript.segments, "百炼生成字幕 · 本地缓存");
    } catch {
      return makeBailianTranscript(video, bailianTranscript.segments, "百炼生成字幕 · 本次会话");
    }
  }
  if (readFailed) throw createError("BAILIAN_CACHE_READ_FAILED", "暂时无法读取本地字幕缓存，请重新检测后再试。");
  return null;
}

function makeBailianTranscript(video, segments, label = "百炼生成字幕 · 已缓存") {
  return { ok: true, video, track: { id: "bailian", lan: "", label }, segments: BailianSubtitleUtils.normalizeCues(segments) };
}

async function clearSavedBailianSubtitles(sender) {
  if (sender.url !== chrome.runtime.getURL("sidepanel.html")) {
    throw createError("UNSUPPORTED_PAGE", "请在 VideoMind 面板内清除字幕缓存。");
  }
  await BailianSubtitleStore.clear();
  const { lastTranscript } = await chrome.storage.session.get("lastTranscript");
  await chrome.storage.session.remove(lastTranscript?.track?.id === "bailian" ? ["bailianTranscript", "lastTranscript"] : "bailianTranscript");
  return { ok: true };
}

async function storeTranscriptForTab(tab, result) {
  await chrome.storage.session.set({
    lastTranscript: {
      tabId: tab.id,
      video: result.video,
      track: result.track,
      segments: result.segments,
      loadedAt: Date.now()
    }
  });

  return {
    ...result,
    page: {
      tabId: tab.id,
      title: tab.title || result.video.title,
      url: tab.url
    }
  };
}

async function getBailianSubtitleTab(sender, video) {
  if (sender.url !== chrome.runtime.getURL("sidepanel.html") || !sender.tab?.id) {
    throw createError("UNSUPPORTED_PAGE", "请在 VideoMind 面板内生成字幕。");
  }
  const tab = await chrome.tabs.get(sender.tab.id);
  if (SUPPORTED_VIDEO_URL.test(tab.url || "")) {
    const { bvid, pageNumber } = parseVideoPage(tab.url);
    if (video?.bvid === bvid && video?.page === pageNumber) return tab;
  }
  throw createError("SUBTITLE_VIDEO_CHANGED", "当前视频或分集已切换，请重新检测字幕。");
}

async function prepareBailianSubtitles({ video }, sender) {
  const tab = await getBailianSubtitleTab(sender, video);
  try {
    return { ok: true, transcript: await loadTranscriptForActiveTab(tab) };
  } catch (error) {
    const currentVideo = error.details?.missingSubtitleVideo;
    if (!currentVideo || getVideoCacheKey(currentVideo) !== getVideoCacheKey(video)) throw error;
    try {
      return { ok: true, video: currentVideo, audioUrls: await getBilibiliAudioUrls(tab, currentVideo) };
    } catch (audioError) {
      throw createError("BILIBILI_AUDIO_UNAVAILABLE", audioError.code === "BILIBILI_AUDIO_UNAVAILABLE"
        ? audioError.message
        : "无法准备 Bilibili 音轨，请重新检测后再试。", { missingSubtitleVideo: currentVideo });
    }
  }
}

async function saveBailianSubtitles({ video, segments }, sender) {
  const tab = await getBailianSubtitleTab(sender, video);
  const transcript = makeBailianTranscript(video, requireTranscriptSegments(segments));
  try {
    await BailianSubtitleStore.put(getVideoCacheKey(video), transcript.segments);
  } catch {
    transcript.track.label = "百炼生成字幕 · 本次会话";
    await chrome.storage.session.set({ bailianTranscript: transcript });
  }
  return storeTranscriptForTab(tab, transcript);
}

const BILIBILI_AUDIO_DOMAINS = ["bilivideo.com", "bilivideo.cn", "hdslb.com"];
const BILIBILI_AUDIO_REFERER_RULE = 701;

async function getBilibiliAudioUrls(tab, video) {
  const playUrl = new URL("https://api.bilibili.com/x/player/playurl");
  playUrl.search = new URLSearchParams({ bvid: video.bvid, cid: video.cid, fnval: "16" });
  const fetchDash = async (url) => {
    const response = await fetch(url, { credentials: "include", cache: "no-store", signal: AbortSignal.timeout(10000) });
    const payload = await response.json();
    const tracks = payload.data?.dash?.audio;
    return response.ok && payload.code === 0 && !payload.data?.is_preview && Array.isArray(tracks) ? tracks : [];
  };
  let audio = await fetchDash(playUrl).catch(() => null);
  if (!audio?.length) {
    // Recover the player's own request on pages that require signed playback parameters.
    const [{ result } = {}] = await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      world: "MAIN",
      args: [String(video.cid), video.bvid, String(video.aid)],
      func: (cid, bvid, aid) => {
        const pageVideo = window.__INITIAL_STATE__?.videoData;
        const play = window.__playinfo__?.data;
        if (pageVideo?.bvid === bvid && String(pageVideo.cid) === cid && !play?.is_preview && Array.isArray(play?.dash?.audio)) {
          return { audio: play.dash.audio };
        }
        const request = performance.getEntriesByType("resource").findLast(({ name }) => {
          const url = new URL(name);
          return url.origin === "https://api.bilibili.com" && url.pathname === "/x/player/wbi/playurl" &&
            url.searchParams.get("cid") === cid &&
            (url.searchParams.get("bvid") === bvid || url.searchParams.get("avid") === aid);
        });
        return { playUrl: request?.name || "" };
      }
    }).catch(() => []);
    if (Array.isArray(result?.audio)) audio = result.audio;
    if (result?.playUrl) {
      const url = new URL(result.playUrl);
      if (url.origin === playUrl.origin && url.pathname === "/x/player/wbi/playurl" && url.searchParams.get("cid") === String(video.cid)) {
        audio = await fetchDash(url).catch(() => null);
      }
    }
  }

  const audioUrls = (audio || [])
    .filter((track) => track && /^mp4a/i.test(track.codecs || "mp4a"))
    .sort((left, right) => (left.bandwidth || 0) - (right.bandwidth || 0))
    .flatMap((track) => [track.baseUrl || track.base_url, ...(track.backupUrl || track.backup_url || [])])
    .map(normalizeBilibiliMediaUrl)
    .filter((value) => {
      if (!value) return false;
      const url = new URL(value);
      return !url.username && !url.password && BILIBILI_AUDIO_DOMAINS.some(
        (domain) => url.hostname === domain || url.hostname.endsWith(`.${domain}`)
      );
    });
  if (!audioUrls.length) throw createError("BILIBILI_AUDIO_UNAVAILABLE", "未能取得当前视频的音轨。请播放视频后重试。");

  await chrome.declarativeNetRequest.updateSessionRules({
    removeRuleIds: [BILIBILI_AUDIO_REFERER_RULE],
    addRules: [{
      id: BILIBILI_AUDIO_REFERER_RULE,
      action: { type: "modifyHeaders", requestHeaders: [{ header: "Referer", operation: "set", value: "https://www.bilibili.com/" }] },
      condition: {
        initiatorDomains: [chrome.runtime.id],
        requestDomains: BILIBILI_AUDIO_DOMAINS,
        regexFilter: "^https://[^/]+/[^?]*\\.(m4s|m4a)(\\?|$)",
        resourceTypes: ["xmlhttprequest"]
      }
    }]
  });
  return [...new Set(audioUrls)];
}

async function setCorrectedTranscript(payload = {}) {
  const segments = requireTranscriptSegments(payload.segments);
  const { lastTranscript } = await chrome.storage.session.get("lastTranscript");
  if (
    !lastTranscript?.video ||
    getVideoCacheKey(lastTranscript.video) !== getVideoCacheKey(payload.video)
  ) {
    throw createError(
      "TRANSCRIPT_NOT_READY",
      "当前视频稿本尚未准备完成，请重新加载后再修正。"
    );
  }
  await chrome.storage.session.set({
    lastTranscript: {
      ...lastTranscript,
      segments: segments.map(toAiSegment),
      correctedAt: Date.now()
    }
  });
  return { ok: true };
}

async function getAiServiceStatus() {
  const configured = Boolean(await getDeepSeekUserKey());
  return { ok: true, available: configured, model: AI_CONFIG.model,
    message: configured ? "已配置个人 Key，实际可用性以 DeepSeek 返回为准。" : "请在 AI 能力中填写自己的 DeepSeek API Key。" };
}

function normalizeDeepSeekUserKey(value) {
  const apiKey = String(value || "").trim();
  if (!/^sk-[a-zA-Z0-9_-]{8,240}$/u.test(apiKey)) {
    throw createError("INVALID_USER_API_KEY", "请输入有效的 DeepSeek API Key（以 sk- 开头）。");
  }
  return apiKey;
}

async function getDeepSeekUserKey() {
  const [session, local] = await Promise.all([
    chrome.storage.session.get(DEEPSEEK_USER_KEY_SESSION),
    chrome.storage.local.get(DEEPSEEK_USER_KEY_LOCAL)
  ]);
  return String(
    session[DEEPSEEK_USER_KEY_SESSION] || local[DEEPSEEK_USER_KEY_LOCAL] || ""
  ).trim();
}

async function getDeepSeekKeyStatus() {
  const [session, local] = await Promise.all([
    chrome.storage.session.get(DEEPSEEK_USER_KEY_SESSION),
    chrome.storage.local.get(DEEPSEEK_USER_KEY_LOCAL)
  ]);
  const sessionKey = String(session[DEEPSEEK_USER_KEY_SESSION] || "");
  const localKey = String(local[DEEPSEEK_USER_KEY_LOCAL] || "");
  const apiKey = sessionKey || localKey;
  return {
    ok: true,
    configured: Boolean(apiKey),
    storage: sessionKey ? "session" : localKey ? "local" : "",
    masked: apiKey ? `sk-••••${apiKey.slice(-4)}` : ""
  };
}

async function saveDeepSeekUserKey(value, remember) {
  const apiKey = normalizeDeepSeekUserKey(value);
  if (remember) {
    await chrome.storage.local.set({ [DEEPSEEK_USER_KEY_LOCAL]: apiKey });
    await chrome.storage.session.remove(DEEPSEEK_USER_KEY_SESSION);
  } else {
    await chrome.storage.session.set({ [DEEPSEEK_USER_KEY_SESSION]: apiKey });
    await chrome.storage.local.remove(DEEPSEEK_USER_KEY_LOCAL);
  }
  return getDeepSeekKeyStatus();
}

async function clearDeepSeekUserKey() {
  await Promise.all([
    chrome.storage.local.remove(DEEPSEEK_USER_KEY_LOCAL),
    chrome.storage.session.remove(DEEPSEEK_USER_KEY_SESSION)
  ]);
  return { ok: true, configured: false, storage: "", masked: "" };
}

async function testDeepSeekUserKey(value) {
  const apiKey = normalizeDeepSeekUserKey(value);
  const response = await fetch(AI_CONFIG.chatUrl, {
    method: "POST",
    redirect: "error",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`
    },
    body: JSON.stringify({
      model: AI_CONFIG.model,
      thinking: { type: "disabled" },
      messages: [{ role: "user", content: "只回复 OK" }],
      temperature: 0,
      max_tokens: 4,
      stream: false
    })
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw createError(
      "DEEPSEEK_KEY_TEST_FAILED",
      payload?.error?.message || `DeepSeek Key 验证失败（HTTP ${response.status}）。`
    );
  }
  return { ok: true };
}

function getVideoCacheKey(video) {
  return `${video?.bvid || "unknown"}:${video?.cid || "unknown"}`;
}

async function explainSegment(payload = {}, force = false) {
  const segment = payload.segment;
  if (!segment) {
    throw createError("SEGMENT_NOT_FOUND", "没有找到需要解释的段落。");
  }

  const videoKey = getVideoCacheKey(payload.video);
  const cacheKey =
    `segmentInsight:v3:${videoKey}:${segment.id}:` +
    simpleTextHash(segment.text);
  if (!force) {
    const cached = await chrome.storage.session.get(cacheKey);
    if (cached[cacheKey]) {
      return { ok: true, cached: true, insight: cached[cacheKey] };
    }
  }

  const result = await callAiJson({
    schemaName: "selection_insight",
    schema: {
      type: "object",
      additionalProperties: false,
      properties: {
        explanation: { type: "string" }
      },
      required: ["explanation"]
    },
    instructions:
      "你是谨慎而自然的中文访谈陪读助手。结合完整段落和前后文，解释用户选中文字在这里真正表达的意思、它回应了什么，以及必要的不确定性。只输出一段连贯自然的话，不列点、不分标题、不使用‘总结、隐含含义、上下文’等模板词。不要补充原声文稿之外的事实，不把推测写成事实，控制在120至260字。",
    input: JSON.stringify({
      videoTitle: payload.video?.title || "",
      fullSegmentText: payload.fullSegmentText || segment.text,
      contextSegments: Array.isArray(payload.contextSegments)
        ? payload.contextSegments.map(toAiSegment)
        : [],
      targetSegment: toAiSegment(segment)
    }),
    temperature: 0.3,
    maxTokens: 900
  });

  await chrome.storage.session.set({ [cacheKey]: result });
  return { ok: true, cached: false, insight: result };
}

function simpleTextHash(text) {
  let hash = 2166136261;
  for (const character of String(text || "")) {
    hash ^= character.codePointAt(0);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0).toString(36);
}

async function generateOverview(payload = {}) {
  const segments = requireTranscriptSegments(payload.segments);
  const transcript = prepareTranscriptForAi(segments, 80000);
  const videoTitle = payload.video?.title || "";
  const webResults = await searchWeb(
    `${videoTitle.slice(0, 46)} 背景知识 资料`,
    12
  ).catch(() => []);
  const result = await callAiJson({
    schemaName: "content_map",
    schema: {
      type: "object",
      additionalProperties: false,
      properties: {
        oneLiner: { type: "string" },
        summary: { type: "string" },
        contentType: { type: "string", enum: ["interview", "knowledge"] },
        topics: { type: "array", items: { type: "string" } },
        knowledgePath: { type: "array", items: { type: "object", additionalProperties: false,
          properties: { title: { type: "string" }, explanation: { type: "string" }, from: { type: "number" } },
          required: ["title", "explanation", "from"] } },
        interviewers: {
          type: "array",
          items: {
            type: "object",
            additionalProperties: false,
            properties: {
              name: { type: "string" },
              role: { type: "string" },
              bio: { type: "string" },
              knownFor: { type: "string" },
              sourceLinks: {
                type: "array",
                items: {
                  type: "object",
                  additionalProperties: false,
                  properties: {
                    title: { type: "string" },
                    url: { type: "string" }
                  },
                  required: ["title", "url"]
                }
              }
            },
            required: ["name", "role", "bio", "knownFor", "sourceLinks"]
          }
        },
        interviewees: {
          type: "array",
          items: {
            type: "object",
            additionalProperties: false,
            properties: {
              name: { type: "string" },
              role: { type: "string" },
              bio: { type: "string" },
              knownFor: { type: "string" },
              sourceLinks: {
                type: "array",
                items: {
                  type: "object",
                  additionalProperties: false,
                  properties: {
                    title: { type: "string" },
                    url: { type: "string" }
                  },
                  required: ["title", "url"]
                }
              }
            },
            required: ["name", "role", "bio", "knownFor", "sourceLinks"]
          }
        },
        chapters: {
          type: "array",
          items: {
            type: "object",
            additionalProperties: false,
            properties: {
              title: { type: "string" },
              from: { type: "number" },
              to: { type: "number" },
              insight: { type: "string" },
              content: { type: "string" }
            },
            required: ["title", "from", "to", "insight", "content"]
          }
        },
        lifeTrajectories: {
          type: "array",
          items: {
            type: "object",
            additionalProperties: false,
            properties: {
              personName: { type: "string" },
              overview: { type: "string" },
              events: {
                type: "array",
                items: {
                  type: "object",
                  additionalProperties: false,
                  properties: {
                    period: { type: "string" },
                    title: { type: "string" },
                    description: { type: "string" },
                    turningPoint: { type: "boolean" },
                    mentionedAt: { type: "number" }
                  },
                  required: [
                    "period", "title", "description", "turningPoint", "mentionedAt"
                  ]
                }
              }
            },
            required: ["personName", "overview", "events"]
          }
        },
        thoughtFragments: {
          type: "array",
          items: {
            type: "object",
            additionalProperties: false,
            properties: {
              statement: { type: "string" },
              lens: { type: "string" }
            },
            required: ["statement", "lens"]
          }
        }
      },
      required: [
        "oneLiner", "summary", "interviewers", "interviewees",
        "chapters", "lifeTrajectories", "thoughtFragments", "contentType", "topics", "knowledgePath"
      ]
    },
    instructions: contentMapInstructions(),
    input: JSON.stringify({
      videoTitle,
      publisher: payload.video?.publisher || "",
      transcript,
      webResults
    }),
    temperature: 0.2,
    maxTokens: 8192,
    validateResult: contentMapValidationIssues
  });
  const allowedUrls = new Set(webResults.map((item) => item.url));
  if (result.contentType !== "knowledge") {
    canonicalizePeopleFromVideo(result, payload.video);
    await correctPeopleNamesFromTitle(result, payload.video);
  } else { result.interviewers = []; result.interviewees = []; result.lifeTrajectories = []; }
  sanitizeUnsupportedContentMapYears(result, [
    videoTitle,
    payload.video?.description || "",
    ...transcript.map((segment) => segment.text || ""),
    ...webResults.flatMap((item) => [item.title || "", item.content || ""])
  ].join(" "));
  normalizeContentMapResult(result, transcript);
  const normalizedIssues = contentMapValidationIssues(result);
  if (normalizedIssues.length) {
    throw createError(
      "AI_CONTENT_MAP_INCOMPLETE",
      `AI 返回的内容地图不完整：${normalizedIssues.join("；")}。请稍后重试。`
    );
  }
  if (result.contentType === "knowledge") return { ok: true, overview: result };
  result.interviewers = filterPersonSourceLinks(result.interviewers, allowedUrls)
    .map((person) => validateHighRiskFacts(person, webResults));
  result.interviewees = filterPersonSourceLinks(result.interviewees, allowedUrls)
    .map((person) => validateHighRiskFacts(person, webResults));
  const [enriched] = await Promise.all([
    enrichPeople(result, payload.video, transcript, webResults).catch(() => null),
    enrichMissingLifePeriods(result, webResults).catch(() => {})
  ]);
  if (enriched) {
    result.interviewers = enriched.interviewers;
    result.interviewees = enriched.interviewees;
  }
  return { ok: true, overview: result };
}

async function selectCollageSubtitles(payload = {}) {
  const candidates = requireTranscriptSegments(payload.segments).map((segment, index) => ({
    id: String(segment.id ?? index), text: String(segment.text || "").trim(), from: Number(segment.from)
  })).filter(segment => segment.text && Number.isFinite(segment.from));
  if (!candidates.length) throw createError("NO_SEGMENTS", "该区间没有可选择的字幕。");
  if (JSON.stringify(candidates).length > 100000) throw createError("COLLAGE_RANGE_TOO_LONG", "片段过长，请缩短区间后再让 AI 选择字幕。");
  const count = Math.min(5, candidates.length);
  const ids = new Set(candidates.map(segment => segment.id));
  const result = await callAiJson({
    schemaName: "collage_subtitle_selection",
    schema: { type: "object", additionalProperties: false, properties: { selectedIds: { type: "array", items: { type: "string" }, minItems: count, maxItems: count } }, required: ["selectedIds"] },
    instructions: collageSubtitleInstructions(count),
    input: JSON.stringify({ title: String(payload.title || ""), candidates }),
    temperature: 0.2, maxTokens: 600,
    validateResult: value => Array.isArray(value?.selectedIds) && value.selectedIds.length === count && new Set(value.selectedIds).size === count && value.selectedIds.every(id => typeof id === "string" && ids.has(id)) ? [] : ["必须选择指定数量的不同原文 ID，不得添加候选之外的 ID"]
  });
  return { ok: true, selectedIds: candidates.filter(segment => result.selectedIds.includes(segment.id)).map(segment => segment.id) };
}

async function identifyInterviewPeople(payload = {}) {
  const segments = requireTranscriptSegments(payload.segments);
  const transcript = prepareTranscriptForAi(segments, 26000);
  const video = payload.video || {};
  const webResults = await searchWeb(
    `${String(video.title || "").slice(0, 52)} 核心主题 背景`,
    10
  ).catch(() => []);
  const result = await callAiJson({
    schemaName: "interview_people_identification",
    schema: {
      type: "object",
      additionalProperties: false,
      properties: {
        contentType: { type: "string", enum: ["interview", "knowledge"] },
        topics: { type: "array", items: { type: "string" } },
        interviewers: {
          type: "array",
          items: {
            type: "object",
            additionalProperties: false,
            properties: {
              name: { type: "string" },
              role: { type: "string" }
            },
            required: ["name", "role"]
          }
        },
        interviewees: {
          type: "array",
          items: {
            type: "object",
            additionalProperties: false,
            properties: {
              name: { type: "string" },
              role: { type: "string" }
            },
            required: ["name", "role"]
          }
        }
      },
      required: ["interviewers", "interviewees", "contentType", "topics"]
    },
    instructions:
      "先根据稿本识别内容类型：有人物采访问答、以受访者经历观点为主时 contentType=interview；科普、课程、教程、演讲、知识讲解等非人物专访为 knowledge。topics 必须提取2至4个真实核心主题，每个2至12字，适合检索，不能用人名代替主题。knowledge 的 interviewers 和 interviewees 均返回空数组，不得把讲师或视频作者虚构为受访嘉宾。interview 时只识别实际参与对话者：interviewers 是主要提问者，interviewees 是主要回答者；不得把主题、机构、角色词或被谈及的人列入。姓名优先采用标题中的原字，不猜测同音字。",
    input: JSON.stringify({
      videoTitle: video.title || "",
      publisher: video.publisher || "",
      description: String(video.description || "").slice(0, 1600),
      transcript,
      webResults: webResults.slice(0, 10)
    }),
    temperature: 0,
    maxTokens: 1200,
    validateResult: (value) => {
      if (value?.contentType === "knowledge") return Array.isArray(value.topics) && value.topics.some(topic => String(topic).trim().length >= 2) ? [] : ["缺少知识主题"];
      const people = Array.isArray(value?.interviewees) ? value.interviewees : [];
      return people.some((person) => ContentUtils.isPlausiblePersonName(person?.name))
        ? []
        : ["没有识别到有效的被采访者姓名"];
    }
  });
  if (result.contentType === "knowledge") return { contentType: "knowledge", topics: result.topics, interviewers: [], interviewees: [] };
  const interviewerNames = new Set();
  const toProfiles = (people, fallbackRole) => (Array.isArray(people) ? people : [])
    .filter((person) => ContentUtils.isPlausiblePersonName(person?.name))
    .map((person) => {
      const name = String(person.name).replace(/\s+/gu, "").trim();
      const evidence = webResults.filter((item) =>
        PersonUtils.countEvidenceSupport([item], name) === 1
      ).slice(0, 2);
      return {
        name,
        role: String(person.role || fallbackRole).slice(0, 24),
        bio: "",
        knownFor: "",
        sourceLinks: evidence.map((item) => ({ title: item.title, url: item.url }))
      };
    });
  const interviewers = toProfiles(result.interviewers, "采访者")
    .filter((person) => {
      if (interviewerNames.has(person.name)) return false;
      interviewerNames.add(person.name);
      return true;
    });
  const interviewerSet = new Set(interviewers.map((person) => person.name));
  const seenInterviewees = new Set();
  const interviewees = toProfiles(result.interviewees, "被采访者")
    .filter((person) => {
      if (interviewerSet.has(person.name) || seenInterviewees.has(person.name)) return false;
      seenInterviewees.add(person.name);
      return true;
    });
  if (!interviewees.length) {
    throw createError(
      "INTERVIEW_PEOPLE_NOT_IDENTIFIED",
      "暂时无法从标题和智能稿本中可靠识别被采访者，请稍后重试。"
    );
  }
  return { contentType: "interview", topics: result.topics || [], interviewers, interviewees };
}

async function correctOverview(payload = {}) {
  const feedback = String(payload.feedback || "").replace(/\s+/gu, " ").trim();
  if (feedback.length < 4 || feedback.length > 1000) {
    throw createError(
      "INVALID_CORRECTION_FEEDBACK",
      "请用 4 至 1000 个字符说明需要核实的问题。"
    );
  }
  const currentOverview = payload.overview;
  const currentIssues = contentMapValidationIssues(currentOverview);
  if (currentIssues.length) {
    throw createError(
      "INVALID_CURRENT_OVERVIEW",
      `当前内容地图不完整：${currentIssues.join("；")}。`
    );
  }
  const segments = requireTranscriptSegments(payload.segments);
  const transcript = prepareTranscriptForAi(segments, 60000);
  const video = payload.video || {};
  const webResults = await searchWeb(
    `${String(video.title || "").slice(0, 42)} ${feedback.slice(0, 24)} 核实`,
    15
  ).catch(() => []);
  const decision = await callAiJson({
    schemaName: "content_map_correction",
    schema: {
      type: "object",
      additionalProperties: false,
      properties: {
        issueConfirmed: { type: "boolean" },
        explanation: { type: "string" },
        correctedOverview: { type: "object" }
      },
      required: ["issueConfirmed", "explanation", "correctedOverview"]
    },
    instructions:
      "你是内容地图的事实纠错编辑。用户反馈只是待核实线索，不能无条件采纳。先结合视频标题、发布者、原声文稿、现有内容地图和搜索证据判断反馈是否成立。姓名冲突时优先采用视频标题中的原字，但只有当至少两条不同搜索结果也明确支持该姓名时才可改字。人物身份必须确认其确实是本期采访者或被采访者，并确认外部简介属于当前视频中的同一人。人物资料优先采用百度百科；不要使用 Wikidata 或维基百科。若反馈不成立，issueConfirmed=false，correctedOverview 原样返回。若成立，只修正有证据支持的问题，其他字段保持不变，并返回完整 correctedOverview。sourceLinks 只能使用现有内容地图或搜索候选中真实存在的 URL，不得编造。不要把推测写成事实。",
    input: JSON.stringify({
      feedback,
      video: {
        title: video.title || "",
        publisher: video.publisher || "",
        description: video.description || ""
      },
      transcript,
      currentOverview,
      webResults
    }),
    temperature: 0,
    maxTokens: 5600
  });
  if (decision.issueConfirmed !== true) {
    return {
      ok: true,
      corrected: false,
      explanation: decision.explanation || "未找到足够证据支持这项修改。"
    };
  }

  const corrected = decision.correctedOverview;
  if (corrected.contentType !== "knowledge") await correctPeopleNamesFromTitle(corrected, video);
  sanitizeUnsupportedContentMapYears(corrected, [
    video.title || "",
    video.description || "",
    ...transcript.map((segment) => segment.text || ""),
    ...webResults.flatMap((item) => [item.title || "", item.content || ""])
  ].join(" "));
  normalizeContentMapResult(corrected, transcript);
  const correctedIssues = contentMapValidationIssues(corrected);
  if (correctedIssues.length) {
    throw createError(
      "AI_CORRECTION_INCOMPLETE",
      `AI 核实了问题，但修正结果不完整：${correctedIssues.join("；")}。`
    );
  }
  const [enriched] = await Promise.all([
    corrected.contentType === "knowledge" ? null : enrichPeople(corrected, video, transcript, webResults).catch(() => null),
    enrichMissingLifePeriods(corrected, webResults).catch(() => {})
  ]);
  if (enriched) {
    corrected.interviewers = enriched.interviewers;
    corrected.interviewees = enriched.interviewees;
  }
  return {
    ok: true,
    corrected: true,
    explanation: decision.explanation || "问题已核实并修正。",
    overview: corrected
  };
}

async function generateClipCandidates(payload = {}) {
  const segments = requireTranscriptSegments(payload.segments);
  const transcript = prepareTranscriptForHighlights(segments);
  const result = await callAiJson({
    schemaName: "clip_candidates",
    schema: {
      type: "object",
      additionalProperties: false,
      properties: {
        intro: { type: "string" },
        clips: {
          type: "array",
          minItems: 1,
          maxItems: 8,
          items: {
            type: "object",
            additionalProperties: false,
            properties: {
              from: { type: "number" },
              to: { type: "number" },
              type: { type: "string" },
              title: { type: "string" },
              quote: { type: "string" },
              copyRecommendation: { type: "string" },
              tags: { type: "array", maxItems: 5, items: { type: "string" } },
              valueScore: { type: "number" }
            },
            required: [
              "from", "to", "type", "title", "quote", "copyRecommendation", "valueScore"
            ]
          }
        }
      },
      required: ["intro", "clips"]
    },
    instructions:
      "从完整原声文稿中提取8个彼此不重复、值得回看和分享的知识片段。type 必须且只能是认知突破、故事高潮、争议观点之一。每段时长必须控制在30至60秒，既保留理解观点所需的最少背景，也要尽快进入核心表达；from 和 to 必须取自逐字稿已有时间边界。title 是简洁准确的切片题目。quote 只摘录片段中最精华、最能独立成立的连续原话，建议1至2句、20至60个汉字，不得把整段逐字稿全部放入 quote，不得拼接或改写。copyRecommendation 是用户本人把这段访谈发布到小红书、抖音等社交媒体时可以直接使用的1至3句话。文案要有真实的人味、情绪张力和共情入口：可以从一个普遍困惑、生活瞬间、反常识判断或听后余味切入，再自然落到谈话的核心观点；语言要优美、顺口、有画面感，允许适度留白、设问或引用出处可靠的名句，让读者产生‘这也说中了我’或‘想听听这段’的感受。不要写成编辑推荐、内容分析、硬广、夸张标题党或机械口号，不冒充受访者，不编造经历、事实或名人引语，不必提及平台，也不要机械添加话题标签。8条文案的句式和切入角度应有变化，避免都用‘听完这段’开头。valueScore 为0至100的综合推荐分，只用于排序。不得夸大、歪曲或编造人物原意。intro 用一两句话说明本期提取了哪些值得回看与分享的知识内容，不写营销口号或制作建议。",
    input: JSON.stringify({
      tagGuidance: "每个片段在 tags 中提供3至5个适合社交平台的中文话题词，不带#，每个2至12字，紧扣谈话主题；不编造人物、不蹭无关热点。文案和标签分开输出。",
      videoTitle: payload.video?.title || "",
      duration: Number(payload.video?.duration) || null,
      transcript
    }),
    temperature: 0.3,
    maxTokens: 3200,
    validateResult: clipCandidateValidationIssues
  });

  const normalized = normalizeClipCandidates(result, segments);
  return {
    ok: true,
    clips: normalized
  };
}

function normalizeClipCandidates(result, segments) {
  const firstFrom = Number(segments[0]?.from) || 0;
  const lastTo = Number(segments[segments.length - 1]?.to) || firstFrom;
  const boundaries = segments.flatMap((segment) => [
    Number(segment.from) || 0,
    Number(segment.to) || 0
  ]);
  const nearestBoundary = (value) => boundaries.reduce((best, boundary) =>
    Math.abs(boundary - value) < Math.abs(best - value) ? boundary : best,
  boundaries[0] || 0);
  const seen = new Set();
  const clips = [];

  for (const [index, raw] of (Array.isArray(result?.clips) ? result.clips : []).entries()) {
    const requestedFrom = Math.min(lastTo, Math.max(firstFrom, Number(raw.from) || firstFrom));
    const requestedTo = Math.min(lastTo, Math.max(requestedFrom, Number(raw.to) || requestedFrom));
    const from = nearestBoundary(requestedFrom);
    const to = nearestBoundary(requestedTo);
    const clipDuration = to - from;
    if (clipDuration < 30 || clipDuration > 60) continue;
    const rangeKey = `${Math.round(from)}:${Math.round(to)}`;
    if (seen.has(rangeKey)) continue;
    seen.add(rangeKey);
    const sourceText = segments
      .filter((segment) => Number(segment.to) > from && Number(segment.from) < to)
      .map((segment) => String(segment.text || "").trim())
      .filter(Boolean)
      .join("");
    const requestedQuote = String(raw.quote || "").trim();
    const compactSource = sourceText.replace(/[\s，。！？、；：“”‘’（）()《》…—-]/gu, "");
    const compactQuote = requestedQuote.replace(/[\s，。！？、；：“”‘’（）()《》…—-]/gu, "");
    const verifiedQuote = compactQuote.length >= 4 && compactSource.includes(compactQuote)
      ? requestedQuote
      : sourceText;
    const legacyScores = raw.scores || {};
    const legacyValueScore =
      (Number(legacyScores.emotionalIntensity ?? legacyScores.emotionalImpact) || 0) * 0.20 +
      (Number(legacyScores.depthOfThought ?? legacyScores.cognitiveValue) || 0) * 0.20 +
      (Number(legacyScores.storyTension ?? legacyScores.completeness) || 0) * 0.25 +
      (Number(legacyScores.spreadPotential) || 0) * 0.35;
    const valueScore = Math.round(Math.min(100, Math.max(
      0,
      Number(raw.valueScore) || legacyValueScore
    )));
    const allowedTypes = ["认知突破", "故事高潮", "争议观点"];
    const type = allowedTypes.includes(raw.type) ? raw.type : "认知突破";
    clips.push({
      id: `clip-${Math.round(from)}-${Math.round(to)}-${index}`,
      from,
      to,
      type,
      valueScore,
      title: String(raw.title || "未命名片段").trim(),
      quote: conciseHighlightQuote(verifiedQuote),
      tags: [...new Set((Array.isArray(raw.tags) ? raw.tags : []).map(tag => String(tag).replace(/[^\p{L}\p{N}_]/gu, "").slice(0, 20)).filter(Boolean))].slice(0, 5),
      copyRecommendation: String(
        raw.copyRecommendation || raw.whyRecommended || "有些话不是给出答案，而是替我们说出了那些一直没能讲清的感受。值得停下来，认真听一听。"
      ).trim()
    });
  }
  clips.sort((a, b) => b.valueScore - a.valueScore || a.from - b.from);
  return {
    version: 7,
    intro: String(result?.intro || "已从本期内容中整理出值得回看与分享的知识片段。"),
    clips: clips.slice(0, 8)
  };
}

function conciseHighlightQuote(value, maximumLength = 60) {
  const text = String(value || "").replace(/\s+/gu, " ").trim();
  if (text.length <= maximumLength) return text;
  const window = text.slice(0, maximumLength);
  const punctuationIndex = Math.max(
    window.lastIndexOf("。"),
    window.lastIndexOf("！"),
    window.lastIndexOf("？"),
    window.lastIndexOf("；")
  );
  const excerpt = punctuationIndex >= 20
    ? window.slice(0, punctuationIndex + 1)
    : window;
  return `${excerpt.replace(/[，、；：\s]+$/gu, "")}…`;
}

function clipCandidateValidationIssues(result) {
  const issues = [];
  if (!result || typeof result !== "object" || Array.isArray(result)) {
    return ["结果不是对象"];
  }
  if (String(result.intro || "").trim().length < 12) {
    issues.push("缺少知识切片介绍");
  }
  const clips = Array.isArray(result.clips) ? result.clips : [];
  const validClips = clips.filter((clip) =>
    Number.isFinite(Number(clip?.from)) &&
    Number.isFinite(Number(clip?.to)) &&
    Number(clip.to) - Number(clip.from) >= 30 &&
    Number(clip.to) - Number(clip.from) <= 60 &&
    String(clip?.title || "").trim().length >= 4 &&
    String(clip?.quote || "").trim().length >= 4 &&
    String(clip?.copyRecommendation || "").trim().length >= 12 &&
    Number.isFinite(Number(clip?.valueScore))
  );
  if (validClips.length === 0) {
    issues.push("没有可用的高光区间");
  }
  return issues;
}

function canonicalizePeopleFromVideo(overview, video = {}) {
  const title = String(video.title || "");
  const titleHints = extractPeopleHintsFromTitle(title);
  const guestHint = titleHints.interviewee ||
    title.match(/(?:听|访谈|对话)([\p{Script=Han}]{2,4})(?:讲|聊|谈|：|:|\s)/u)?.[1];
  const interviewerHint = titleHints.interviewer;
  if (guestHint && (!Array.isArray(overview.interviewees) || overview.interviewees.length === 0)) {
    overview.interviewees = [emptyPersonProfile(guestHint, "被采访者")];
  }
  if (
    interviewerHint &&
    (!Array.isArray(overview.interviewers) || overview.interviewers.length === 0)
  ) {
    overview.interviewers = [emptyPersonProfile(interviewerHint, "采访者")];
  }
}

async function correctPeopleNamesFromTitle(overview, video = {}) {
  const title = String(video.title || "").trim();
  if (!title) return;
  const groups = [
    ...(Array.isArray(overview.interviewers) ? overview.interviewers : []),
    ...(Array.isArray(overview.interviewees) ? overview.interviewees : [])
  ];
  await Promise.all(groups.map(async (person) => {
    const originalName = PersonUtils.normalizeName(person?.name);
    const candidate = PersonUtils.findNearNameInTitle(originalName, title);
    if (!candidate) return;
    const results = await searchWeb(
      `"${candidate}" ${title.slice(0, 42)}`,
      10
    ).catch(() => []);
    if (PersonUtils.countEvidenceSupport(results, candidate) < 2) return;
    person.name = candidate;
    for (const trajectory of Array.isArray(overview.lifeTrajectories)
      ? overview.lifeTrajectories
      : []) {
      if (PersonUtils.normalizeName(trajectory?.personName) === originalName) {
        trajectory.personName = candidate;
      }
    }
  }));
}

function extractPeopleHintsFromTitle(title) {
  const normalized = String(title || "")
    .replace(/[《》【】]/gu, " ")
    .replace(/\s+/gu, " ")
    .trim();
  const directedSpeech = normalized.match(
    /([\p{Script=Han}]{2,4})(?:给|向|对)([\p{Script=Han}]{2,4})(?:说|讲|聊|谈|问)/u
  );
  if (directedSpeech) {
    return {
      interviewee: directedSpeech[1],
      interviewer: directedSpeech[2]
    };
  }
  const hostDialogue = normalized.match(
    /([\p{Script=Han}]{2,4})(?:专访|访谈|对话)([\p{Script=Han}]{2,4})/u
  );
  if (hostDialogue) {
    return {
      interviewer: hostDialogue[1],
      interviewee: hostDialogue[2]
    };
  }
  return { interviewer: "", interviewee: "" };
}

function emptyPersonProfile(name, role) {
  return {
    name,
    role,
    bio: "",
    knownFor: "",
    sourceLinks: []
  };
}

async function enrichPeople(
  overview,
  video = {},
  transcript = [],
  existingEvidence = []
) {
  const interviewers = Array.isArray(overview.interviewers)
    ? overview.interviewers
    : [];
  const interviewees = Array.isArray(overview.interviewees)
    ? overview.interviewees
    : [];
  const people = [...interviewers, ...interviewees]
    .filter((person) => person?.name)
    .slice(0, 6);
  if (!people.length) return null;

  const videoContext = String(video.title || "").slice(0, 54);
  const evidenceGroups = await Promise.all(people.map(async (person) => {
    const queries = [
      {
        query: person.name,
        count: 6,
        domain: "baike.baidu.com"
      },
      {
        query: videoContext
          ? `"${person.name}" ${videoContext}`
          : `"${person.name}" 内容创作者 职业经历`,
        count: 8
      }
    ];
    const batches = await Promise.all(
      queries.map(({ query, count, domain }) =>
        searchWeb(query, count, { domain }).catch(() => [])
      )
    );
    return {
      name: person.name,
      results: rankPersonEvidence(deduplicateSearchResults([
        ...existingEvidence.filter((item) =>
          PersonUtils.countEvidenceSupport([item], person.name) === 1
        ),
        ...batches.flat()
      ], 12))
    };
  }));
  const candidates = deduplicateSearchResults(
    evidenceGroups.flatMap((group) => group.results),
    40
  );
  if (!candidates.length) {
    return attachBaiduLinks({ interviewers, interviewees }, evidenceGroups);
  }
  let result;
  try {
    result = await callAiJson({
    schemaName: "interview_people",
    schema: {
      type: "object",
      additionalProperties: false,
      properties: {
        interviewers: { type: "array", items: personProfileSchema() },
        interviewees: { type: "array", items: personProfileSchema() }
      },
      required: ["interviewers", "interviewees"]
    },
    instructions:
      "你是严格的采访人物身份复核与事实核查编辑。先逐一判断输入人物是否确实是当前视频中的采访者或被采访者，并判断候选外部资料是否属于同一个人，再输出通过核实的人物资料；只被谈到但没有参与本期对话的人必须删除，姓名相同但职业、作品或经历与视频语境冲突的候选必须排除，证据不足时保留人物但清空不确定的外部简介。不得互换采访者和被采访者。人物外部资料优先采用百度百科，不使用 Wikidata 或维基百科。只写搜索候选明确支持的稳定事实，其次采用本人、政府、机构官网和权威媒体等一手或权威来源。人物简介仅包含职业身份、长期经历与代表性作品；禁止写近期节目阵容、热搜或未经可靠来源支持的娱乐履历。奖项、职务、纪录、数字和时间必须有直接证据；来源冲突且无法消除时删除该事实，绝不凭模型记忆补全。sourceLinks 只能原样复制实际用于核实内容的候选 URL。不要输出 Markdown 星号。宁可少写也不要猜测。",
    input: JSON.stringify({
      currentDate: new Date().toISOString().slice(0, 10),
      video: {
        title: video.title || "",
        publisher: video.publisher || "",
        description: video.description || ""
      },
      interviewers,
      interviewees,
      transcriptContext: prepareTranscriptForAi(transcript, 16000),
      evidenceGroups
    }),
    temperature: 0,
    maxTokens: 2800
    });
  } catch {
    return {
      interviewers: interviewers.map((person) =>
        validateHighRiskFacts(
          buildSearchFallbackProfile(person, evidenceGroups),
          candidates
        )
      ),
      interviewees: interviewees.map((person) =>
        validateHighRiskFacts(
          buildSearchFallbackProfile(person, evidenceGroups),
          candidates
        )
      )
    };
  }
  const allowedUrls = new Set(candidates.map((item) => item.url));
  const verifiedInterviewers = preserveIdentifiedPeople(
    interviewers,
    filterPersonSourceLinks(result.interviewers, allowedUrls),
    candidates,
    evidenceGroups
  );
  const verifiedInterviewees = preserveIdentifiedPeople(
    interviewees,
    filterPersonSourceLinks(result.interviewees, allowedUrls),
    candidates,
    evidenceGroups
  );
  return attachBaiduLinks({
    interviewers: verifiedInterviewers,
    interviewees: verifiedInterviewees
  }, evidenceGroups);
}

function attachBaiduLinks(peopleGroups, evidenceGroups) {
  const attach = (people) => (Array.isArray(people) ? people : []).map((person) => {
    const existingLinks = Array.isArray(person.sourceLinks)
      ? person.sourceLinks
      : [];
    if (existingLinks.some((link) => {
      try {
        const host = new URL(link.url).hostname.toLowerCase();
        return host === "baike.baidu.com" || host.endsWith(".baike.baidu.com");
      } catch {
        return false;
      }
    })) {
      return person;
    }
    const baiduCandidate = evidenceGroups
      .find((group) => group.name === person.name)
      ?.results.find((item) => {
        try {
          const host = new URL(item.url).hostname.toLowerCase();
          return (
            (host === "baike.baidu.com" || host.endsWith(".baike.baidu.com")) &&
            PersonUtils.countEvidenceSupport([item], person.name) === 1
          );
        } catch {
          return false;
        }
      });
    const source = baiduCandidate
      ? { title: `百度百科：${person.name}`, url: baiduCandidate.url }
      : {
          title: `在百度百科中核实：${person.name}`,
          url: `https://baike.baidu.com/search?word=${encodeURIComponent(person.name)}`
        };
    return { ...person, sourceLinks: [...existingLinks, source] };
  });
  return {
    interviewers: attach(peopleGroups.interviewers),
    interviewees: attach(peopleGroups.interviewees)
  };
}

function rankPersonEvidence(results) {
  const authorityScore = (value) => {
    try {
      const host = new URL(value).hostname.toLowerCase();
      if (host === "baike.baidu.com" || host.endsWith(".baike.baidu.com")) return 7;
      if (/\.(?:gov|edu)\.cn$/u.test(host) || host.endsWith(".gov.cn")) return 6;
      if (/(?:thepaper\.cn|people\.com\.cn|xinhuanet\.com|jiemian\.com|cctv\.com)$/u.test(host)) return 5;
      if (/(?:china\.com\.cn|chinanews\.com|gmw\.cn|youth\.cn)$/u.test(host)) return 4;
      if (/(?:sina\.com\.cn|sina\.cn|qq\.com|163\.com)$/u.test(host)) return 3;
      return 1;
    } catch {
      return 0;
    }
  };
  return [...results].sort((a, b) => authorityScore(b.url) - authorityScore(a.url));
}

function sanitizeUnsupportedContentMapYears(overview, evidenceText) {
  const fields = ["oneLiner", "summary"];
  for (const field of fields) {
    overview[field] = stripUnsupportedYears(overview[field], evidenceText);
  }
  for (const chapter of Array.isArray(overview.chapters) ? overview.chapters : []) {
    chapter.title = stripUnsupportedYears(chapter.title, evidenceText);
    chapter.insight = stripUnsupportedYears(chapter.insight, evidenceText);
    chapter.content = stripUnsupportedYears(chapter.content, evidenceText);
    chapter.summary = stripUnsupportedYears(chapter.summary, evidenceText);
    chapter.keyPoints = (Array.isArray(chapter.keyPoints) ? chapter.keyPoints : [])
      .map((point) => stripUnsupportedYears(point, evidenceText));
  }
  overview.thoughtFragments = (Array.isArray(overview.thoughtFragments)
    ? overview.thoughtFragments
    : []).map((fragment) => ({
    ...fragment,
    statement: stripUnsupportedYears(fragment?.statement, evidenceText)
  }));
  for (const trajectory of Array.isArray(overview.lifeTrajectories)
    ? overview.lifeTrajectories
    : []) {
    trajectory.overview = stripUnsupportedYears(trajectory.overview, evidenceText);
    trajectory.events = (Array.isArray(trajectory.events) ? trajectory.events : [])
      .map((event) => ({
        ...event,
        period: normalizeLifePeriod(
          stripUnsupportedYears(event?.period, evidenceText)
        ),
        title: stripUnsupportedYears(event?.title, evidenceText),
        description: stripUnsupportedYears(event?.description, evidenceText)
      }));
  }
}

function contentMapValidationIssues(overview) {
  if (!overview || typeof overview !== "object" || Array.isArray(overview)) {
    return ["结果不是对象"];
  }
  const issues = [];
  if (overview.contentType === "knowledge" && (!Array.isArray(overview.knowledgePath) || overview.knowledgePath.filter(step => step?.title && step?.explanation && Number.isFinite(Number(step.from))).length < 2)) issues.push("缺少有效知识路径");
  if (String(overview.oneLiner || "").trim().length < 12) {
    issues.push("缺少本期一句话总览");
  }
  if (String(overview.summary || "").trim().length < 80) {
    issues.push("主线概括不足 80 字");
  }
  const chapters = Array.isArray(overview.chapters) ? overview.chapters : [];
  const validChapters = chapters.filter((chapter) =>
    Number.isFinite(Number(chapter?.from)) &&
    Number.isFinite(Number(chapter?.to)) &&
    Number(chapter.to) > Number(chapter.from) &&
    String(chapter?.title || "").trim().length >= 4 &&
    String(chapter?.content || "").trim().length >= 50
  );
  if (validChapters.length < 4) {
    issues.push(`有效主题章节不足 4 个（当前 ${validChapters.length} 个）`);
  }
  const fragments = Array.isArray(overview.thoughtFragments)
    ? overview.thoughtFragments
    : [];
  const peopleNames = [
    ...(Array.isArray(overview.interviewers) ? overview.interviewers : []),
    ...(Array.isArray(overview.interviewees) ? overview.interviewees : [])
  ].map((person) => String(person?.name || "").trim()).filter(Boolean);
  const personLedPattern =
    /^(?:他|她|我|我们|他们|她们|嘉宾|主持人|采访者|被采访者)(?:在|的|认为|提到|表示|觉得|通过|选择|经历|说|谈到)?/u;
  const validFragments = fragments.filter((fragment) =>
    String(fragment?.statement || "").replace(/\s+/gu, "").length >= 18 &&
    !personLedPattern.test(String(fragment?.statement || "").trim()) &&
    !peopleNames.some((name) =>
      String(fragment?.statement || "").trim().startsWith(name)
    )
  );
  if (validFragments.length < 3) {
    issues.push(`有效思想碎片不足 3 条（当前 ${validFragments.length} 条）`);
  }
  return issues;
}

function normalizeContentMapResult(overview, transcript) {
  const existingTimes = transcript
    .map((segment) => Number(segment?.from))
    .filter((time) => Number.isFinite(time) && time >= 0)
    .sort((a, b) => a - b);
  if (overview.contentType === "knowledge") {
    overview.interviewers = []; overview.interviewees = []; overview.lifeTrajectories = [];
    overview.knowledgePath = (Array.isArray(overview.knowledgePath) ? overview.knowledgePath : [])
      .filter(step => step?.title && step?.explanation)
      .map(step => ({ title: String(step.title), explanation: String(step.explanation), from: nearestTranscriptTime(step.from, existingTimes) }))
      .filter(step => step.from >= 0).slice(0, 7);
  }
  overview.chapters = (Array.isArray(overview.chapters) ? overview.chapters : [])
    .filter((chapter) => chapter?.title && chapter?.content)
    .sort((a, b) => Number(a.from) - Number(b.from))
    .map((chapter) => ({
      ...chapter,
      insight: String(chapter.insight || chapter.summary || "")
        .replace(/\s+/gu, " ")
        .trim()
    }));
  const peopleNames = [
    ...(Array.isArray(overview.interviewers) ? overview.interviewers : []),
    ...(Array.isArray(overview.interviewees) ? overview.interviewees : [])
  ].map((person) => String(person?.name || "").trim()).filter(Boolean);
  const personLedPattern = /^(?:他|她|我|我们|他们|她们|嘉宾|主持人|采访者|被采访者)(?:在|的|认为|提到|表示|觉得|通过|选择|经历|说|谈到)?/u;
  const seenStatements = new Set();
  overview.thoughtFragments = (Array.isArray(overview.thoughtFragments)
    ? overview.thoughtFragments
    : []).map((fragment) => ({
    statement: String(fragment?.statement || "").replace(/\s+/gu, " ").trim(),
    lens: String(fragment?.lens || "独立观点").trim()
  })).filter((fragment) => {
    if (fragment.statement.length < 18 || personLedPattern.test(fragment.statement)) return false;
    if (peopleNames.some((name) => fragment.statement.startsWith(name))) return false;
    const dedupeKey = fragment.statement.replace(/[，。！？；：\s]/gu, "");
    if (seenStatements.has(dedupeKey)) return false;
    seenStatements.add(dedupeKey);
    return true;
  }).slice(0, 8);
  const intervieweeNames = (Array.isArray(overview.interviewees)
    ? overview.interviewees
    : []).map((person) => String(person?.name || "").replace(/\s+/gu, "").trim())
    .filter(Boolean);
  const normalizedTrajectories = (Array.isArray(overview.lifeTrajectories)
    ? overview.lifeTrajectories
    : []).map((trajectory) => {
    const rawName = String(trajectory?.personName || "").replace(/\s+/gu, "").trim();
    const matchedName = intervieweeNames.find((name) =>
      name === rawName || name.includes(rawName) || rawName.includes(name));
    if (!matchedName) return null;
    return {
      ...trajectory,
      personName: matchedName,
      events: (Array.isArray(trajectory?.events) ? trajectory.events : [])
        .filter((event) => event?.title && event?.description)
        .map((event) => ({
          ...event,
          period: normalizeLifePeriod(event.period),
          mentionedAt: nearestTranscriptTime(event.mentionedAt, existingTimes)
        }))
        .slice(0, 8)
    };
  }).filter(Boolean);
  const trajectoryByPerson = new Map();
  for (const trajectory of normalizedTrajectories) {
    const existing = trajectoryByPerson.get(trajectory.personName);
    if (!existing || trajectory.events.length > existing.events.length) {
      trajectoryByPerson.set(trajectory.personName, trajectory);
    }
  }
  overview.lifeTrajectories = [...trajectoryByPerson.values()];
}

function nearestTranscriptTime(value, existingTimes) {
  const target = Number(value);
  if (!Number.isFinite(target) || target < 0 || !existingTimes.length) return -1;
  let nearest = existingTimes[0];
  let distance = Math.abs(nearest - target);
  for (const time of existingTimes) {
    const nextDistance = Math.abs(time - target);
    if (nextDistance >= distance) continue;
    nearest = time;
    distance = nextDistance;
  }
  return distance <= 90 ? nearest : -1;
}

function stripUnsupportedYears(value, evidenceText) {
  return String(value || "")
    .replace(/((?:乘风|浪姐)\s*)20\d{2}/gu, "$1")
    .replace(/((?:19|20)\d{2})年(?:\s*\d{1,2}月(?:\s*\d{1,2}日)?)?/gu,
      (date, year) => evidenceText.includes(year) ? date : "")
    .replace(/(?:19|20)\d{2}/gu, (year) => evidenceText.includes(year) ? year : "")
    .replace(/\s+》/gu, "》")
    .replace(/[ ]{2,}/gu, " ")
    .trim();
}

function normalizeLifePeriod(value) {
  return ContentUtils.normalizeLifePeriod(value);
}

async function enrichMissingLifePeriods(overview, existingEvidence = []) {
  const pendingByPerson = new Map();
  for (const trajectory of Array.isArray(overview?.lifeTrajectories)
    ? overview.lifeTrajectories
    : []) {
    const personName = String(trajectory?.personName || "").trim();
    for (const event of Array.isArray(trajectory?.events) ? trajectory.events : []) {
      if (normalizeLifePeriod(event?.period)) continue;
      if (!personName || !event?.title) continue;
      if (!pendingByPerson.has(personName)) pendingByPerson.set(personName, []);
      pendingByPerson.get(personName).push(event);
    }
  }

  for (const [personName, events] of [...pendingByPerson.entries()].slice(0, 2)) {
    const unresolved = events.filter((event) => {
      const eventTerm = lifeEventSearchTerm(event);
      const supported = findSupportedLifePeriod(
        existingEvidence,
        personName,
        eventTerm
      );
      if (supported) event.period = supported;
      return !supported;
    });
    if (!unresolved.length) continue;

    const terms = unresolved.slice(0, 4).map(lifeEventSearchTerm).filter(Boolean);
    const query = [`"${personName}"`, ...terms.map((term) => `"${term}"`), "年份"]
      .join(" ")
      .slice(0, 100);
    const searchedEvidence = (await searchWeb(query, 12).catch(() => []))
      .filter(isUsableResearchEvidence);
    for (const event of unresolved) {
      const supported = findSupportedLifePeriod(
        searchedEvidence,
        personName,
        lifeEventSearchTerm(event)
      );
      if (supported) event.period = supported;
    }
  }
}

function lifeEventSearchTerm(event) {
  const title = String(event?.title || "").trim();
  return title.match(/《([^》]{2,30})》/u)?.[1] || title.slice(0, 24);
}

function findSupportedLifePeriod(results, personName, eventTerm) {
  const currentYear = new Date().getFullYear() + 1;
  const normalizedPerson = normalizeComparableTitle(personName);
  const normalizedEvent = normalizeComparableTitle(eventTerm);
  const candidates = new Map();

  for (const result of results) {
    const text = `${result.title || ""}。${result.content || ""}`;
    const matches = text.matchAll(
      /((?:19|20)\d{2})年(?:\s*(\d{1,2})月)?/gu
    );
    for (const match of matches) {
      const year = Number(match[1]);
      if (year < 1900 || year > currentYear) continue;
      const index = Number(match.index) || 0;
      const context = normalizeComparableTitle(
        text.slice(Math.max(0, index - 70), index + match[0].length + 70)
      );
      const personHit = normalizedPerson && context.includes(normalizedPerson);
      const eventHit = normalizedEvent && context.includes(normalizedEvent);
      if (!personHit && !eventHit) continue;
      const period = match[2] ? `${year}年${Number(match[2])}月` : `${year}年`;
      const evidenceWeight = Math.max(1, researchSourceScore(result));
      const contextWeight = (personHit ? 2 : 0) + (eventHit ? 4 : 0);
      const current = candidates.get(period) || {
        score: 0,
        sources: new Set(),
        maxAuthority: 0
      };
      current.score += evidenceWeight + contextWeight;
      current.sources.add(result.url);
      current.maxAuthority = Math.max(current.maxAuthority, evidenceWeight);
      candidates.set(period, current);
    }
  }

  const [bestPeriod, support] = [...candidates.entries()]
    .sort((a, b) => b[1].score - a[1].score)[0] || [];
  if (!support) return "";
  const authoritative = support.maxAuthority >= 5 && support.score >= 7;
  const corroborated = support.sources.size >= 2 && support.score >= 10;
  return authoritative || corroborated ? bestPeriod : "";
}

function personProfileSchema() {
  return {
    type: "object",
    additionalProperties: false,
    properties: {
      name: { type: "string" },
      role: { type: "string" },
      bio: { type: "string" },
      knownFor: { type: "string" },
      sourceLinks: {
        type: "array",
        items: {
          type: "object",
          additionalProperties: false,
          properties: { title: { type: "string" }, url: { type: "string" } },
          required: ["title", "url"]
        }
      }
    },
    required: ["name", "role", "bio", "knownFor", "sourceLinks"]
  };
}

function filterPersonSourceLinks(people, allowedUrls) {
  return (Array.isArray(people) ? people : []).map((person) => ({
    ...person,
    sourceLinks: (Array.isArray(person.sourceLinks) ? person.sourceLinks : [])
      .filter((link) => allowedUrls.has(link.url))
  }));
}

function preserveIdentifiedPeople(
  originalPeople,
  enrichedPeople,
  candidates,
  evidenceGroups
) {
  return originalPeople.map((original) => {
    const enriched = enrichedPeople.find((person) => person.name === original.name) || original;
    const fallbackResults = evidenceGroups.find((group) => group.name === original.name)
      ?.results.slice(0, 3) || [];
    let withSources = enriched.sourceLinks?.length
      ? enriched
      : {
          ...enriched,
          sourceLinks: fallbackResults.map((item) => ({
            title: item.title,
            url: item.url
          }))
        };
    if (/暂无(?:足够)?可靠资料/u.test(withSources.bio || "")) {
      const fallback = buildSearchFallbackProfile(original, evidenceGroups);
      withSources = {
        ...withSources,
        bio: fallback.bio,
        sourceLinks: withSources.sourceLinks?.length
          ? withSources.sourceLinks
          : fallback.sourceLinks
      };
    }
    return validateHighRiskFacts(withSources, candidates);
  });
}

function buildSearchFallbackProfile(person, evidenceGroups) {
  const results = evidenceGroups.find((group) => group.name === person.name)
    ?.results.slice(0, 3) || [];
  const best = results.find((item) => item.content) || results[0];
  const excerpt = String(best?.content || best?.title || "")
    .replace(/<[^>]+>/gu, " ")
    .replace(/\s+/gu, " ")
    .trim()
    .slice(0, 220);
  return {
    ...person,
    role: String(person.role || "").replace(/\*\*/gu, ""),
    bio: excerpt || "未检索到可展示的人物资料。",
    knownFor: "",
    sourceLinks: results.map((item) => ({ title: item.title, url: item.url }))
  };
}

function validateHighRiskFacts(person, candidates = []) {
  const linkedUrls = new Set(
    (Array.isArray(person.sourceLinks) ? person.sourceLinks : [])
      .map((source) => source.url)
  );
  const linkedCandidates = candidates
    .filter((candidate) => linkedUrls.has(candidate.url));
  if (!linkedCandidates.length) {
    return {
      ...person,
      role: String(person.role || "").replace(/\*\*/gu, "").trim(),
      bio: "暂无足够可靠资料。",
      knownFor: "",
      sourceLinks: []
    };
  }
  const sourceText = linkedCandidates
    .map((candidate) =>
      `${candidate.title || ""} ${candidate.content || ""} ${candidate.publishDate || ""}`
    )
    .join(" ");
  const keepSupportedNumbers = (value) => String(value || "")
    .split(/(?<=[。！？；])/u)
    .filter((sentence) => {
      const tokens = sentence.match(/(?:19|20)\d{2}|\d+(?:\.\d+)?/gu) || [];
      const namedYears = [...sentence.matchAll(/《([^》]*(?:19|20)\d{2}[^》]*)》/gu)]
        .map((match) => match[1]);
      return (
        (tokens.length === 0 || tokens.every((token) => sourceText.includes(token))) &&
        namedYears.every((phrase) => sourceText.includes(phrase))
      );
    })
    .join("")
    .trim();
  const removeEntertainmentTimelines = (value) => String(value || "")
    .replace(/\*\*/gu, "")
    .split(/(?<=[。！？；])/u)
    .filter((sentence) =>
      !(
        /(?:参加|加盟|入选|录制|选手).{0,10}《?(?:乘风|浪姐)/u.test(sentence) ||
        /《?(?:乘风|浪姐)\s*20\d{2}》?.{0,8}(?:选手|嘉宾|成员)/u.test(sentence)
      )
    )
    .join("")
    .trim();
  return {
    ...person,
    role: removeEntertainmentTimelines(keepSupportedNumbers(person.role)),
    bio: removeEntertainmentTimelines(keepSupportedNumbers(person.bio)) ||
      "暂无足够可靠资料。",
    knownFor: removeEntertainmentTimelines(keepSupportedNumbers(person.knownFor))
  };
}

function deduplicateSearchResults(results, limit) {
  const seen = new Set();
  const output = [];
  for (const result of results) {
    if (!result?.url || seen.has(result.url)) continue;
    seen.add(result.url);
    output.push(result);
    if (output.length >= limit) break;
  }
  return output;
}

async function generateFollowup(payload = {}) {
  let overview = payload.overview || {};
  let identifiedPeople = null;
  let names = ContentUtils.normalizeGuestNames(Array.isArray(overview.interviewees)
    ? overview.interviewees.map((person) => person.name)
    : [])
    .map(cleanFollowupSearchTerm)
    .filter((name) => name.length >= 2);
  if (!names.length && overview.contentType !== "knowledge") {
    identifiedPeople = await identifyInterviewPeople(payload);
    overview = { ...overview, ...identifiedPeople };
    names = ContentUtils.normalizeGuestNames(
      identifiedPeople.interviewees.map((person) => person.name)
    );
  }
  const topics = collectFollowupTopics(overview);
  const title = String(payload.video?.title || "").slice(0, 48);
  const knowledge = overview.contentType === "knowledge";
  const subjects = knowledge ? topics.slice(0, 3) : names;
  if (!subjects.length) throw createError("FOLLOWUP_TOPICS_MISSING", "未识别到核心主题，请先生成内容地图后重试。");
  const candidateGroups = (await Promise.all(subjects.map((guestName) =>
    collectFollowupCandidatesForGuest({
      guestName,
      topics,
      title,
      video: payload.video,
      knowledge,
      profile: (Array.isArray(overview.interviewees)
        ? overview.interviewees
        : []).find((person) =>
          cleanFollowupSearchTerm(person?.name) === guestName
        )
    })
  ))).map((group, index) =>
    ensureFollowupCategoryCoverage(group, subjects[index])
  );
  const missingGuests = subjects.filter((_name, index) => !candidateGroups[index].length);
  if (missingGuests.length) {
    throw createError(
      "FOLLOWUP_GUEST_RESULTS_MISSING",
      `暂未检索到${missingGuests.join("、")}的可靠延伸资料，请稍后重试。`
    );
  }
  const categoryGaps = subjects.map((name, index) => {
    const group = candidateGroups[index];
    const hasVideo = group.some((item) =>
      item.inferredType === "podcast" || item.inferredType === "video"
    );
    const hasArticle = group.some((item) => item.inferredType === "article");
    return {
      name,
      missing: [!hasVideo ? "视频" : "", !hasArticle ? "文章" : ""].filter(Boolean)
    };
  }).filter((item) => item.missing.length);
  if (categoryGaps.length) {
    throw createError(
      "FOLLOWUP_GUEST_CATEGORY_MISSING",
      `延伸资料仍不完整：${categoryGaps.map((item) =>
        `${item.name}缺少${item.missing.join("和")}`
      ).join("；")}。请稍后重试。`
    );
  }
  const candidates = candidateGroups.flat();
  if (!candidates.length) {
    throw createError(
      "FOLLOWUP_NO_CONCRETE_RESULTS",
      "没有检索到与本期人物或主题直接相关的具体视频和文章，请稍后重试。"
    );
  }

  const fallbackItems = candidates.map(followupItemFromCandidate);
  const aiCandidates = candidates.filter((item) => !item.searchFallback);
  if (!aiCandidates.length) {
    return {
      ok: true,
      followup: buildCandidateFollowup(candidates, subjects, topics),
      ...(identifiedPeople ? { people: identifiedPeople } : {})
    };
  }
  let result;
  try {
    result = await callAiJson({
    schemaName: "ai_followup",
    schema: {
      type: "object",
      additionalProperties: false,
      properties: {
        intro: { type: "string" },
        topics: { type: "array", items: { type: "string" } },
        items: {
          type: "array",
          items: {
            type: "object",
            additionalProperties: false,
            properties: {
              guestName: { type: "string", enum: subjects },
              title: { type: "string" },
              url: { type: "string" },
              type: {
                type: "string",
                enum: ["podcast", "video", "article"]
              },
              source: { type: "string" },
              why: { type: "string" },
              publishDate: { type: "string" }
            },
            required: [
              "guestName", "title", "url", "type", "source", "why", "publishDate"
            ]
          }
        }
      },
      required: ["intro", "topics", "items"]
    },
    instructions:
      `你是知识研究编辑。候选按${knowledge ? "核心主题" : "访谈人物"}以 guestName 字段分组。为${subjects.join("、")}分别挑选3至6条与本视频讨论主题直接相关的资料，包含视频或播客和知识分享、科普、研究类文章；不推荐只介绍人物生平但与主题无关的材料。knowledge 模式的 guestName 是主题名称，不能解释成人名。优先机构、高校、权威媒体、原作者的可靠内容，排除内容农场和标题党。why 说明资料补充了原视频的哪个知识点、方法或不同观点；URL 和 guestName 逐字复制候选，不编造链接，不推荐原视频。`,
    input: JSON.stringify({
      videoTitle: title,
      interviewees: subjects,
      keyTopics: topics,
      candidates: aiCandidates
    }),
    temperature: 0.2,
    maxTokens: 4200
    });
  } catch {
    return {
      ok: true,
      followup: buildCandidateFollowup(candidates, subjects, topics),
      ...(identifiedPeople ? { people: identifiedPeople } : {})
    };
  }
  const allowedPairs = new Set(aiCandidates.map((item) =>
    `${item.guestName}\n${item.url}`
  ));
  const selectedItems = (Array.isArray(result.items) ? result.items : [])
    .filter((item) => allowedPairs.has(`${item.guestName}\n${item.url}`))
    .map((item) => ({
      ...item,
      type: ["podcast", "video", "article"].includes(item.type)
        ? item.type
        : inferFollowupType(item)
    }))
    .filter((item) =>
      item?.url &&
      !isSearchLandingPage(item.url) &&
      !isCurrentVideoResult(item, payload.video)
    );
  result.items = ContentUtils.balanceFollowupGuestItems(
    selectedItems,
    fallbackItems,
    subjects,
    4
  ).sort((a, b) => {
    const guestDifference = subjects.indexOf(a.guestName) - subjects.indexOf(b.guestName);
    return guestDifference || followupTypeRank(a.type) - followupTypeRank(b.type);
  });
  if (!result.items.length) {
    throw createError(
      "FOLLOWUP_NO_VERIFIED_RESULTS",
      "没有得到可验证的具体资料链接，结果未保存。"
    );
  }
  result.intro = String(result.intro ||
    `已分别整理${subjects.join("、")}的延伸资料。`);
  if (candidates.some((item) => item.searchFallback)) {
    result.intro += " 部分分类暂未找到足够可靠的具体链接，已提供对应平台的搜索入口。";
  }
  result.topics = deduplicateStrings([
    ...subjects,
    ...(Array.isArray(result.topics) ? result.topics : []),
    ...topics
  ]).slice(0, 8);
  return {
    ok: true,
    followup: result,
    ...(identifiedPeople ? { people: identifiedPeople } : {})
  };
}

async function collectFollowupCandidatesForGuest({
  guestName,
  topics,
  title,
  video,
  knowledge = false,
  profile = {}
}) {
  const biliQueries = deduplicateStrings(knowledge ? [`${guestName} 科普`, `${guestName} 原理 教程`] : [
    `${guestName} 访谈`,
    `${guestName} 对话 播客`
  ]).map((query) => query.slice(0, 48));
  const webQueries = deduplicateStrings(knowledge ? [`${guestName} 原理 科普`, `${guestName} 研究 方法 解释`] : [
    `${guestName} ${topics[0] || "观点"} 深度讨论`,
    `${topics[0] || guestName} 知识分享`,
    topics[0] ? `${guestName} ${topics[0]}` : ""
  ]).filter(Boolean).map((query) => query.slice(0, 70));
  const [videoBatches, videoWebResults, webBatches, knowledgeResults] = await Promise.all([
    Promise.all(biliQueries.map((query) =>
      searchBilibiliVideos(query, 8).catch(() => [])
    )),
    searchWeb(`${guestName} ${knowledge ? "知识讲解" : topics[0] || "对谈"} 视频`, 10, { domain: "bilibili.com" })
      .catch(() => []),
    Promise.all(webQueries.map((query) => searchWeb(query, 10).catch(() => []))),
    Promise.resolve([])
  ]);
  const knowledgePages = knowledgeResults
    .filter((item) => {
      try {
        const host = new URL(item.url).hostname.toLowerCase();
        return host === "baike.baidu.com" || host.endsWith(".baike.baidu.com");
      } catch {
        return false;
      }
    })
    .map((item) => ({ ...item, media: "百度百科" }));
  const candidates = [];
  const seen = new Set();
  for (const item of [
    ...videoBatches.flat(),
    ...videoWebResults,
    ...webBatches.flat().filter(isUsableResearchEvidence),
    ...knowledgePages,
  ]) {
    const relevanceScore = followupRelevanceScore(item, [guestName], topics, title);
    if (
      !item.url ||
      seen.has(item.url) ||
      isCurrentVideoResult(item, video) ||
      isSearchLandingPage(item.url) ||
      relevanceScore < 1
    ) continue;
    seen.add(item.url);
    candidates.push({
      ...item,
      guestName,
      inferredType: inferFollowupType(item),
      relevanceScore
    });
  }
  candidates.sort((a, b) => followupCandidateScore(b) - followupCandidateScore(a));
  return candidates.slice(0, 18);
}

function ensureFollowupCategoryCoverage(candidates, guestName) {
  const output = Array.isArray(candidates) ? [...candidates] : [];
  const hasVideo = output.some((item) =>
    item.inferredType === "podcast" || item.inferredType === "video"
  );
  const hasArticle = output.some((item) => item.inferredType === "article");
  if (!hasVideo) {
    const query = `${guestName} 访谈`;
    output.push({
      guestName,
      title: `在 Bilibili 搜索“${query}”`,
      content: `暂未检索到${guestName}可验证的具体视频，点击查看 Bilibili 的实时搜索结果。`,
      url: `https://search.bilibili.com/all?keyword=${encodeURIComponent(query)}`,
      media: "Bilibili 搜索",
      publishDate: "",
      inferredType: "video",
      relevanceScore: 1,
      searchFallback: true
    });
  }
  if (!hasArticle) {
    const query = `${guestName} 人物专访`;
    output.push({
      guestName,
      title: `在百度搜索“${query}”`,
      content: `暂未检索到${guestName}可验证的具体文章，点击查看百度的实时搜索结果。`,
      url: `https://www.baidu.com/s?wd=${encodeURIComponent(query)}`,
      media: "百度搜索",
      publishDate: "",
      inferredType: "article",
      relevanceScore: 1,
      searchFallback: true
    });
  }
  return output;
}

function cleanFollowupSearchTerm(value) {
  return String(value || "")
    .replace(/<[^>]+>/gu, " ")
    .replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, "")
    .replace(/\s+/gu, " ")
    .trim();
}

function collectFollowupTopics(overview = {}) {
  const lenses = (Array.isArray(overview.thoughtFragments)
    ? overview.thoughtFragments.map((fragment) => fragment?.lens)
    : []);
  const chapters = (Array.isArray(overview.chapters)
    ? overview.chapters.map((chapter) => chapter?.title)
    : []);
  return deduplicateStrings([...(Array.isArray(overview.topics) ? overview.topics : []), ...lenses, ...chapters]
    .map(cleanFollowupSearchTerm)
    .filter((term) => term.length >= 2 && term.length <= 18))
    .slice(0, 5);
}

function deduplicateStrings(values) {
  return [...new Set(values.map((value) => String(value || "").trim()).filter(Boolean))];
}

function followupRelevanceScore(item, names, topics, videoTitle) {
  const haystack = normalizeComparableTitle(
    `${item.title || ""} ${item.content || ""}`
  );
  const nameHits = names.filter((name) =>
    haystack.includes(normalizeComparableTitle(name))
  ).length;
  const topicHits = topics.filter((topic) =>
    haystack.includes(normalizeComparableTitle(topic))
  ).length;
  const titleTerms = cleanFollowupSearchTerm(videoTitle)
    .split(/[\s|｜：:，,。！？!?《》【】（）()—–-]+/u)
    .map(normalizeComparableTitle)
    .filter((term) => term.length >= 2 && term.length <= 12);
  const titleHits = titleTerms.filter((term) => haystack.includes(term)).length;
  return nameHits * 20 + topicHits * 5 + Math.min(3, titleHits);
}

function isSearchLandingPage(value) {
  try {
    const url = new URL(String(value || ""));
    const host = url.hostname.toLocaleLowerCase();
    return (
      /(?:^|\.)search\.bilibili\.com$/u.test(host) ||
      /(?:^|\.)bing\.com$/u.test(host) && url.pathname.startsWith("/search") ||
      /(?:^|\.)baidu\.com$/u.test(host) && url.pathname.startsWith("/s")
    );
  } catch {
    return true;
  }
}

function isCurrentVideoResult(item, video = {}) {
  return ContentUtils.shouldExcludeFollowupResult(item, video);
}

function normalizeComparableTitle(value) {
  return ContentUtils.normalizeComparableTitle(value);
}

async function searchBilibiliVideos(query, count = 8) {
  const url = new URL("https://api.bilibili.com/x/web-interface/search/type");
  url.search = new URLSearchParams({
    search_type: "video",
    keyword: String(query || "").slice(0, 60),
    page: "1",
    page_size: String(Math.min(20, Math.max(1, count)))
  });
  const response = await fetch(url, { credentials: "include", cache: "no-store" });
  if (!response.ok) throw new Error(`Bilibili search HTTP ${response.status}`);
  const payload = await response.json();
  if (payload.code !== 0) throw new Error(payload.message || "Bilibili search failed");
  return (Array.isArray(payload.data?.result) ? payload.data.result : [])
    .filter((item) => item.bvid)
    .map((item) => ({
      title: stripSearchMarkup(item.title) || "Bilibili 视频",
      content: stripSearchMarkup(item.description),
      url: `https://www.bilibili.com/video/${item.bvid}`,
      media: item.author || "Bilibili",
      publishDate: item.pubdate
        ? new Date(Number(item.pubdate) * 1000).toISOString().slice(0, 10)
        : ""
    }));
}

function stripSearchMarkup(value) {
  return String(value || "")
    .replace(/<[^>]+>/gu, "")
    .replace(/&quot;/gu, '"')
    .replace(/&amp;/gu, "&")
    .replace(/\s+/gu, " ")
    .trim();
}

function buildCandidateFollowup(candidates, names, topics) {
  const fallbackItems = [...candidates]
    .sort((a, b) => followupCandidateScore(b) - followupCandidateScore(a))
    .map(followupItemFromCandidate);
  return {
    intro: `已分别整理${names.join("、")}的延伸资料。${
      candidates.some((item) => item.searchFallback)
        ? " 部分分类暂未找到足够可靠的具体链接，已提供对应平台的搜索入口。"
        : ""
    }`,
    topics: [...names, ...topics].filter(Boolean).slice(0, 8),
    items: ContentUtils.balanceFollowupGuestItems(
      [],
      fallbackItems,
      names,
      4
    ).sort((a, b) => {
      const guestDifference = names.indexOf(a.guestName) - names.indexOf(b.guestName);
      return guestDifference || followupTypeRank(a.type) - followupTypeRank(b.type);
    })
  };
}

function followupItemFromCandidate(item = {}) {
  return {
    guestName: item.guestName,
    title: item.title,
    url: item.url,
    type: item.inferredType || inferFollowupType(item),
    source: item.media || "网页",
    why: item.content?.slice(0, 140) || `与${item.guestName || "本期嘉宾"}相关。`,
    publishDate: item.publishDate || ""
  };
}

function inferFollowupType(item = {}) {
  const text = `${item.title || ""} ${item.content || ""}`.toLocaleLowerCase();
  let hostname = "";
  try {
    hostname = new URL(item.url).hostname.toLocaleLowerCase();
  } catch {
    return "article";
  }
  const videoHost = [
    "bilibili.com", "youtube.com", "youtu.be", "vimeo.com",
    "youku.com", "iqiyi.com", "v.qq.com", "ximalaya.com"
  ].some((domain) => hostname === domain || hostname.endsWith(`.${domain}`));
  if (
    videoHost &&
    /播客|podcast|访谈|采访|对谈|对话|圆桌|conversation|interview/u.test(text)
  ) {
    return "podcast";
  }
  return videoHost ? "video" : "article";
}

function followupTypeRank(type) {
  return ({ podcast: 0, video: 1, article: 2 })[type] ?? 3;
}

function followupCandidateScore(item) {
  const type = item.inferredType || inferFollowupType(item);
  const typeScore = ({ podcast: 300, video: 200, article: 100 })[type] || 0;
  return (
    typeScore +
    Math.max(-5, researchSourceScore(item)) * 5 +
    Math.max(0, Number(item.relevanceScore) || 0) * 10
  );
}

async function searchWeb(query, count = 10, options = {}) {
  const normalizedQuery = String(query || "").replace(/\s+/gu, " ").trim().slice(0, 70);
  const normalizedCount = Math.min(20, Math.max(1, Number(count) || 10));
  const domain = String(options.domain || "").trim().toLowerCase();
  const cacheKey =
    `webSearchCache:v2:${simpleTextHash(`${normalizedQuery}:${domain}`)}:${normalizedCount}`;
  const cached = await chrome.storage.session.get(cacheKey).catch(() => ({}));
  const cachedEntry = cached[cacheKey];
  if (
    cachedEntry?.query === normalizedQuery &&
    cachedEntry?.domain === domain &&
    Date.now() - Number(cachedEntry.cachedAt) < WEB_SEARCH_CACHE_TTL_MS &&
    Array.isArray(cachedEntry.results)
  ) {
    return cachedEntry.results;
  }
  if (pendingWebSearches.has(cacheKey)) {
    return pendingWebSearches.get(cacheKey);
  }
  const pending = performWebSearch(normalizedQuery, normalizedCount, domain)
    .then(async (results) => {
      await chrome.storage.session.set({
        [cacheKey]: {
          query: normalizedQuery,
          domain,
          cachedAt: Date.now(),
          results
        }
      }).catch(() => {});
      return results;
    })
    .finally(() => pendingWebSearches.delete(cacheKey));
  pendingWebSearches.set(cacheKey, pending);
  return pending;
}

async function performWebSearch(query, count, domain = "") {
  const response = await deepSeekFetch(AI_CONFIG.searchUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json", "anthropic-version": "2023-06-01" },
    body: JSON.stringify({
      model: AI_CONFIG.model,
      max_tokens: 1024,
      thinking: { type: "disabled" },
      messages: [{ role: "user", content: `请联网搜索“${query}”，只返回与查询直接相关的可靠结果。` }],
      tools: [{ type: "web_search_20250305", name: "web_search", max_uses: 1,
        ...(domain ? { allowed_domains: [domain] } : {}) }]
    })
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw createError(
      "WEB_SEARCH_API_ERROR",
      payload?.error?.message || `联网检索失败（HTTP ${response.status}）。`
    );
  }
  return normalizeDeepSeekWebSearchResponse(payload, count)
    .map((item) => ({
      title: String(item.title || "未命名结果"),
      content: String(item.content || ""),
      url: normalizeExternalUrl(item.link),
      media: String(item.media || ""),
      icon: normalizeExternalUrl(item.icon),
      publishDate: String(item.publish_date || "")
    }))
    .filter((item) => item.url && !isDisallowedKnowledgeSource(item.url));
}

function normalizeDeepSeekWebSearchResponse(payload, count = 10) {
  const blocks = Array.isArray(payload?.content) ? payload.content : [];
  const results = [];
  const seenUrls = new Set();
  for (const block of blocks) {
    if (block?.type !== "web_search_tool_result") continue;
    const items = Array.isArray(block.content) ? block.content : [];
    for (const item of items) {
      if (item?.type !== "web_search_result") continue;
      const link = String(item.url || item.link || "").trim();
      if (!/^https?:\/\//iu.test(link) || seenUrls.has(link)) continue;
      seenUrls.add(link);
      results.push({
        title: String(item.title || "未命名结果"),
        content: String(item.snippet || item.content || item.title || ""),
        link,
        media: String(item.source || ""),
        publish_date: String(item.page_age || item.publish_date || "")
      });
      if (results.length >= Math.min(20, Math.max(1, Number(count) || 10))) return results;
    }
  }
  return results;
}

function isDisallowedKnowledgeSource(value) {
  try {
    const host = new URL(value).hostname.toLowerCase();
    return (
      host === "wikidata.org" ||
      host.endsWith(".wikidata.org") ||
      host === "wikipedia.org" ||
      host.endsWith(".wikipedia.org")
    );
  } catch {
    return true;
  }
}

function normalizeExternalUrl(value) {
  try {
    const url = new URL(String(value || ""));
    return url.protocol === "https:" || url.protocol === "http:"
      ? url.href
      : "";
  } catch {
    return "";
  }
}

async function generateRemix(payload = {}) {
  const segments = requireTranscriptSegments(payload.segments);
  const transcript = prepareTranscriptForAi(segments, 90000);
  const allowedStyles = ["knowledge_share", "science_summary", "profile", "first_person", "insight_essay"];
  const requestedStyle = String(payload.style || "profile");
  let style = allowedStyles.includes(requestedStyle) ? requestedStyle : "knowledge_share";
  const length = String(payload.length || "medium");
  let people = payload.people || {};
  let interviewees = ContentUtils.normalizeGuestNames(people.interviewees);
  let identifiedPeople = null;
  if (!interviewees.length && !["knowledge_share", "science_summary"].includes(style) && people.contentType !== "knowledge") {
    identifiedPeople = await identifyInterviewPeople(payload);
    people = {
      contentType: identifiedPeople.contentType,
      topics: identifiedPeople.topics,
      interviewers: identifiedPeople.interviewers.map((person) => person.name),
      interviewees: identifiedPeople.interviewees.map((person) => person.name)
    };
    interviewees = ContentUtils.normalizeGuestNames(people.interviewees);
  }
  if (people.contentType === "knowledge" && ContentUtils.PERSON_SPECIFIC_REMIX_STYLES.has(style)) style = "knowledge_share";
  const interviewers = (Array.isArray(people.interviewers)
    ? people.interviewers
    : []).map((name) => String(name || "").trim()).filter(Boolean);
  const requestedGuest = String(payload.selectedGuest || "")
    .replace(/\s+/gu, "")
    .trim();
  if (
    ContentUtils.PERSON_SPECIFIC_REMIX_STYLES.has(style) &&
    interviewees.length > 1 &&
    !interviewees.includes(requestedGuest)
  ) {
    if (identifiedPeople) {
      return {
        ok: true,
        selectionRequired: true,
        people: identifiedPeople
      };
    }
    throw createError("REMIX_GUEST_REQUIRED", "请选择要写作的嘉宾对象。");
  }
  const primaryGuest = interviewees.includes(requestedGuest)
    ? requestedGuest
    : interviewees[0] || "主要被采访者";
  const allGuestsLabel = interviewees.join("、") || "主要被采访者";
  const styleInstructions = {
    knowledge_share: knowledgeArticleInstructions("knowledge_share"),
    science_summary: knowledgeArticleInstructions("science_summary"),
    profile:
      `你正在单独创作“人物特写”，中心人物是${primaryGuest}。文章回答“这个人如何在一连串选择与代价中成为今天的自己”。必须全程采用第三人称非虚构叙事，作者可以观察和分析，但不能冒充嘉宾说“我”。开篇从访谈中真实出现的一个场景、动作、语气、矛盾或决定切入，不写概括式导语；随后以2至4次关键选择或转折构成叙事弧线，把经历、性格张力、行动方式和代价交织起来，不能按年份罗列履历，也不能把观点逐条复述。每节必须既有可感知的具体经历，也有克制的第三人称解释；直接引语只能来自稿本。结尾回到人物尚未解决的问题、仍在坚持的价值或下一步处境。禁止使用自传口吻，禁止写成观点议论文。`,
    first_person:
      `你正在单独创作“嘉宾第一人称自述”，叙述者只能是${primaryGuest}。文章回答“我如何回望自己的经历、选择与代价”。从标题、导语到正文都要像嘉宾本人完成的一篇自传性文章：主体叙述持续使用“我”，不得出现“嘉宾认为”“他/她表示”“作为被采访者”等外部记者口吻，也不得把主持人${interviewers.join("、") || "的"}的问题或经历写成“我”的人生。按记忆触发、关键选择、遭遇的阻力、付出的代价、今天的理解组织出清晰时间流动，保留嘉宾的语言个性与情绪，但删除重复、口头禅和问答痕迹。只能改写嘉宾在稿本中明确表达的事实、感受和判断，绝不能代写其未说过的内心活动、动机、场景或结论。结尾必须是“我”对当下处境或未来选择的自我回答。禁止第三人称人物评价，禁止写成媒体人物特写。`,
    insight_essay:
      `你正在单独创作“深度文章”。文章不是${allGuestsLabel}中任何一人的生平介绍，也不是其第一人称自传，而是从整场访谈中选择一个最有解释力、最值得展开的核心观点或认知冲突，回答“这个观点在什么条件下成立，它解释了什么，又忽略了什么”。开篇提出一个具体问题或反常识判断；随后建立清楚的中心论点，每一节承担不同的论证任务，综合使用${allGuestsLabel}在访谈中的经历、观点、差异、细节和后果作为证据，而不是只围绕第一位嘉宾或按时间讲完某个人生。至少分析一处矛盾、限制条件、反例或可能的反对意见，再把个人经验推向更普遍的职业、关系、创作或社会观察。作者使用分析性第三人称，不冒充嘉宾说“我”，也不对人物作传记式赞颂。结尾给出有边界的结论或值得继续追问的问题，禁止鸡汤式升华和空泛总结。`
  };
  const lengthTargets = {
    short: "约800至1200字",
    medium: "约1600至2400字",
    long: "约2800至3800字"
  };
  const result = await callAiJson({
    schemaName: "remix_article",
    schema: {
      type: "object",
      additionalProperties: false,
      properties: {
        title: { type: "string" },
        deck: { type: "string" },
        mode: { type: "string", enum: [style] },
        sections: {
          type: "array",
          minItems: 3,
          maxItems: 7,
          items: {
            type: "object",
            additionalProperties: false,
            properties: {
              heading: { type: "string" },
              paragraphs: {
                type: "array",
                minItems: 2,
                maxItems: 5,
                items: { type: "string" }
              }
            },
            required: ["heading", "paragraphs"]
          }
        },
        disclaimer: { type: "string" }
      },
      required: ["title", "deck", "mode", "sections", "disclaimer"]
    },
    instructions:
      `${styleInstructions[style]}目标篇幅：${lengthTargets[length] || lengthTargets.medium}。这是一次完整文章创作，不是访谈摘要、提纲或问答整理。必须有明确开篇、持续推进的中段和有回响的结尾；相邻段落之间要有因果、时间、转折或论证关系，不能把互不相干的句子拼在一起。可以压缩、重排和转述，但不得编造事实、场景、引语或心理活动；直接引语只能来自稿本。sections 应有3至7节，每节 heading 使用12至28个汉字，写成信息充分、具有叙事或论证张力的小标题，不能只写“成长”“转折”“选择”等空泛短词；每节 paragraphs 是2至5个完整自然段，每段至少包含两句意义连贯的中文。不要在段落中使用 Markdown 标题、项目符号、编号、时间戳或说话人标签。各节之间必须形成清晰推进。输入中的 otherModeSamples 是同一访谈其他写作模式的样例，只用于提醒你避免照抄其标题、开篇句式和章节顺序；人物、事实和必要专有名词可以正常重合。mode 必须严格返回 ${style}。disclaimer 简短说明改写边界。`,
    input: JSON.stringify({
      taskMode: style,
      primaryGuest,
      selectedGuest: ContentUtils.PERSON_SPECIFIC_REMIX_STYLES.has(style)
        ? primaryGuest
        : "",
      interviewees,
      interviewers,
      videoTitle: payload.video?.title || "",
      transcript,
      otherModeSamples: (Array.isArray(payload.referenceRemixes)
        ? payload.referenceRemixes
        : []).slice(0, 2)
    }),
    temperature: 0.42,
    maxTokens: ({ short: 3200, medium: 5200, long: 7200 })[length] || 5200,
    validateResult: (value) => remixValidationIssues(
      value,
      style,
      length
    )
  });
  return {
    ok: true,
    remix: result,
    ...(identifiedPeople ? { people: identifiedPeople } : {})
  };
}

function remixValidationIssues(result, style, length) {
  if (!result || typeof result !== "object" || Array.isArray(result)) {
    return ["结果不是文章对象"];
  }
  const issues = [];
  if (result.mode !== style) issues.push(`叙事模式必须为 ${style}`);
  if (String(result.title || "").trim().length < 6) issues.push("文章标题过短");
  if (String(result.deck || "").trim().length < 25) issues.push("导语没有建立文章问题");
  const sections = Array.isArray(result.sections) ? result.sections : [];
  if (sections.length < 3) issues.push("文章结构不足三节");
  const headings = [];
  const paragraphs = [];
  for (const section of sections) {
    const heading = String(section?.heading || "").replace(/\s+/gu, "").trim();
    headings.push(heading);
    if (heading.length < 10) issues.push(`小标题“${heading || "空"}”过短`);
    const sectionParagraphs = Array.isArray(section?.paragraphs)
      ? section.paragraphs.map((paragraph) => String(paragraph || "").trim()).filter(Boolean)
      : [];
    if (sectionParagraphs.length < 2) {
      issues.push(`“${heading || "未命名小节"}”不足两个自然段`);
    }
    for (const paragraph of sectionParagraphs) {
      paragraphs.push(paragraph);
      if (paragraph.replace(/\s+/gu, "").length < 55) {
        issues.push(`“${heading || "未命名小节"}”存在过短段落`);
      }
      if (!/[。！？][^。！？]*[。！？]/u.test(paragraph)) {
        issues.push(`“${heading || "未命名小节"}”的段落不像完整文章段落`);
      }
    }
  }
  const body = paragraphs.join("\n");
  const compactLength = body.replace(/\s+/gu, "").length;
  const minimumLength = ({ short: 650, medium: 1200, long: 2000 })[length] || 1200;
  if (compactLength < minimumLength) {
    issues.push(`正文过短，至少需要约 ${minimumLength} 个汉字`);
  }

  const firstPersonOpenings = paragraphs.filter((paragraph) =>
    /^(?:“|「)?我/u.test(paragraph)
  ).length;
  const externalNarratorPhrases = (
    body.match(/(?:嘉宾认为|嘉宾表示|被采访者|他认为|她认为|他表示|她表示)/gu) || []
  ).length;
  if (style === "first_person") {
    const firstPersonMentions = (body.match(/我/gu) || []).length;
    if (firstPersonMentions < Math.max(6, paragraphs.length)) {
      issues.push("第一人称“我”的叙述密度不足，不像嘉宾自传");
    }
    if (externalNarratorPhrases > 1) {
      issues.push("混入了第三人称记者或嘉宾评价视角");
    }
  } else if (firstPersonOpenings > 1) {
    issues.push("第三人称文章混入了连续第一人称自述");
  }
  if (style === "insight_essay") {
    const reasoningMarkers = (
      body.match(/(?:因为|因此|但是|然而|意味着|关键在于|问题在于|如果|并非|反而|前提|代价)/gu) || []
    ).length;
    if (reasoningMarkers < 5) {
      issues.push("论证连接不足，仍像人物摘要而不是深度文章");
    }
  }

  return [...new Set(issues)].slice(0, 8);
}

async function askPodcast(payload = {}) {
  const question = String(payload.question || "").trim();
  if (!question) {
    throw createError("EMPTY_QUESTION", "请输入想向这期视频提出的问题。");
  }
  const segments = requireTranscriptSegments(payload.segments);
  const transcript = prepareTranscriptForAi(segments, 45000);
  const videoTitle = String(payload.video?.title || "");
  const normalizedQuestion = question.replace(/[*_#`]/gu, " ").replace(/\s+/gu, " ").trim();
  const webResults = selectPreferredResearchEvidence(deduplicateSearchResults(
    (await Promise.all([
      searchWeb(normalizedQuestion.slice(0, 100), 10).catch(() => []),
      searchWeb(
        `${normalizedQuestion.slice(0, 80)} 权威资料 简介 主要作品`,
        10
      ).catch(() => [])
    ])).flat().filter(isUsableResearchEvidence),
    16
  ), 12);
  const result = await callAiJson({
    schemaName: "podcast_answer",
    schema: {
      type: "object",
      additionalProperties: false,
      properties: {
        directAnswer: { type: "string" },
        contextExplanation: { type: "string" },
        citations: {
          type: "array",
          items: {
            type: "object",
            additionalProperties: false,
            properties: {
              from: { type: "number" },
              label: { type: "string" },
              quote: { type: "string" }
            },
            required: ["from", "label", "quote"]
          }
        },
        sources: {
          type: "array",
          items: {
            type: "object",
            additionalProperties: false,
            properties: {
              title: { type: "string" },
              url: { type: "string" }
            },
            required: ["title", "url"]
          }
        }
      },
      required: ["directAnswer", "contextExplanation", "citations", "sources"]
    },
    instructions:
      "你是访谈陪看研究助手。directAnswer 只回答用户问题本身，不能以‘在访谈中’‘某某提到’开头，也不能复述当前谈话；contextExplanation 才用于说明这个问题与当前访谈的关系。对于‘某人是谁、主要作品是什么’这类问题，directAnswer 直接说明其身份、重要性与3至6项公认代表作，contextExplanation 再用一两句话解释这里为什么提到此人。对于电影、书籍、人物、历史事件或专业概念，可以使用联网搜索候选补充背景。只采用搜索候选明确支持的事实，优先百科、本人或机构页面、权威媒体；不要引用内容农场式推荐清单来支撑人物身份和作品。搜索结果不足或冲突时明确说明不确定性。两部分合计控制在160至420字，不使用模板化标题。citations 只引用逐字稿，最多2个最相关时间点；sources 最多4个，只能逐字复制联网候选 URL，不得生成链接。",
    input: JSON.stringify({
      videoTitle,
      question,
      playbackTimeWhenAsked: Number(payload.currentTime) || 0,
      nearbyTranscript: selectTranscriptAroundTime(
        transcript,
        Number(payload.currentTime) || 0,
        8
      ),
      transcript,
      webResults
    }),
    temperature: 0.2,
    maxTokens: 1800
  });
  const allowedUrls = new Set(webResults.map((item) => item.url));
  const transcriptTimes = transcript.map((segment) => Number(segment.from))
    .filter((time) => Number.isFinite(time));
  result.citations = (Array.isArray(result.citations) ? result.citations : [])
    .map((citation) => ({
      ...citation,
      from: nearestTranscriptTime(citation.from, transcriptTimes)
    }))
    .filter((citation) => citation.from >= 0)
    .slice(0, 2);
  const seenSources = new Set();
  result.sources = (Array.isArray(result.sources) ? result.sources : [])
    .filter((source) =>
      source?.url &&
      allowedUrls.has(source.url) &&
      !seenSources.has(source.url) &&
      seenSources.add(source.url)
    )
    .slice(0, 4);
  result.answer = [
    String(result.directAnswer || "").trim(),
    String(result.contextExplanation || "").trim()
  ].filter(Boolean).join("\n\n");
  return { ok: true, answer: result };
}

function rankResearchEvidence(results) {
  return [...results].sort(
    (a, b) => researchSourceScore(b) - researchSourceScore(a)
  );
}

function selectPreferredResearchEvidence(results, limit = 12) {
  const ranked = rankResearchEvidence(results);
  const preferred = ranked.filter((result) => researchSourceScore(result) >= 5);
  const selection = preferred.length >= Math.min(4, limit)
    ? preferred
    : ranked.filter((result) => researchSourceScore(result) >= 1);
  return selection.slice(0, limit);
}

function researchSourceScore(result) {
  try {
    const host = new URL(result.url).hostname.toLocaleLowerCase();
    if (host.endsWith(".gov.cn") || /\.(?:gov|edu|ac)\.cn$/u.test(host)) return 10;
    if (host === "baike.baidu.com" || host.endsWith(".baike.baidu.com")) return 9;
    if (/(?:imdb\.com|oscars\.org|criterion\.com|bfi\.org\.uk|loc\.gov)$/u.test(host)) return 8;
    if (/(?:people\.com\.cn|xinhuanet\.com|cctv\.com|chinanews\.com|thepaper\.cn|caixin\.com|bjnews\.com\.cn|infzm\.com|gmw\.cn|cnr\.cn)$/u.test(host)) return 8;
    if (/(?:bbc\.com|reuters\.com|apnews\.com|nytimes\.com|theguardian\.com|ft\.com|economist\.com)$/u.test(host)) return 8;
    if (/(?:douban\.com|mtime\.com|baike\.baidu\.com|bilibili\.com|youtube\.com|ximalaya\.com)$/u.test(host)) return 5;
    if (/(?:sohu\.com|163\.com|qq\.com|sina\.com\.cn)$/u.test(host)) return 3;
    if (/(?:toutiao\.com|360kuai\.com|hao123\.com|baijiahao\.baidu\.com)$/u.test(host)) return -3;
    return 1;
  } catch {
    return -5;
  }
}

function isUsableResearchEvidence(result) {
  try {
    const host = new URL(result.url).hostname.toLocaleLowerCase();
    if (researchSourceScore(result) < 0) return false;
    const title = String(result.title || "");
    if (/(?:好电影推荐|必看电影|十部经典|十大经典|演员列表|盘点\d*)/u.test(title)) {
      return false;
    }
    return Boolean(
      title.trim() &&
      (String(result.content || "").trim() || researchSourceScore(result) >= 5)
    );
  } catch {
    return false;
  }
}

function selectTranscriptAroundTime(transcript, seconds, radius) {
  if (!transcript.length) return [];
  let nearestIndex = 0;
  let nearestDistance = Number.POSITIVE_INFINITY;
  transcript.forEach((segment, index) => {
    const distance = Math.abs((Number(segment.from) || 0) - seconds);
    if (distance < nearestDistance) {
      nearestDistance = distance;
      nearestIndex = index;
    }
  });
  return transcript.slice(
    Math.max(0, nearestIndex - radius),
    Math.min(transcript.length, nearestIndex + radius + 1)
  );
}

async function askPageContext(payload = {}, sourceTab = null) {
  const question = String(payload.question || "").trim();
  if (!question) {
    throw createError("EMPTY_QUESTION", "请输入此刻想了解的问题。");
  }
  const tab = sourceTab?.id && SUPPORTED_VIDEO_URL.test(sourceTab.url || "")
    ? sourceTab
    : await getActiveBilibiliTab();
  const { lastTranscript } = await chrome.storage.session.get("lastTranscript");
  const { bvid, pageNumber } = parseVideoPage(tab.url);
  const transcript = lastTranscript?.tabId === tab.id && lastTranscript.video?.bvid === bvid && lastTranscript.video.page === pageNumber
    ? lastTranscript
    : await loadTranscriptForActiveTab(tab);
  const response = await askPodcast({
    video: transcript.video,
    question,
    currentTime: Math.max(0, Number(payload.seconds) || 0),
    segments: transcript.segments
  });
  const key = `timelineNotes:${getVideoCacheKey(transcript.video)}`;
  const stored = await chrome.storage.local.get(key);
  const notes = Array.isArray(stored[key]) ? stored[key] : [];
  const note = {
    id: crypto.randomUUID(),
    type: "qa",
    time: Math.max(0, Number(payload.seconds) || 0),
    question,
    answer: response.answer.answer,
    citations: response.answer.citations || [],
    sources: response.answer.sources || [],
    createdAt: Date.now()
  };
  notes.push(note);
  await chrome.storage.local.set({ [key]: notes });
  chrome.runtime.sendMessage({ type: "PAGE_NOTE_SAVED", note }).catch(() => {});
  return { ok: true, answer: response.answer, note };
}

function requireTranscriptSegments(value) {
  if (!Array.isArray(value) || value.length === 0) {
    throw createError("NO_SEGMENTS", "没有可分析的智能稿本段落。");
  }
  return value;
}

function prepareTranscriptForAi(segments, maxCharacters = 220000) {
  const normalized = segments.map(toAiSegment);
  const totalCharacters = normalized.reduce(
    (sum, segment) => sum + String(segment.text || "").length + 60,
    0
  );
  if (totalCharacters <= maxCharacters) {
    return normalized;
  }

  const stride = Math.max(2, Math.ceil(totalCharacters / maxCharacters));
  const sampled = normalized.filter((_, index) => index % stride === 0);
  const last = normalized[normalized.length - 1];
  if (sampled[sampled.length - 1]?.id !== last.id) {
    sampled.push(last);
  }
  return sampled;
}

function prepareTranscriptForHighlights(segments, maxCharacters = 65000) {
  const normalized = segments.map(toAiSegment);
  const characterCost = (segment) =>
    String(segment.text || "").length + 60;
  const totalCharacters = normalized.reduce(
    (sum, segment) => sum + characterCost(segment),
    0
  );
  if (totalCharacters <= maxCharacters) return normalized;

  const selectedIndexes = new Set();
  const coverageStride = Math.max(1, Math.ceil(normalized.length / 80));
  for (let index = 0; index < normalized.length; index += coverageStride) {
    selectedIndexes.add(index);
  }
  selectedIndexes.add(normalized.length - 1);

  const signalPattern =
    /(?:但是|然而|后来|没想到|第一次|最后|真正|最重要|问题是|代价|后悔|失败|成功|害怕|愤怒|崩溃|决定|选择|改变|为什么|意味着|本质|其实|原来|直到)/gu;
  const ranked = normalized.map((segment, index) => {
    const text = String(segment.text || "");
    const signalCount = text.match(signalPattern)?.length || 0;
    const punctuationCount = text.match(/[！？“”]/gu)?.length || 0;
    return {
      index,
      score:
        Math.min(text.length, 800) +
        signalCount * 90 +
        punctuationCount * 24
    };
  }).sort((a, b) => b.score - a.score);

  let usedCharacters = [...selectedIndexes].reduce(
    (sum, index) => sum + characterCost(normalized[index]),
    0
  );
  for (const candidate of ranked) {
    if (usedCharacters >= maxCharacters) break;
    for (const index of [candidate.index - 1, candidate.index, candidate.index + 1]) {
      if (
        index < 0 ||
        index >= normalized.length ||
        selectedIndexes.has(index)
      ) {
        continue;
      }
      const nextCost = characterCost(normalized[index]);
      if (usedCharacters + nextCost > maxCharacters) continue;
      selectedIndexes.add(index);
      usedCharacters += nextCost;
    }
  }

  return [...selectedIndexes]
    .sort((a, b) => a - b)
    .map((index) => normalized[index]);
}

function toAiSegment(segment) {
  return {
    id: segment.id,
    from: segment.from,
    to: segment.to,
    text: segment.text,
    speaker: segment.speaker || undefined
  };
}

async function callAiJson({
  schemaName,
  schema,
  instructions,
  input,
  temperature,
  maxTokens = AI_CONFIG.defaultMaxTokens,
  validateResult
}) {
  const actionId = crypto.randomUUID().replace(/-/gu, "");
  const streamReporter = createAiStreamReporter(schemaName);
  const systemPrompt =
    `${instructions}\n你必须只返回一个符合以下 JSON Schema 的纯 JSON 对象。` +
    "第一个非空字符必须是 {，最后一个非空字符必须是 }；" +
    "必须包含 required 中的全部字段，不得输出 additionalProperties 未声明的字段；" +
    "禁止 Markdown 代码块、注释、前后说明、尾随逗号和未转义的字符串换行：\n" +
    JSON.stringify(schema);
  const messages = [
    { role: "system", content: systemPrompt },
    { role: "user", content: input }
  ];
  let payload = await requestAiProxyCompletion({
    messages,
    temperature,
    maxTokens,
    enforceJson: true,
    feature: schemaName,
    actionId,
    onStream: streamReporter
  });
  let outputText = extractChatCompletionText(payload);

  if (!outputText) {
    throw createError(
      "AI_PROXY_EMPTY_OUTPUT",
      "云端 AI 没有返回可用文本。",
      { responseId: payload.id }
    );
  }

  let parsed = tryParseModelJson(outputText);
  let validationIssues = parsed.ok
    ? normalizeValidationIssues(validateResult, parsed.value)
    : ["回复不是有效 JSON"];
  if (parsed.ok && validationIssues.length === 0) {
    return parsed.value;
  }

  payload = await requestAiProxyCompletion({
    messages: [
      {
        role: "system",
        content:
          "你是 JSON 结果修复器。只根据校验问题修复候选结果，保留其中正确内容，" +
          `并返回符合此 JSON Schema 的完整对象：${JSON.stringify(schema)}`
      },
      {
        role: "user",
        content:
          `校验问题：${validationIssues.join("；")}\n` +
          `待修复结果：${outputText}\n` +
          "只输出修复后的 JSON 对象，不要解释或道歉。"
      }
    ],
    temperature: 0,
    maxTokens,
    enforceJson: true,
    feature: schemaName,
    actionId,
    onStream: streamReporter
  });
  outputText = extractChatCompletionText(payload);
  parsed = tryParseModelJson(outputText);
  validationIssues = parsed.ok
    ? normalizeValidationIssues(validateResult, parsed.value)
    : ["回复不是有效 JSON"];
  if (parsed.ok && validationIssues.length === 0) {
    return parsed.value;
  }

  const outputPreview = safeOutputPreview(outputText);
  const previewMessage = !parsed.ok && outputPreview
    ? ` 模型回复：${outputPreview}`
    : "";
  throw createError(
    parsed.ok ? "AI_PROXY_INCOMPLETE_RESULT" : "AI_PROXY_INVALID_JSON",
    `云端 AI 连续两次没有返回完整结果：${validationIssues.join("；")}。` +
      previewMessage,
    {
      responseId: payload.id,
      model: AI_CONFIG.model,
      outputPreview
    }
  );
}

function normalizeValidationIssues(validateResult, value) {
  if (typeof validateResult !== "function") return [];
  try {
    const result = validateResult(value);
    if (result === true || result == null) return [];
    if (result === false) return ["结果未通过完整性校验"];
    return (Array.isArray(result) ? result : [result])
      .map((issue) => String(issue || "").trim())
      .filter(Boolean);
  } catch {
    return ["结果完整性校验失败"];
  }
}

async function requestAiProxyCompletion({
  messages,
  temperature,
  maxTokens,
  enforceJson,
  feature,
  actionId,
  onStream
}) {
  const sendWithTransportFallback = async (jsonMode) => {
    try {
      return await sendAiProxyRequest({
        messages,
        temperature,
        maxTokens,
        enforceJson: jsonMode,
        feature,
        actionId,
        onStream,
        stream: true
      });
    } catch (error) {
      if (error?.code !== "AI_PROXY_INVALID_RESPONSE") throw error;
      onStream?.({
        fallback: true,
        fallbackReason: String(
          error?.details?.cause || error?.message || ""
        ).slice(0, 160),
        receivedCharacters: 0,
        done: false
      });
      return sendAiProxyRequest({
        messages,
        temperature,
        maxTokens,
        enforceJson: jsonMode,
        feature,
        actionId,
        onStream,
        stream: false
      });
    }
  };
  let result = await sendWithTransportFallback(enforceJson);

  if (!result.response.ok && enforceJson && result.response.status === 400) {
    result = await sendWithTransportFallback(false);
  }

  if (!result.response.ok) {
    throw createError(
      "AI_PROXY_API_ERROR",
      result.payload?.error?.message ||
        `DeepSeek API请求失败（HTTP ${result.response.status}）。`,
      {
        status: result.response.status,
        type: result.payload?.error?.type,
        code: result.payload?.error?.code,
        model: AI_CONFIG.model
      }
    );
  }

  return result.payload;
}

async function sendAiProxyRequest({
  messages,
  temperature,
  maxTokens,
  enforceJson,
  feature,
  actionId,
  onStream,
  stream = true
}) {
  let response;
  try {
    response = await deepSeekFetch(AI_CONFIG.chatUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-AI-Action-ID": actionId
      },
      body: JSON.stringify({
        model: AI_CONFIG.model,
        messages,
        temperature,
        max_tokens: maxTokens,
        stream,
        thinking: { type: "disabled" },
        ...(enforceJson
          ? { response_format: { type: "json_object" } }
          : {})
      })
    }, feature);
  } catch (error) {
    if (["USER_API_KEY_REQUIRED", "AI_CONSENT_REQUIRED"].includes(error?.code)) throw error;
    throw createError(
      "AI_PROXY_NETWORK_ERROR",
      `无法连接 DeepSeek API（${AI_CONFIG.chatUrl}）：${error.message || "Failed to fetch"}`
    );
  }

  let payload;
  try {
    payload = await readAiProxyPayload(response, onStream);
  } catch (error) {
    if (!response.ok) {
      throw createError("AI_PROXY_API_ERROR", `AI 服务请求失败（HTTP ${response.status}）。`, { status: response.status });
    }
    if (error?.name === "TypeError" || error?.name === "AbortError" || error?.code === "AI_PROXY_NETWORK_ERROR") {
      throw createError("AI_PROXY_NETWORK_ERROR", "接收 AI 内容时连接中断，请联网后重试。", { status: response.status });
    }
    throw createError(
      "AI_PROXY_INVALID_RESPONSE",
      `DeepSeek API返回了无法解析的响应（HTTP ${response.status}）。`,
      { status: response.status, cause: String(error?.message || error).slice(0, 160) }
    );
  }

  return { response, payload };
}

async function readAiProxyPayload(response, onStream) {
  const contentType = String(response.headers.get("content-type") || "");
  if (!contentType.includes("text/event-stream")) {
    const rawText = await response.text();
    if (!/^\s*(?:data:|:\s*keep-alive)/u.test(rawText)) {
      return JSON.parse(rawText);
    }
    return readAiSseText(rawText, onStream);
  }
  if (!response.body) {
    throw new Error("流式响应没有可读取的内容。");
  }
  let outputText = "";
  let responseId = "";
  let model = "";
  let invalidBlocks = 0;
  let completed = false;
  const processBlock = (block) => {
    const event = StreamUtils.parseSseDataBlock(block);
    if (event.done || event.finishReason) completed = true;
    if (event.invalid) invalidBlocks += 1;
    if (event.id) responseId = event.id;
    if (event.model) model = event.model;
    if (!event.text) return;
    outputText += event.text;
    onStream?.({
      delta: event.text,
      text: outputText,
      receivedCharacters: outputText.length,
      done: false
    });
  };
  for await (const block of StreamUtils.readSseBlocks(response.body)) processBlock(block);
  if (!completed && outputText.trim()) throw createError("AI_PROXY_NETWORK_ERROR", "AI 流式连接提前结束，未收到完整结果。");
  if (!outputText.trim()) {
    throw new Error(
      invalidBlocks
        ? `SSE 包含 ${invalidBlocks} 个无法解析的数据块。`
        : "SSE 没有返回模型正文。"
    );
  }
  onStream?.({
    delta: "",
    text: outputText,
    receivedCharacters: outputText.length,
    done: true
  });
  return {
    id: responseId,
    model,
    choices: [{ message: { role: "assistant", content: outputText } }]
  };
}

function readAiSseText(rawText, onStream) {
  let outputText = "";
  let responseId = "";
  let model = "";
  let invalidBlocks = 0;
  let completed = false;
  for (const block of String(rawText || "").split(/\r?\n\r?\n/u)) {
    const event = StreamUtils.parseSseDataBlock(block);
    if (event.done || event.finishReason) completed = true;
    if (event.invalid) invalidBlocks += 1;
    if (event.id) responseId = event.id;
    if (event.model) model = event.model;
    if (!event.text) continue;
    outputText += event.text;
    onStream?.({
      delta: event.text,
      text: outputText,
      receivedCharacters: outputText.length,
      done: false
    });
  }
  if (!completed && outputText.trim()) throw createError("AI_PROXY_NETWORK_ERROR", "AI 流式连接提前结束，未收到完整结果。");
  if (!outputText.trim()) {
    throw new Error(
      invalidBlocks
        ? `SSE 包含 ${invalidBlocks} 个无法解析的数据块。`
        : "SSE 没有返回模型正文。"
    );
  }
  onStream?.({
    delta: "",
    text: outputText,
    receivedCharacters: outputText.length,
    done: true
  });
  return {
    id: responseId,
    model,
    choices: [{ message: { role: "assistant", content: outputText } }]
  };
}

function createAiStreamReporter(feature) {
  let lastReportedAt = 0;
  return (progress = {}) => {
    const now = Date.now();
    if (!progress.done && now - lastReportedAt < 120) return;
    lastReportedAt = now;
    const message = {
      type: "AI_STREAM_PROGRESS",
      feature,
      receivedCharacters: Number(progress.receivedCharacters) || 0,
      done: progress.done === true,
      fallback: progress.fallback === true,
      fallbackReason: String(progress.fallbackReason || "").slice(0, 160)
    };
    chrome.runtime.sendMessage(message).catch(() => {});
    if (feature === "podcast_answer") {
      chrome.tabs.query({ active: true, currentWindow: true })
        .then(([tab]) => tab?.id
          ? chrome.tabs.sendMessage(tab.id, message).catch(() => {})
          : undefined)
        .catch(() => {});
    }
  };
}

async function deepSeekFetch(url, options = {}) {
  // Only these two fixed provider endpoints may receive the user's key.
  if (![AI_CONFIG.chatUrl, AI_CONFIG.searchUrl].includes(url)) {
    throw createError("INVALID_AI_ENDPOINT", "不允许的 AI 服务地址。");
  }
  const userApiKey = await getDeepSeekUserKey();
  if (!userApiKey) {
    throw createError("USER_API_KEY_REQUIRED", "请先填写自己的 DeepSeek API Key。");
  }
  const consent = await chrome.storage.local.get("aiDataConsent");
  if (consent.aiDataConsent?.granted !== true || consent.aiDataConsent?.version !== 2) {
    throw createError("AI_CONSENT_REQUIRED", "请先在 AI 能力中阅读数据说明并授权直接调用 DeepSeek。");
  }
  const headers = new Headers(options.headers || {});
  headers.delete("X-AI-Action-ID");
  if (url === AI_CONFIG.searchUrl) headers.set("x-api-key", userApiKey);
  else headers.set("Authorization", `Bearer ${userApiKey}`);
  return fetch(url, { ...options, headers, redirect: "error" });
}

function extractChatCompletionText(payload) {
  return payload?.choices?.[0]?.message?.content || "";
}

function stripJsonFence(text) {
  return String(text)
    .trim()
    .replace(/^```(?:json)?\s*/iu, "")
    .replace(/\s*```$/u, "")
    .trim();
}

function tryParseModelJson(text) {
  const normalized = stripJsonFence(text);
  const candidates = [normalized];
  const firstBrace = normalized.indexOf("{");
  const lastBrace = normalized.lastIndexOf("}");
  if (firstBrace >= 0 && lastBrace > firstBrace) {
    candidates.push(normalized.slice(firstBrace, lastBrace + 1));
  }

  for (const candidate of candidates) {
    try {
      return { ok: true, value: JSON.parse(candidate) };
    } catch {
      // Try the next candidate before requesting a repair.
    }
  }

  return { ok: false };
}

function safeOutputPreview(text) {
  return String(text || "")
    .replace(/sk-[a-zA-Z0-9_-]+/gu, "[REDACTED_KEY]")
    .replace(/\s+/gu, " ")
    .trim()
    .slice(0, 180);
}

async function seekActiveVideo(seconds) {
  if (!Number.isFinite(Number(seconds)) || Number(seconds) < 0) {
    throw createError("INVALID_TIMESTAMP", "时间戳无效。");
  }

  const tab = await getActiveBilibiliTab();
  const response = await sendMessageToVideoTab(tab.id, {
    type: "SEEK_VIDEO",
    seconds: Number(seconds)
  });

  if (!response?.ok) {
    throw createError(
      response?.error?.code || "SEEK_FAILED",
      response?.error?.message || "无法控制当前播放器。"
    );
  }

  return {
    ok: true,
    seconds: response.seconds
  };
}

async function getPlaybackState() {
  const tab = await getActiveBilibiliTab();
  const response = await sendMessageToVideoTab(tab.id, {
    type: "GET_PLAYBACK_STATE"
  });
  if (!response?.ok) {
    throw createError(
      response?.error?.code || "VIDEO_NOT_FOUND",
      response?.error?.message || "无法读取播放器时间。"
    );
  }
  return response;
}

async function prepareCollageFrame(seconds) {
  if (!Number.isFinite(Number(seconds)) || Number(seconds) < 0) {
    throw createError("INVALID_TIMESTAMP", "时间戳无效。");
  }
  const tab = await getActiveBilibiliTab();
  const response = await sendMessageToVideoTab(tab.id, {
    type: "PREPARE_COLLAGE_FRAME",
    seconds: Number(seconds)
  });
  if (!response?.ok) {
    throw createError(
      response?.error?.code || "FRAME_PREPARE_FAILED",
      response?.error?.message || "无法定位并播放当前视频。"
    );
  }
  return response;
}

async function captureActiveVideoFrame(danmakuConfirmed = false) {
  const tab = await getActiveBilibiliTab();
  let context;
  try {
    context = await sendMessageToVideoTab(tab.id, { type: "PREPARE_VIDEO_CAPTURE", danmakuConfirmed });
    if (!context?.ok) {
      throw createError(
        context?.error?.code || "VIDEO_CAPTURE_NOT_READY",
        context?.error?.message || "播放器尚未准备好截图。"
      );
    }
    const dataUrl = await chrome.tabs.captureVisibleTab(tab.windowId, {
      format: "jpeg",
      quality: 92
    });
    if (!dataUrl) throw createError("CAPTURE_EMPTY", "浏览器没有返回截图。");
    return { ok: true, dataUrl, context };
  } finally {
    await chrome.tabs.sendMessage(tab.id, { type: "RESTORE_VIDEO_CAPTURE" }).catch(() => {});
  }
}

async function sendVideoClipCommand(type, payload = {}) {
  let tab;
  const requestedTabId = Number(payload.tabId);
  if (Number.isInteger(requestedTabId) && requestedTabId > 0) {
    tab = await chrome.tabs.get(requestedTabId).catch(() => null);
  }
  if (!tab || !SUPPORTED_VIDEO_URL.test(tab.url || "")) {
    tab = await getActiveBilibiliTab();
  }
  const response = await sendMessageToVideoTab(tab.id, {
    type,
    recordingId: String(payload.recordingId || ""),
    from: Number(payload.from),
    to: Number(payload.to)
  });
  if (!response?.ok) {
    throw createError(
      response?.error?.code || "VIDEO_RECORDING_FAILED",
      response?.error?.message || "无法控制当前视频录制。"
    );
  }
  return response;
}

async function sendMessageToVideoTab(tabId, message) {
  try {
    return await chrome.tabs.sendMessage(tabId, message);
  } catch (error) {
    const text = String(error?.message || error);
    const receiverMissing =
      text.includes("Receiving end does not exist") ||
      text.includes("Could not establish connection");
    if (!receiverMissing) throw error;
    try {
      await chrome.scripting.executeScript({
        target: { tabId },
        files: ["content.js"]
      });
      await new Promise((resolve) => setTimeout(resolve, 80));
      return await chrome.tabs.sendMessage(tabId, message);
    } catch (injectionError) {
      throw createError(
        "PLAYER_BRIDGE_UNAVAILABLE",
        `播放器连接脚本无法启动：${injectionError.message || injectionError}`
      );
    }
  }
}

async function savePageNote(payload = {}, sourceTab = null) {
  const seconds = Math.max(0, Number(payload.seconds) || 0);
  const text = String(payload.text || "").trim().slice(0, 1000);
  if (!text) {
    throw createError("EMPTY_NOTE", "笔记内容不能为空。");
  }

  const tab = sourceTab?.id && SUPPORTED_VIDEO_URL.test(sourceTab.url || "")
    ? sourceTab
    : await getActiveBilibiliTab();
  const { lastTranscript } = await chrome.storage.session.get("lastTranscript");
  if (!lastTranscript?.video || lastTranscript.tabId !== tab.id) {
    throw createError("TRANSCRIPT_NOT_READY", "请先在侧栏中加载当前视频的智能稿本。");
  }

  const key = `timelineNotes:${getVideoCacheKey(lastTranscript.video)}`;
  const stored = await chrome.storage.local.get(key);
  const notes = Array.isArray(stored[key]) ? stored[key] : [];
  const note = {
    id: crypto.randomUUID(),
    type: "note",
    time: seconds,
    text,
    createdAt: Date.now()
  };
  notes.push(note);
  await chrome.storage.local.set({ [key]: notes });
  chrome.runtime.sendMessage({ type: "PAGE_NOTE_SAVED", note }).catch(() => {});
  return { ok: true, note };
}

async function getActiveBilibiliTab() {
  const [tab] = await chrome.tabs.query({
    active: true,
    currentWindow: true
  });

  if (!tab?.id || !tab.url) {
    throw createError(
      "ACTIVE_TAB_NOT_FOUND",
      "没有找到当前活动页面。"
    );
  }

  if (!SUPPORTED_VIDEO_URL.test(tab.url)) {
    throw createError(
      "UNSUPPORTED_PAGE",
      "请先打开一个普通的 Bilibili 视频页面。"
    );
  }

  return tab;
}

function parseVideoPage(urlString) {
  const url = new URL(urlString);
  const match = url.pathname.match(/\/video\/(BV[a-zA-Z0-9]+)/);

  if (!match) {
    throw createError(
      "BVID_NOT_FOUND",
      "无法从当前地址识别 BV 号。"
    );
  }

  const requestedPage = Number.parseInt(url.searchParams.get("p") || "1", 10);

  return {
    bvid: match[1],
    pageNumber:
      Number.isInteger(requestedPage) && requestedPage > 0
        ? requestedPage
        : 1
  };
}

async function fetchBilibiliTranscript(pageInfo, tabTitle = "") {
  let video = null;
  const diagnostics = {
    requestContext: "extension-service-worker",
    completedStages: [],
    playerEndpointAttempts: []
  };

  try {
    const requestJson = async (url, stage, label) => {
      let response;
      try {
        response = await fetch(url, {
          method: "GET",
          credentials: "include",
          cache: "no-store"
        });
      } catch (error) {
        throw {
          code: "NETWORK_ERROR",
          message: `${label}无法发起请求：${error.message || "Failed to fetch"}`,
          details: {
            stage,
            url: String(url),
            requestContext: diagnostics.requestContext,
            cause: error.name || "TypeError"
          }
        };
      }

      diagnostics.completedStages.push(`${stage}:response`);

      if (!response.ok) {
        throw {
          code: "HTTP_ERROR",
          message: `${label}请求失败（HTTP ${response.status}）。`,
          details: {
            stage,
            url: String(url),
            status: response.status,
            statusText: response.statusText
          }
        };
      }

      let payload;
      try {
        payload = await response.json();
      } catch (error) {
        throw {
          code: "INVALID_JSON",
          message: `${label}没有返回有效 JSON。`,
          details: {
            stage,
            url: String(url),
            cause: error.message || String(error)
          }
        };
      }

      diagnostics.completedStages.push(`${stage}:json`);

      if (payload?.code !== undefined && payload.code !== 0) {
        throw {
          code: "BILIBILI_API_ERROR",
          message: `${label}返回错误：${payload.message || payload.code}`,
          details: {
            stage,
            apiCode: payload.code,
            apiMessage: payload.message,
            url: String(url)
          }
        };
      }

      return payload;
    };

    const viewUrl = new URL(
      "https://api.bilibili.com/x/web-interface/view"
    );
    viewUrl.searchParams.set("bvid", pageInfo.bvid);

    const viewPayload = await requestJson(
      viewUrl,
      "video-metadata",
      "视频信息接口"
    );
    const videoData = viewPayload.data;
    const pages = Array.isArray(videoData?.pages) ? videoData.pages : [];
    const selectedPage =
      pages.find((page) => page.page === pageInfo.pageNumber) || pages[0];

    if (!selectedPage?.cid) {
      throw {
        code: "CID_NOT_FOUND",
        message: "没有找到当前分 P 对应的 CID。",
        details: {
          stage: "select-cid",
          requestedPage: pageInfo.pageNumber,
          pageCount: pages.length
        }
      };
    }

    diagnostics.completedStages.push("select-cid");

    video = {
      aid: videoData.aid,
      bvid: pageInfo.bvid,
      cid: selectedPage.cid,
      page: selectedPage.page,
      pageCount: pages.length,
      part: selectedPage.part || "",
      title: videoData.title || tabTitle,
      description: videoData.desc || "",
      publishedAt: videoData.pubdate || 0,
      duration: selectedPage.duration || videoData.duration || 0,
      cover: normalizeBilibiliMediaUrl(videoData.pic),
      publisher: videoData.owner?.name || "",
      publisherAvatar: normalizeBilibiliMediaUrl(videoData.owner?.face)
    };

    const playerEndpoints = [
      "https://api.bilibili.com/x/player/wbi/v2",
      "https://api.bilibili.com/x/player/v2"
    ];
    let playerPayload = null;
    let lastPlayerError = null;

    for (const endpoint of playerEndpoints) {
      const playerUrl = new URL(endpoint);
      playerUrl.searchParams.set("bvid", pageInfo.bvid);
      playerUrl.searchParams.set("cid", String(selectedPage.cid));

      try {
        playerPayload = await requestJson(
          playerUrl,
          "player-subtitles",
          "播放器字幕接口"
        );
        diagnostics.playerEndpointAttempts.push({
          endpoint,
          ok: true
        });
        break;
      } catch (error) {
        lastPlayerError = error;
        diagnostics.playerEndpointAttempts.push({
          endpoint,
          ok: false,
          code: error.code || "UNKNOWN_ERROR",
          message: error.message || String(error)
        });
      }
    }

    if (!playerPayload) {
      throw {
        ...(lastPlayerError || {
          code: "PLAYER_API_FAILED",
          message: "播放器字幕接口不可用。"
        }),
        details: {
          ...(lastPlayerError?.details || {}),
          attempts: diagnostics.playerEndpointAttempts
        }
      };
    }

    const playerData = playerPayload.data || {};
    const tracks = Array.isArray(playerData.subtitle?.subtitles)
      ? playerData.subtitle.subtitles
      : [];

    if (playerData.need_login_subtitle === true && !playerData.login_mid) {
      throw {
        code: "LOGIN_REQUIRED",
        message:
          "字幕接口没有识别到 Bilibili 登录态。请确认登录发生在当前 Edge 配置文件中，刷新视频页后重试。",
        details: {
          stage: "check-login",
          needLoginSubtitle: true,
          loginMid: playerData.login_mid || 0,
          requestContext: diagnostics.requestContext
        }
      };
    }

    diagnostics.completedStages.push("check-login");

    const track =
      tracks.find((item) => item.lan === "ai-zh") ||
      tracks.find(
        (item) =>
          String(item.lan_doc || "").includes("中文") &&
          String(item.lan_doc || "").toLowerCase().includes("ai")
      ) ||
      tracks.find((item) => String(item.lan || "").startsWith("zh")) ||
      null;

    if (!track?.subtitle_url) {
      const noSubtitleTracks = Array.isArray(playerData.subtitle?.subtitles) && !tracks.length;
      throw {
        code: "AI_SUBTITLE_NOT_FOUND",
        message: noSubtitleTracks
          ? "展开「AI 能力 → 阿里云百炼」即可生成字幕。"
          : "尚未检测到中文 AI 字幕。请在播放器中选择“字幕 → 中文 AI”，确认字幕已经显示，再点击重新检测。",
        details: {
          stage: "select-subtitle-track",
          ...(noSubtitleTracks ? { missingSubtitleVideo: video } : {}),
          loggedIn: Boolean(playerData.login_mid),
          needLoginSubtitle:
            playerData.need_login_subtitle === true,
          availableTracks: tracks.map((item) => ({
            lan: item.lan,
            lanDoc: item.lan_doc,
            hasUrl: Boolean(item.subtitle_url)
          }))
        }
      };
    }

    diagnostics.completedStages.push("select-subtitle-track");

    const subtitleUrl = track.subtitle_url.startsWith("//")
      ? `https:${track.subtitle_url}`
      : track.subtitle_url;
    const subtitlePayload = await requestJson(
      subtitleUrl,
      "subtitle-file",
      "字幕文件"
    );
    const body = Array.isArray(subtitlePayload.body)
      ? subtitlePayload.body
      : [];

    const segments = body
      .map((item, index) => ({
        id: index,
        from: Number(item.from),
        to: Number(item.to),
        text: String(item.content || "").trim()
      }))
      .filter(
        (item) =>
          Number.isFinite(item.from) &&
          Number.isFinite(item.to) &&
          item.to >= item.from &&
          item.text
      );

    if (!segments.length) {
      throw {
        code: "EMPTY_SUBTITLE",
        message: "字幕文件已下载，但其中没有可用文本。",
        details: {
          stage: "parse-subtitle-file",
          subtitleUrl
        }
      };
    }

    diagnostics.completedStages.push("parse-subtitle-file");

    return {
      ok: true,
      video,
      track: {
        id: track.id,
        lan: track.lan,
        label: track.lan_doc || track.lan || "中文字幕",
        subtitleUrl
      },
      segments,
      diagnostics: {
        ...diagnostics,
        loggedIn: Boolean(playerData.login_mid),
        loginMid: playerData.login_mid || 0,
        needLoginSubtitle:
          playerData.need_login_subtitle === true,
        availableTrackCount: tracks.length,
        extractedSegmentCount: segments.length
      }
    };
  } catch (error) {
    throw createError(
      error?.code || "TRANSCRIPT_REQUEST_FAILED",
      error?.message || String(error),
      {
        ...(error?.details || {}),
        ...(video?.page === pageInfo.pageNumber ? { videoForCache: video } : {}),
        completedStages: diagnostics.completedStages,
        playerEndpointAttempts:
          diagnostics.playerEndpointAttempts,
        requestContext: diagnostics.requestContext
      }
    );
  }
}

function normalizeBilibiliMediaUrl(value) {
  try {
    const raw = String(value || "").trim();
    if (!raw) return "";
    const url = new URL(raw.startsWith("//") ? `https:${raw}` : raw);
    const hostname = url.hostname.toLocaleLowerCase();
    const trustedBilibiliMedia = [
      "hdslb.com",
      "biliimg.com",
      "bilivideo.com"
    ].some((domain) => hostname === domain || hostname.endsWith(`.${domain}`));
    if (!trustedBilibiliMedia) return url.protocol === "https:" ? url.href : "";
    if (url.protocol === "http:") url.protocol = "https:";
    return url.protocol === "https:" ? url.href : "";
  } catch {
    return "";
  }
}

function createError(code, message, details = null) {
  const error = new Error(message);
  error.code = code;
  error.details = details;
  return error;
}

function toFailure(error) {
  return {
    ok: false,
    error: {
      code: error?.code || "UNKNOWN_ERROR",
      message: error?.message || String(error),
      details: error?.details || null
    }
  };
}
