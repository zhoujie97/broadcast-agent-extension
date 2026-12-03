import assert from "node:assert/strict";
import test from "node:test";
import vm from "node:vm";
import fs from "node:fs/promises";
const read = name => fs.readFile(new URL(`../extension/${name}`, import.meta.url), "utf8");
const [workflow, utilsSource, panel, bridge] = await Promise.all([read("creation-workflow.js"), read("workflow-utils.js"), read("sidepanel.js"), read("publish-bridge.js")]);
const utilsContext = vm.createContext({}); vm.runInContext(utilsSource, utilsContext);
const utils = utilsContext.WorkflowUtils;

test("fee estimates use RMB ranges and scale with video duration and article length", async () => {
  const context = vm.createContext({});
  vm.runInContext(await read("ai-costs.js"), context);
  const costs = context.VideoMindCosts;
  assert.equal(costs.formatBailianEstimate(1800), "本视频约 ¥0.396，按音频时长计费");
  assert.equal(costs.formatBailianEstimate(1800, true), "当前分集约 ¥0.396，按音频时长计费");
  assert.match(costs.formatBailianEstimate(undefined), /¥0\.013 \/ 分钟/);
  for (const feature of ["overview", "clips", "correction", "guests", "question", "followup", "insight", "collage"]) {
    assert.match(costs.formatEstimate(feature), /约 ¥\d+\.\d+–¥\d+\.\d+ \/ 次/);
  }
  const upper = (feature) => Number(costs.formatEstimate(feature).match(/–¥([\d.]+)/)[1]);
  assert.ok(upper("remixShort") < upper("remixMedium") && upper("remixMedium") < upper("remixLong"));
});

test("publication copy uses the selected clip, cleans tags and supports old clips", () => {
  const copy = utils.publicationCopy({ title: "慢下来", copyRecommendation: "休息也是生活的一部分。", tags: ["#生活感悟", "生活感悟", "#深度对话"] });
  assert.equal(copy.caption, "休息也是生活的一部分。");
  assert.equal(copy.tags.join(","), "生活感悟,深度对话");
  assert.equal(utils.publicationText(copy), "休息也是生活的一部分。\n\n#生活感悟 #深度对话");
  assert.equal(utils.publicationCopy({ quote: "一段原话" }).caption, "这段对话值得回看：“一段原话”");
  assert.ok(utils.publicationCopy({}).tags.length > 0);
  assert.equal(utils.normalizeTags("#甲 #乙，#甲 #丙 #丁 #戊 #己").length, 5);
});

test("batch subtitle overlay preserves each image's own text and edits", () => {
  const images = [
    { item: { text: "原句一" }, image: { subtitle: { text: "已编辑一", enabled: false, style: "serif", x: .5 } } },
    { item: { text: "原句二" }, image: {} },
    { item: { text: "原句三" }, image: { subtitle: { text: "", x: .3 } } }
  ];
  const context = vm.createContext({ collageDraft: {}, selectedCollageImage: () => images[0], allCollageImages: () => images,
    syncSubtitleOverlayControls() {}, renderCollageCanvas() {} });
  vm.runInContext(workflow.slice(workflow.indexOf("function toggleAllSubtitleOverlays("), workflow.indexOf('for (const kind of ["collage", "video"])')), context);
  context.toggleAllSubtitleOverlays();
  assert.ok(images.every(row => row.image.subtitle.enabled));
  assert.deepEqual(images.map(row => row.image.subtitle.text), ["已编辑一", "原句二", ""]);
  assert.equal(images[2].image.subtitle.x, .3);
  assert.equal(context.collageDraft.overlayDefault, true);
  context.toggleAllSubtitleOverlays();
  assert.ok(images.every(row => !row.image.subtitle.enabled));
  context.toggleAllSubtitleOverlays();
  assert.ok(images.every(row => row.image.subtitle.enabled));
});

