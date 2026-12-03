import assert from "node:assert/strict";
import test from "node:test";
import vm from "node:vm";
import fs from "node:fs/promises";
const read = name => fs.readFile(new URL(`../extension/${name}`, import.meta.url), "utf8");
const [utilsSource, jobsSource, bridgeSource, backgroundSource, streamSource] = await Promise.all([
  read("workflow-utils.js"), read("ai-jobs.js"), read("publish-bridge.js"), read("background.js"), read("stream-utils.js")
]);
const utils = vm.createContext({}); vm.runInContext(utilsSource, utils);
test("estimated progress increases but never reports completion before the result", () => {
  const values = [0, 1000, 10000, 35000, 90000, 300000, 3600000].map(utils.WorkflowUtils.progress);
  assert.equal(values[0], 5); assert.equal(values.at(-1), 99);
  assert.ok(values.every((value, i) => value < 100 && (i === 0 || value >= values[i - 1])));
  assert.deepEqual([0, 10000, 30000, 90000].map(utils.WorkflowUtils.progress), [5, 50, 80, 95]);
});
test("API errors distinguish account corrections from retryable failures", () => {
  for (const [status, kind, retry] of [[401, "key", false], [402, "balance", false], [403, "permission", false], [429, "busy", true], [503, "busy", true]]) {
    const result = utils.WorkflowUtils.classifyError({ details: { status } });
    assert.equal(result.kind, kind); assert.equal(result.retry, retry);
  }
  assert.equal(utils.WorkflowUtils.classifyError({ code: "AI_PROXY_NETWORK_ERROR" }).kind, "network");
  assert.equal(utils.WorkflowUtils.classifyError({}, false).kind, "network");
  assert.match(utils.WorkflowUtils.classifyError({}, false).message, /再次计费/u);
});
function jobs() {
  const values = {};
  const context = vm.createContext({ chrome: { storage: { session: {
    get: async key => key === null ? { ...values } : { [key]: values[key] },
    set: async data => Object.assign(values, data),
    remove: async keys => { for (const key of [].concat(keys)) delete values[key]; }
  } } } });
  vm.runInContext(jobsSource, context);
  return { context, values };
}
test("retry joins an in-flight task and restores its completed result without another AI call", async () => {
  const { context, values } = jobs();
  let finish; let calls = 0;
  const generate = () => { calls++; return new Promise(resolve => { finish = resolve; }); };
  const message = { requestId: "same", type: "GENERATE_OVERVIEW", payload: { video: "v1" } };
  const first = context.runRecoverableAiJob(message, generate);
  await new Promise(resolve => setImmediate(resolve));
  const retry = context.runRecoverableAiJob(message, generate);
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(calls, 1);
  finish({ ok: true, overview: { title: "完成" } });
  assert.equal((await first).overview.title, "完成");
  assert.equal((await retry).overview.title, "完成");
  assert.ok(values["aiJob:same"]);
  await context.runRecoverableAiJob(message, generate);
  assert.equal(calls, 1);
});
test("failed tasks can retry; clearing cache prevents pending results from repopulating it", async () => {
  const { context, values } = jobs();
  const message = { requestId: "a", type: "GENERATE_OVERVIEW" };
  await assert.rejects(context.runRecoverableAiJob(message, () => { throw Error("offline"); }));
  assert.equal(Object.keys(values).length, 0);
  let finish;
  const retry = context.runRecoverableAiJob(message, () => new Promise(resolve => { finish = resolve; }));
  await new Promise(resolve => setImmediate(resolve));
  await context.clearAiJobCache();
  finish({ ok: true }); await retry;
  assert.equal(Object.keys(values).length, 0);
});
test("storage quota failure preserves a successful result and retry does not regenerate it", async () => {
  const { context } = jobs();
  context.chrome.storage.session.set = async () => { throw Error("QUOTA_BYTES"); };
  let calls = 0;
  const generate = async () => { calls++; return { ok: true, text: "ready" }; };
  const request = { requestId: "quota", type: "GENERATE_OVERVIEW" };
  assert.equal((await context.runRecoverableAiJob(request, generate)).text, "ready");
  assert.equal((await context.runRecoverableAiJob(request, generate)).text, "ready");
  assert.equal(calls, 1);
});
test("recovery retains only the latest twelve completed jobs", async () => {
  const { context, values } = jobs();
  for (let i = 0; i < 15; i++) {
    await context.runRecoverableAiJob({ requestId: String(i) }, async () => ({ ok: true }));
  }
  assert.equal(Object.keys(values).length, 12);
  assert.equal(vm.runInContext("completedAiJobs.size", context), 12);
});
test("every generation UI action uses recoverable requests, not screenshot or key operations", async () => {
  const source = await read("sidepanel.js");
  for (const type of ["GENERATE_OVERVIEW", "GENERATE_CLIP_CANDIDATES", "GENERATE_REMIX", "GENERATE_FOLLOWUP", "ASK_PODCAST", "CORRECT_OVERVIEW", "EXPLAIN_SEGMENT", "IDENTIFY_REMIX_GUESTS"]) {
    assert.match(source, new RegExp(`sendRecoverableAiRequest\\(\\{\\s*type: "${type}"`));
  }
  assert.doesNotMatch(source, /sendRecoverableAiRequest\(\{\s*type: "(?:TEST_DEEPSEEK_KEY|PREPARE_COLLAGE_FRAME)"/u);
});
test("client retry reuses the task id but changed input starts a new task", async () => {
  const source = await read("creation-workflow.js");
  const requests = []; let id = 0;
  const context = vm.createContext({
    currentVideo: { bvid: "v1", cid: 1 }, crypto: { randomUUID: () => String(++id) },
    chrome: { runtime: { sendMessage: async message => { requests.push(message); return { ok: true }; } } }
  });
  vm.runInContext(source.slice(source.indexOf("const aiRequestMemory"), source.indexOf("async function clearAiRecoveryCache")), context);
  const message = { type: "ASK_PODCAST", payload: { question: "问题一" } };
  await context.sendRecoverableAiRequest(message);
  vm.runInContext('aiRetryModules.add("question")', context);
  await context.sendRecoverableAiRequest(message);
  assert.equal(requests[0].requestId, requests[1].requestId);
  vm.runInContext('aiRetryModules.add("question")', context);
  await context.sendRecoverableAiRequest({ ...message, payload: { question: "问题二" } });
  assert.notEqual(requests[1].requestId, requests[2].requestId);
  await context.sendRecoverableAiRequest({ type: "EXPLAIN_SEGMENT", force: false, payload: { text: "同一段字幕" } });
  vm.runInContext('aiRetryModules.add("insight")', context);
  await context.sendRecoverableAiRequest({ type: "EXPLAIN_SEGMENT", force: true, payload: { text: "同一段字幕" } });
  assert.equal(requests[3].requestId, requests[4].requestId);
});
test("publisher injection failure falls back to manual upload and releases temporary files", async () => {
  const source = await read("publish-background.js");
  const removed = []; let opened = 0;
  const stored = {};
  const context = vm.createContext({ URL, Date,
    PublishStore: { get: async () => ({ id: "asset" }), remove: async id => { removed.push(id); } },
    chrome: {
      runtime: { getURL: path => `chrome-extension://test/${path}`, sendMessage: async () => {} },
      tabs: { onUpdated: { addListener() {} }, onRemoved: { addListener() {} }, create: async () => { opened++; return { id: 42 }; }, get: async () => ({ status: "complete", url: "https://creator.douyin.com/creator-micro/content/upload" }) },
      alarms: { onAlarm: { addListener() {} }, create: async () => {}, clear: async () => {} },
      storage: { session: { get: async key => key === null ? { ...stored } : { [key]: stored[key] }, set: async value => Object.assign(stored, value), remove: async key => { removed.push(key); delete stored[key]; } } },
      permissions: { contains: async () => true },
      scripting: { executeScript: async () => { throw Error("Page changed"); } }
    }
  });
  vm.runInContext(source, context);
  const result = await context.handlePublishMessage({ type: "PUBLISH_OPEN", platform: "douyin", assetId: "asset" }, { url: "chrome-extension://test/sidepanel.html" });
  assert.equal(result.state, "failed"); assert.equal(opened, 1);
  assert.match(result.message, /Page changed/);
  assert.deepEqual(removed, ["publishJob:42", "asset"]);
});
test("subtitle and watermark drawing stay in the image and use the selected style", () => {
  const calls = [];
  const ctx = { save() {}, restore() {}, beginPath() {}, rect(...args) { calls.push(["clip", ...args]); }, clip() {},
    measureText(text) { return { width: text.length * 15 }; }, fillRect() {}, strokeText() {},
    fillText(text, x, y) { calls.push(["text", text, x, y, this.fillStyle]); } };
  utils.WorkflowUtils.drawSubtitle(ctx, { x: 0, y: 100, width: 1080, height: 80 }, { enabled: true, text: "一段逐张编辑的字幕文字", style: "yellow", size: 36, x: .5, y: .95 });
  assert.deepEqual(calls[0], ["clip", 0, 100, 1080, 80]);
  assert.ok(calls.filter(c => c[0] === "text").every(c => c[3] >= 100 && c[3] < 180 && c[4] === "#ffe46b"));
  const before = calls.length;
  utils.WorkflowUtils.drawWatermark(ctx, 1080, 1440, { enabled: false, text: "VideoMind" });
  assert.equal(calls.length, before);
  utils.WorkflowUtils.drawWatermark(ctx, 1080, 1440, { enabled: true, text: "VideoMind", position: "top-left", opacity: .3 });
  assert.equal(calls.at(-1)[1], "VideoMind"); assert.equal(ctx.globalAlpha, .3);
});
async function bridge({ login = false, mime = "image/png", accept = "image/*", protocolVersion = 2, commitError = "", platformFailure = "" } = {}) {
  const requests = []; const events = []; const clicks = [];
  const fileInput = { accept, dispatchEvent(event) { events.push(event.type); } };
  const file = Buffer.from("test asset");
  const context = vm.createContext({
    location: { hostname: "creator.xiaohongshu.com", href: login ? "https://creator.xiaohongshu.com/login" : "https://creator.xiaohongshu.com/publish/publish" },
    chrome: { runtime: { async sendMessage(message) {
      requests.push(message.type);
      if (message.type === "PUBLISH_META") return { ok: true, protocolVersion, name: mime === "image/png" ? "test.png" : mime.startsWith("video/mp4") ? "test.mp4" : "test.webm", mime, kind: mime === "image/png" ? "collage" : "video", size: file.length };
      if (message.type === "PUBLISH_COMMIT" && commitError) return { ok: false, error: { message: commitError } };
      return { ok: true, data: file.toString("base64"), length: file.length };
    } } },
    document: { querySelectorAll(selector) {
      if (selector === '[role="alert"],div,span,p' && platformFailure) return [{ textContent: platformFailure, getClientRects: () => [1] }];
      if (selector === 'input[type="file"]') return [fileInput];
      if (selector === 'button,[role="tab"],a,span,div') return [{ getClientRects: () => [1], children: [], textContent: "上传图文", click() { clicks.push("media-tab"); } }, { getClientRects: () => [1], children: [], textContent: "发布", click() { clicks.push("final-publish"); } }];
      return [];
    } },
    getComputedStyle: () => ({ visibility: "visible" }),
    window: {}, setInterval: () => 1, clearInterval() {},
    setTimeout: callback => callback(), atob: value => Buffer.from(value, "base64").toString("binary"), Uint8Array,
    File: class { constructor(parts, name, options) { this.name = name; this.type = options.type; this.parts = parts; } },
    DataTransfer: class { constructor() { this.files = []; this.items = { add: file => this.files.push(file) }; } },
    Event: class { constructor(type) { this.type = type; } }
  });
  const result = await vm.runInContext(bridgeSource, context);
  return { result, requests, events, clicks, fileInput };
}
test("publishing stops at login without sending media", async () => {
  const output = await bridge({ login: true });
  assert.equal(output.result.state, "login"); assert.deepEqual(output.requests, ["PUBLISH_META"]);
});
test("old publishing workers are rejected before transferring media", async () => {
  const output = await bridge({ protocolVersion: null });
  assert.equal(output.result.state, "failed");
  assert.match(output.result.message, /版本未同步.*重新加载/);
  assert.deepEqual(output.requests, ["PUBLISH_META"]);
  assert.deepEqual(output.events, []);
});
test("unknown upload operation explains reload without requesting a download", async () => {
  const output = await bridge({ commitError: "未知的上传操作。" });
  assert.equal(output.result.state, "failed");
  assert.match(output.result.message, /重新加载 VideoMind/);
  assert.doesNotMatch(output.result.message, /下载/);
  assert.deepEqual(output.events, []);
});
test("publishing attaches the generated image but never clicks final publish", async () => {
  const output = await bridge();
  assert.equal(output.result.state, "handed-off");
  assert.equal(output.fileInput.files[0].name, "test.png");
  assert.deepEqual(output.events, ["input", "change"]);
  assert.ok(!output.clicks.includes("final-publish"));
});
test("unsupported recording formats fall back before transferring the video", async () => {
  const output = await bridge({ mime: "video/webm", accept: ".mp4,.mov" });
  assert.equal(output.result.state, "manual"); assert.deepEqual(output.requests, ["PUBLISH_META"]);
});
test("MP4 uploads use a native-file MIME without codec parameters and preserve bytes", async () => {
  const output = await bridge({ mime: "video/mp4;codecs=avc1.42e01e,mp4a.40.2", accept: ".mp4,.mov" });
  assert.equal(output.result.state, "handed-off");
  const file = output.fileInput.files[0];
  assert.equal(file.type, "video/mp4");
  assert.equal(file.name, "test.mp4");
  assert.equal(Buffer.concat(file.parts.map(part => Buffer.from(part))).toString(), "test asset");
});
test("platform network failures are reported instead of a successful handoff", async () => {
  const output = await bridge({ platformFailure: "上传失败 网络异常，请稍后重试" });
  assert.equal(output.result.state, "failed");
  assert.match(output.result.message, /平台报告上传失败.*网络异常/);
  assert.doesNotMatch(output.result.message, /素材已交给/);
});
test("a truncated SSE stream is a network failure, not a complete generated result", async () => {
  const start = backgroundSource.indexOf("function readAiSseText(");
  const end = backgroundSource.indexOf("\nfunction ", start + 10);
  const context = vm.createContext({ createError: (code, message) => Object.assign(new Error(message), { code }) });
  vm.runInContext(streamSource, context);
  vm.runInContext(backgroundSource.slice(start, end), context);
  const text = 'data: {"choices":[{"delta":{"content":"partial"}}]}\n\n';
  assert.throws(() => context.readAiSseText(text), error => error.code === "AI_PROXY_NETWORK_ERROR");
  assert.equal(context.readAiSseText(text + 'data: [DONE]\n\n').choices[0].message.content, "partial");
});