test("upload failure keeps the editing draft without downloading a file", async () => {
  for (const state of ["manual", "failed"]) {
    const status = { dataset: {}, replaceChildren() {} };
    const button = { dataset: { publishKind: "video", publishPlatform: "douyin" } };
    const draft = { blob: { size: 12, type: "video/webm" } };
    const removed = [];
    const context = vm.createContext({ videoClipDraft: draft, collageDraft: null, ensureVideoWatermarkReady: () => true,
      readPublishCopy: () => ({ caption: "文案" }), videoClipFileExtension: () => "webm",
      WorkflowUtils: utils, crypto: { randomUUID: () => "test-asset" },
      document: { querySelector: () => status, querySelectorAll: () => [button], createTextNode: text => text,
        createElement() { throw new Error("An upload failure must not create a download link"); } },
      chrome: { permissions: { request: async () => true }, runtime: { sendMessage: async () => ({ ok: true, state, message: "上传失败" }) } },
      PublishStore: { cleanup: async () => {}, put: async () => {}, remove: async id => removed.push(id) }
    });
    vm.runInContext(workflow.slice(workflow.indexOf("async function publishCreation("), workflow.indexOf("\nPublishStore.cleanup().catch")), context);
    await context.publishCreation(button);
    assert.equal(status.textContent, "上传失败");
    assert.equal(context.videoClipDraft, draft);
    assert.equal(button.disabled, false);
    assert.deepEqual(removed, ["test-asset"]);
  }
});

test("tiled watermark rotates and repeats; badge watermark draws a background", () => {
  const calls = [];
  const ctx = { save() {}, restore() {}, translate(...args) { calls.push(["translate", ...args]); }, rotate(angle) { calls.push(["rotate", angle]); },
    measureText: text => ({ width: text.length * 20 }), fillRect(...args) { calls.push(["box", ...args]); },
    strokeText() {}, fillText(text, x, y) { calls.push(["text", text, x, y]); } };
  utils.drawWatermark(ctx, 1080, 1440, { enabled: true, text: "VideoMind", style: "diagonal", opacity: .2 });
  assert.ok(calls.some(call => call[0] === "rotate" && call[1] < 0));
  assert.ok(calls.filter(call => call[0] === "text").length > 10);
  assert.match(ctx.font, /italic/u);
  calls.length = 0;
  utils.drawWatermark(ctx, 1080, 1440, { enabled: true, text: "VideoMind", style: "badge" });
  assert.equal(calls[0][0], "box"); assert.equal(calls.filter(call => call[0] === "text").length, 1);
});

test("tiled watermarks reuse their raster layer across video frames", () => {
  let canvases = 0; let rasterDraws = 0; let composites = 0;
  const raster = { save() {}, restore() {}, translate() {}, rotate() {}, measureText: () => ({ width: 180 }), strokeText() {}, fillText() { rasterDraws++; } };
  const context = vm.createContext({ document: { createElement() { canvases++; return { getContext: () => raster }; } } });
  vm.runInContext(utilsSource, context);
  const target = { drawImage() { composites++; } };
  const mark = { enabled: true, text: "VideoMind", style: "diagonal" };
  context.WorkflowUtils.drawWatermark(target, 1080, 720, mark);
  const first = rasterDraws;
  context.WorkflowUtils.drawWatermark(target, 1080, 720, mark);
  assert.equal(canvases, 1); assert.equal(rasterDraws, first); assert.equal(composites, 2);
  context.WorkflowUtils.drawWatermark(target, 1080, 720, { ...mark, opacity: .3 });
  assert.equal(canvases, 2);
});

test("followup rendering separates media and articles without mixing guest headings", () => {
  const node = tag => ({ tag, children: [], dataset: {}, append(...children) { this.children.push(...children); }, replaceChildren() { this.children = []; }, get childElementCount() { return this.children.length; } });
  const elements = Object.fromEntries(["followupIntro", "followupTopics", "followupItems", "followupError", "followupOutput"].map(key => [key, node("div")]));
  const context = vm.createContext({ elements, selectedFollowupSection: "articles", document: { createElement: node }, renderFollowupPeople() {},
    normalizeFollowupType: result => result.type, followupTypeRank: type => type === "article" ? 2 : 1,
    followupTypeLabel: type => type, safeExternalUrl: url => url, isCurrentVideoFollowup: () => false });
  vm.runInContext(panel.slice(panel.indexOf("function renderFollowup("), panel.indexOf("function isCurrentVideoFollowup(")), context);
  context.renderFollowup({ items: [
    { guestName: "嘉宾甲", type: "podcast", title: "播客甲", url: "https://example.com/a" },
    { guestName: "嘉宾甲", type: "article", title: "文章甲", url: "https://example.com/b" },
    { guestName: "嘉宾乙", type: "video", title: "视频乙", url: "https://example.com/c" }
  ] });
  const [media, articles] = elements.followupItems.children;
  assert.equal(media.hidden, true); assert.equal(articles.hidden, false);
  assert.equal(media.children.filter(child => child.tag === "article").length, 2);
  assert.equal(articles.children.filter(child => child.tag === "article").length, 1);
  assert.equal(articles.children[0].textContent, "关于 嘉宾甲");
});

function editorContext({ existing = "", contenteditable = false, maxLength = -1, fieldsPresent = true } = {}) {
  class Input {
    constructor(placeholder) { this.placeholder = placeholder; this._value = ""; this.tagName = "INPUT"; this.maxLength = maxLength; this.isConnected = true; this.events = []; }
    get value() { return this._value; } set value(value) { this._value = value; }
    getAttribute(name) { return name === "placeholder" ? this.placeholder : null; }
    getClientRects() { return [1]; } focus() {} matches() { return false; }
    dispatchEvent(event) { this.events.push(event.type); }
  }
  const title = new Input("填写标题"); const body = new Input("填写作品描述"); body.value = existing;
  if (contenteditable) { body.isContentEditable = true; body.textContent = existing; }
  const context = vm.createContext({
    document: { querySelectorAll: () => fieldsPresent ? [title, body] : [], createRange: () => ({ selectNodeContents() {} }), execCommand: () => false },
    window: { getSelection: () => ({ removeAllRanges() {}, addRange() {} }) },
    getComputedStyle: () => ({ visibility: "visible" }), location: { hostname: "creator.xiaohongshu.com" },
    HTMLInputElement: Input, HTMLTextAreaElement: Input, Event: class { constructor(type) { this.type = type; } }, setTimeout: callback => callback()
  });
  vm.runInContext(bridge.slice(0, bridge.indexOf("(async () =>")), context);
  return { context, title, body };
}
test("publish editor fills title, caption and hashtags into native and rich-text fields", async () => {
  for (const contenteditable of [false, true]) {
    const { context, title, body } = editorContext({ contenteditable });
    const text = "生活需要一点留白。\n\n#深度对话 #生活感悟";
    const result = await context.fillPublicationCopy({ title: "给生活留白", text }, { attempts: 1, delay: 0 });
    assert.equal(result.filled, true); assert.equal(title.value, "给生活留白");
    assert.equal(contenteditable ? body.textContent : body.value, text);
    assert.deepEqual(body.events, ["input", "change"]);
  }
});
test("publish editor preserves existing copy and reports missing or over-limit fields", async () => {
  for (const [options, reason] of [[{ existing: "用户已有文案" }, "existing"], [{ maxLength: 2 }, "too-long"], [{ fieldsPresent: false }, "not-found"]]) {
    const { context, body } = editorContext(options);
    const result = await context.fillPublicationCopy({ title: "标题", text: "准备好的文案 #标签" }, { attempts: 1, delay: 0 });
    assert.equal(result.filled, false); assert.equal(result.reason, reason);
    assert.equal(body.events.length, 0);
  }
});

test("transcript follows playback only when enabled and not reading a selection or dialog", () => {
  const state = { checked: true, panelHidden: false, modal: false, selected: false };
  let scrolls = 0;
  const context = vm.createContext({ elements: { searchInput: { value: "" } },
    window: { getSelection: () => ({ isCollapsed: !state.selected }) },
    document: { querySelector: selector => selector === "#transcript-panel" ? { hidden: state.panelHidden } : selector === "#follow-playback" ? state : state.modal } });
  vm.runInContext(workflow.slice(workflow.indexOf("function scrollToActiveTranscript("), workflow.indexOf('document.querySelector("#save-insight-note")')), context);
  const node = { scrollIntoView() { scrolls++; } };
  context.scrollToActiveTranscript(node); assert.equal(scrolls, 1);
  state.checked = false; context.scrollToActiveTranscript(node); assert.equal(scrolls, 1);
  context.scrollToActiveTranscript(node, true); assert.equal(scrolls, 2);
  state.checked = true; state.selected = true; context.scrollToActiveTranscript(node); assert.equal(scrolls, 2);
  state.selected = false; state.modal = true; context.scrollToActiveTranscript(node); assert.equal(scrolls, 2);
  state.modal = false; state.panelHidden = true; context.scrollToActiveTranscript(node, true); assert.equal(scrolls, 2);
});

test("context understanding can be saved once with its original text and timestamp", async () => {
  const button = { disabled: false }; const status = {}; const saved = {};
  const context = vm.createContext({ completedInsight: { videoKey: "notes:v1", time: 42, selectedText: "原文", explanation: "上下文解释" },
    notes: [], videoStorageKey: () => "notes:v1", crypto: { randomUUID: () => "note-id" }, renderNotes() {},
    document: { querySelector: selector => selector === "#save-insight-note" ? button : status },
    chrome: { storage: { local: { set: async value => Object.assign(saved, value) } } } });
  vm.runInContext(workflow.slice(workflow.indexOf("async function saveInsightToNotes("), workflow.indexOf('document.querySelectorAll("[data-map-section]")')), context);
  await context.saveInsightToNotes(); await context.saveInsightToNotes();
  assert.equal(saved["notes:v1"].length, 1);
  assert.equal(saved["notes:v1"][0].time, 42);
  assert.equal(saved["notes:v1"][0].question, "原文");
  assert.equal(saved["notes:v1"][0].answer, "上下文解释");
  button.disabled = false;
  context.completedInsight = { videoKey: "notes:old", explanation: "过期解释" };
  await context.saveInsightToNotes();
  assert.match(status.textContent, /视频已切换/u); assert.equal(saved["notes:old"], undefined);
});

test("select all subtitle strips toggles off and never includes the cover when strips exist", () => {
  const images = ["cover", "a", "b"].map(id => ({ image: { id }, item: { segmentId: id } }));
  const context = vm.createContext({ collageDraft: { adjustmentIds: new Set(["cover"]) }, allCollageImages: () => images,
    renderCollageCaptureList() {}, syncCollageAdjustmentControls() {}, renderCollageCanvas() {} });
  vm.runInContext(panel.slice(panel.indexOf("function selectAllCollageStrips("), panel.indexOf("function syncCollageAdjustmentControls(")), context);
  context.selectAllCollageStrips(); assert.deepEqual([...context.collageDraft.adjustmentIds], ["a", "b"]);
  context.selectAllCollageStrips(); assert.equal(context.collageDraft.adjustmentIds.size, 0);
  context.selectAllCollageStrips(); assert.deepEqual([...context.collageDraft.adjustmentIds], ["a", "b"]);
});

test("subtitle and watermark controls open exclusively and can both collapse", () => {
  const ids = ["subtitle-overlay-controls", "collage-watermark-controls"];
  const nodes = Object.fromEntries(ids.map(id => [id, { id, hidden: true }]));
  const buttons = Object.fromEntries(ids.map(id => [id, { dataset: { toggleControls: id }, setAttribute(name, value) { this[name] = value; } }]));
  const context = vm.createContext({ document: { getElementById: id => nodes[id], querySelector: selector => buttons[ids.find(id => selector.includes(id))] } });
  vm.runInContext(workflow.slice(workflow.indexOf("function toggleCreationControls("), workflow.indexOf('document.querySelector("#follow-playback")')), context);
  context.toggleCreationControls(buttons[ids[0]]); assert.equal(nodes[ids[0]].hidden, false);
  context.toggleCreationControls(buttons[ids[1]]); assert.equal(nodes[ids[0]].hidden, true); assert.equal(nodes[ids[1]].hidden, false);
  context.toggleCreationControls(buttons[ids[1]]); assert.ok(ids.every(id => nodes[id].hidden));
});

test("watermark drawing honors the selected font size", () => {
  const ctx = { save() {}, restore() {}, strokeText() {}, fillText() {} };
  utils.drawWatermark(ctx, 1080, 1440, { enabled: true, text: "VideoMind", size: 72 });
  assert.match(ctx.font, /72px/u);
});
