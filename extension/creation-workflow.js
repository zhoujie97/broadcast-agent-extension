const navigationMemory = { read: "transcript-panel", create: "clips-panel" };
let selectedFollowupSection = "media";
function syncNavigationHierarchy(panelId) {
  const group = ["transcript-panel", "overview-panel"].includes(panelId) ? "read"
    : ["clips-panel", "remix-panel"].includes(panelId) ? "create" : panelId === "followup-panel" ? "explore" : null;
  document.body.classList.toggle("creation-workspace-active", group === "create");
  if (group) navigationMemory[group] = panelId;
  document.querySelectorAll("[data-group]").forEach(button => {
    button.classList.toggle("active", button.dataset.group === group);
    button.setAttribute("aria-pressed", String(button.dataset.group === group));
  });
  document.querySelectorAll("[data-navigation]").forEach(row => { row.hidden = row.dataset.navigation !== group; });
}
document.querySelectorAll("[data-group]").forEach(button => button.addEventListener("click", () => activateWorkspace(navigationMemory[button.dataset.group])));
document.querySelectorAll("[data-followup-section]").forEach(button => button.addEventListener("click", () => {
  selectedFollowupSection = button.dataset.followupSection;
  document.querySelectorAll("[data-followup-section]").forEach(tab => {
    tab.classList.toggle("active", tab === button);
    tab.setAttribute("aria-pressed", String(tab === button));
  });
  document.querySelectorAll("[data-followup-content]").forEach(section => { section.hidden = section.dataset.followupContent !== selectedFollowupSection; });
}));
document.querySelectorAll("[data-toggle-controls]").forEach(button => button.addEventListener("click", () => toggleCreationControls(button)));

let captureDanmakuPending = false;
async function confirmCaptureDanmaku(kind) {
  if (captureDanmakuPending) return false;
  captureDanmakuPending = true;
  try {
    const tabId = currentPageTabId;
    const state = await chrome.runtime.sendMessage({ type: "GET_DANMAKU_STATE", tabId });
    if (state?.ok && state.state === "off") return true;
    const dialog = document.querySelector("#capture-danmaku-dialog");
    const message = dialog.querySelector("p");
    message.textContent = state?.state === "on" ? "弹幕尚未关闭，可能出现在画面中。" : "暂时无法确认弹幕是否关闭，请检查播放器。";
    const proceed = dialog.querySelector('[data-danmaku="continue"]');
    const close = dialog.querySelector('[data-danmaku="close"]');
    proceed.textContent = kind === "video" ? "继续录制" : "继续截图";
    close.textContent = kind === "video" ? "关闭弹幕并录制" : "关闭弹幕并截图";
    close.disabled = false;
    return await new Promise(resolve => {
      let settled = false;
      const finish = value => {
        if (settled) return;
        settled = true;
        dialog.removeEventListener("click", click);
        dialog.removeEventListener("cancel", cancel);
        dialog.close(); resolve(value);
      };
      const cancel = event => { event.preventDefault(); finish(false); };
      const click = async event => {
        const action = event.target.closest("[data-danmaku]")?.dataset.danmaku;
        if (action === "continue") finish(true);
        else if (action === "cancel") finish(false);
        else if (action === "close" && !close.disabled) {
          close.disabled = true;
          try {
            const result = await chrome.runtime.sendMessage({ type: "CLOSE_DANMAKU", tabId });
            if (settled || !dialog.open) return;
            if (result?.ok && result.state === "off") finish(true);
            else message.textContent = result?.error?.message || "关闭失败，请手动关闭弹幕或选择继续。";
          } catch (error) { if (!settled && dialog.open) message.textContent = error.message; }
          finally { if (!settled) close.disabled = false; }
        }
      };
      dialog.addEventListener("click", click);
      dialog.addEventListener("cancel", cancel);
      dialog.showModal();
    });
  } catch (error) {
    if (kind === "video") setVideoClipStatus(`无法检查弹幕：${error.message}`, true);
    else setCollageStatus(`无法检查弹幕：${error.message}`, true);
    return false;
  } finally { captureDanmakuPending = false; }
}
function toggleCreationControls(button) {
  const target = document.getElementById(button.dataset.toggleControls);
  const open = target.hidden;
  if (["subtitle-overlay-controls", "collage-watermark-controls"].includes(target.id)) {
    for (const id of ["subtitle-overlay-controls", "collage-watermark-controls"]) {
      document.getElementById(id).hidden = true;
      document.querySelector(`[data-toggle-controls="${id}"]`).setAttribute("aria-expanded", "false");
    }
  }
  target.hidden = !open;
  button.setAttribute("aria-expanded", String(open));
}
document.querySelector("#follow-playback").addEventListener("change", event => {
  if (event.target.checked) highlightCurrentSegment(currentPlaybackSeconds, true);
});
function scrollToActiveTranscript(node, force = false) {
  if (!node || node.hidden || document.querySelector("#transcript-panel").hidden) return;
  if (!force && !document.querySelector("#follow-playback").checked) return;
  if (elements.searchInput.value.trim() || document.querySelector("dialog[open]")) return;
  const selection = window.getSelection();
  if (selection && !selection.isCollapsed) return;
  node.scrollIntoView({ block: "center", behavior: "smooth" });
}
document.querySelector("#save-insight-note").addEventListener("click", saveInsightToNotes);
async function saveInsightToNotes() {
  const insight = completedInsight;
  const button = document.querySelector("#save-insight-note");
  const status = document.querySelector("#save-insight-status");
  if (!insight?.explanation || insight.saved || button.disabled) return;
  if (insight.videoKey !== videoStorageKey("timelineNotes")) {
    status.textContent = "视频已切换，请重新选择原文。";
    return;
  }
  button.disabled = true;
  const note = { id: crypto.randomUUID(), type: "qa", subtype: "insight", time: insight.time,
    question: insight.selectedText, answer: insight.explanation, createdAt: Date.now() };
  try {
    const updated = [...notes, note];
    await chrome.storage.local.set({ [insight.videoKey]: updated });
    insight.saved = true;
    if (insight.videoKey === videoStorageKey("timelineNotes")) { notes = updated; renderNotes(); }
    if (completedInsight === insight) status.textContent = "已添加到灵感笔记，保留原文、解释和对应时间。";
  } catch {
    if (completedInsight === insight) { status.textContent = "保存失败，请重试。"; button.disabled = false; }
  }
}
document.querySelectorAll("[data-map-section]").forEach(button => button.addEventListener("click", () => {
  document.querySelectorAll("[data-map-section]").forEach(tab => {
    tab.classList.toggle("active", tab === button);
    tab.setAttribute("aria-pressed", String(tab === button));
  });
  document.querySelectorAll("[data-map-content]").forEach(section => { section.hidden = section.dataset.mapContent !== button.dataset.mapSection; });
}));

function showTranscriptSelectionMenu(range) {
  const menu = document.querySelector("#transcript-selection-menu");
  const rect = range.getBoundingClientRect();
  document.querySelector("#selection-action-status").textContent = "";
  menu.hidden = false;
  menu.style.left = `${Math.max(8, Math.min(innerWidth - menu.offsetWidth - 8, rect.left))}px`;
  menu.style.top = `${Math.max(8, Math.min(innerHeight - menu.offsetHeight - 8, rect.bottom + 8))}px`;
}
document.querySelector("#copy-selected-text").addEventListener("click", async () => {
  if (!activeInsightSelection) return;
  try {
    await writeClipboardText(activeInsightSelection.selectedText);
    document.querySelector("#selection-action-status").textContent = "已复制";
  } catch { document.querySelector("#selection-action-status").textContent = "复制失败，请使用系统复制"; }
});
document.querySelector("#understand-selected-text").addEventListener("click", understandSelectedText);
document.addEventListener("pointerdown", event => {
  if (!event.target.closest("#transcript-selection-menu")) document.querySelector("#transcript-selection-menu").hidden = true;
});
window.addEventListener("scroll", () => { document.querySelector("#transcript-selection-menu").hidden = true; }, { passive: true });

function syncSubtitleOverlayControls(selected) {
  const controls = document.querySelector("#subtitle-overlay-controls");
  controls.disabled = !selected;
  const subtitle = selected?.image.subtitle || { enabled: false, text: selected?.item.text || "", style: "classic", size: 36, x: .5, y: .8 };
  for (const key of ["enabled", "text", "style", "size", "x", "y"]) {
    const input = document.querySelector(`#subtitle-overlay-${key}`);
    if (key === "enabled") input.checked = subtitle.enabled;
    else input.value = ["x", "y"].includes(key) ? subtitle[key] * 100 : subtitle[key];
  }
  updateSubtitleCenterHint();
  document.querySelector("#subtitle-overlay-style").dispatchEvent(new Event("change", { bubbles: true }));
  syncAllSubtitleOverlayButton();
}
function syncAllSubtitleOverlayButton() {
  const images = allCollageImages();
  const enabled = images.length > 0 && images.every(({ image }) => image.subtitle?.enabled);
  const button = document.querySelector("#subtitle-overlay-enable-all");
  button.setAttribute("aria-pressed", String(enabled));
  button.textContent = enabled ? "全部图片已添加字幕 · 点击关闭" : "全部图片添加字幕";
}
function updateSubtitleCenterHint() {
  const x = Number(document.querySelector("#subtitle-overlay-x").value);
  document.querySelector("#subtitle-overlay-x-hint").textContent = x === 50 ? "居中 · 50%" : `${x < 50 ? "偏左" : "偏右"} · ${x}%`;
}
document.querySelector("#subtitle-overlay-center").addEventListener("click", () => {
  const input = document.querySelector("#subtitle-overlay-x");
  input.value = "50";
  input.dispatchEvent(new Event("input", { bubbles: true }));
});
document.querySelector("#subtitle-overlay-controls").addEventListener("input", () => {
  const selected = selectedCollageImage();
  if (!selected) return;
  selected.image.subtitle = {
    enabled: document.querySelector("#subtitle-overlay-enabled").checked,
    text: document.querySelector("#subtitle-overlay-text").value,
    style: document.querySelector("#subtitle-overlay-style").value,
    size: Number(document.querySelector("#subtitle-overlay-size").value),
    x: Number(document.querySelector("#subtitle-overlay-x").value) / 100,
    y: Number(document.querySelector("#subtitle-overlay-y").value) / 100
  };
  collageDraft.overlayDefault = selected.image.subtitle.enabled;
  updateSubtitleCenterHint();
  syncAllSubtitleOverlayButton();
  renderCollageCanvas();
});
document.querySelector("#subtitle-overlay-apply-all").addEventListener("click", () => {
  const selected = selectedCollageImage();
  if (!selected?.image.subtitle) return;
  for (const { image, item } of allCollageImages()) {
    image.subtitle = { ...selected.image.subtitle, enabled: image.subtitle?.enabled === true, text: image.subtitle?.text ?? item.text };
  }
  renderCollageCanvas();
});
document.querySelector("#subtitle-overlay-enable-all").addEventListener("click", toggleAllSubtitleOverlays);
function toggleAllSubtitleOverlays() {
  const images = allCollageImages();
  if (images.length) setAllSubtitleOverlays(!images.every(({ image }) => image.subtitle?.enabled));
}
function setAllSubtitleOverlays(enabled) {
  const selected = selectedCollageImage();
  if (!collageDraft || !selected) return;
  const preset = selected.image.subtitle || { style: "classic", size: 36, x: .5, y: .8 };
  for (const { image, item } of allCollageImages()) {
    image.subtitle = { ...preset, ...image.subtitle, enabled, text: image.subtitle?.text ?? item.text };
  }
  collageDraft.overlayDefault = enabled;
  syncSubtitleOverlayControls(selected);
  renderCollageCanvas();
}

for (const kind of ["collage", "video"]) {
  const container = document.querySelector(`#${kind}-watermark-controls`);
  container.innerHTML = `<fieldset class="watermark-controls"><legend>文字水印${kind === "video" ? " · 实时预览" : ""}</legend>
    <label><input data-mark="enabled" type="checkbox"> 添加水印</label>
    <label>文字 <input data-mark="text" type="text" maxlength="40" value="VideoMind"></label>
    <label>样式 <select data-mark="style"><option value="corner">简洁角标</option><option value="badge">底色标签</option><option value="diagonal">满屏斜体水印</option></select></label>
    <label>字体大小 <output data-mark="size-output">36 px</output><input data-mark="size" type="range" min="12" max="96" value="36"></label>
    <label>位置 <select data-mark="position"><option value="bottom-right">右下角</option><option value="bottom-left">左下角</option><option value="top-right">右上角</option><option value="top-left">左上角</option></select></label>
    <label>透明度 <input data-mark="opacity" type="range" min="10" max="100" value="60"></label></fieldset>`;
  container.addEventListener("input", () => {
    container.querySelector('[data-mark="size-output"]').textContent = `${container.querySelector('[data-mark="size"]').value} px`;
    const tiled = container.querySelector('[data-mark="style"]').value === "diagonal";
    container.querySelector('[data-mark="position"]').disabled = tiled;
    if (kind === "collage" && collageDraft) renderCollageCanvas();
  });
}
function readWatermarkControls(kind) {
  const container = document.querySelector(`#${kind}-watermark-controls`);
  return {
    enabled: container.querySelector('[data-mark="enabled"]').checked,
    text: container.querySelector('[data-mark="text"]').value,
    style: container.querySelector('[data-mark="style"]').value,
    size: Number(container.querySelector('[data-mark="size"]').value),
    position: container.querySelector('[data-mark="position"]').value,
    opacity: Number(container.querySelector('[data-mark="opacity"]').value) / 100
  };
}

const aiRequestMemory = new Map();
const aiRetryModules = new Set();
const aiModuleForType = {
  GENERATE_OVERVIEW: "overview", GENERATE_CLIP_CANDIDATES: "clips", GENERATE_REMIX: "remix",
  GENERATE_FOLLOWUP: "followup", ASK_PODCAST: "question", EXPLAIN_SEGMENT: "insight",
  CORRECT_OVERVIEW: "correction", IDENTIFY_REMIX_GUESTS: "people",
  SELECT_COLLAGE_SUBTITLES: "collageSelection"
};
async function sendRecoverableAiRequest(message) {
  const module = aiModuleForType[message.type];
  const scope = `${currentVideo?.bvid || currentVideo?.url || currentVideo?.title || ""}:${currentVideo?.cid || ""}`;
  let saved = aiRequestMemory.get(module);
  const retryRequested = aiRetryModules.delete(module);
  const comparableMessage = module === "insight" && saved ? { ...message, force: saved.message.force } : message;
  const sameInput = saved && JSON.stringify({ ...saved.message, requestId: undefined }) === JSON.stringify(comparableMessage);
  if (!retryRequested || saved?.scope !== scope || !sameInput) {
    saved = { scope, message: { ...message, requestId: crypto.randomUUID() } };
    aiRequestMemory.set(module, saved);
  }
  let response;
  try { response = await chrome.runtime.sendMessage(saved.message); }
  catch (cause) { throw Object.assign(new Error(cause.message), { code: "EXTENSION_MESSAGE_FAILED" }); }
  if (!response?.ok) throw Object.assign(new Error(response?.error?.message || "请求未完成"), response?.error || {});
  return response;
}
async function clearAiRecoveryCache() {
  aiRequestMemory.clear();
  aiRetryModules.clear();
  await chrome.runtime.sendMessage({ type: "CLEAR_AI_RECOVERY" });
}
function showAiModuleError(module, element, error, retry) {
  const mapped = WorkflowUtils.classifyError(error, navigator.onLine);
  element.replaceChildren(document.createTextNode(mapped.message));
  element.hidden = false;
  element.dataset.errorKind = mapped.kind;
  if (mapped.retry) {
    const button = document.createElement("button");
    button.type = "button"; button.textContent = "重试";
    button.addEventListener("click", () => {
      if (!navigator.onLine) { button.textContent = "请先连接网络"; return; }
      button.disabled = true;
      aiRetryModules.add(module);
      Promise.resolve().then(retry).finally(() => { button.disabled = false; });
    });
    element.append(button);
  } else if (["key", "balance", "permission", "consent"].includes(mapped.kind)) {
    const button = document.createElement("button");
    button.type = "button"; button.textContent = "打开 AI 设置";
    button.addEventListener("click", openDeepSeekSettings);
    element.append(button);
  }
}

function completeModuleProgress(module) {
  const state = loadingExperienceStates.get(module);
  if (!state) return Promise.resolve();
  state.completed = true;
  renderModuleLoadingExperience(state);
  return new Promise(resolve => window.setTimeout(resolve, 250));
}

for (const kind of ["collage", "video"]) {
  const container = document.querySelector(`#${kind}-publish-copy`);
  container.innerHTML = `<details class="publish-copy-details"><summary>发布文案与标签 <span>编辑</span></summary><div class="publish-copy-fields">
    <label>标题 <input data-copy="title" maxlength="80"></label>
    <label>文案 <textarea data-copy="caption" rows="3" maxlength="1000"></textarea></label>
    <label>标签 <input data-copy="tags" maxlength="150" placeholder="#访谈分享 #深度对话"></label>
    <p>上传时自动填写；话题关联请在发布页确认。</p></div></details>`;
}
function initializePublishCopy(kind, clip) {
  const historyStatus = document.querySelector(`#${kind}-history-status`);
  if (historyStatus) historyStatus.textContent = "";
  const copy = WorkflowUtils.publicationCopy(clip);
  const container = document.querySelector(`#${kind}-publish-copy`);
  container.querySelector("details").open = false;
  for (const key of ["title", "caption", "tags"]) {
    container.querySelector(`[data-copy="${key}"]`).value = key === "tags" ? copy.tags.map(tag => `#${tag}`).join(" ") : copy[key];
  }
  for (const id of kind === "collage" ? ["subtitle-overlay-controls", "collage-watermark-controls"] : ["video-watermark-controls"]) {
    document.getElementById(id).hidden = true;
    document.querySelector(`[data-toggle-controls="${id}"]`).setAttribute("aria-expanded", "false");
  }
}
function readPublishCopy(kind) {
  const container = document.querySelector(`#${kind}-publish-copy`);
  return {
    title: container.querySelector('[data-copy="title"]').value.trim(),
    caption: container.querySelector('[data-copy="caption"]').value.trim(),
    tags: WorkflowUtils.normalizeTags(container.querySelector('[data-copy="tags"]').value)
  };
}
document.querySelectorAll("[data-publish-kind]").forEach(button => button.addEventListener("click", () => publishCreation(button)));
chrome.runtime.onMessage.addListener(message => {
  if (message?.type !== "PUBLISH_STATUS") return;
  for (const status of document.querySelectorAll("[data-pending-asset]")) {
    if (status.dataset.pendingAsset === message.assetId) {
      status.textContent = message.message;
      delete status.dataset.pendingAsset;
    }
  }
});
async function publishCreation(button) {
  const kind = button.dataset.publishKind;
  if (kind === "video" && !ensureVideoWatermarkReady()) return;
  const sourceDraft = kind === "collage" ? collageDraft : videoClipDraft;
  const platform = button.dataset.publishPlatform;
  const copy = readPublishCopy(kind);
  const status = document.querySelector(`#${kind === "collage" ? "collage" : "video"}-publish-status`);
  const origin = platform === "xiaohongshu" ? "https://creator.xiaohongshu.com/*" : "https://creator.douyin.com/*";
  let assetId;
  let retainedForLogin = false;
  const previousPending = status.dataset.pendingAsset;
  let blob;
  let name;
  const buttons = [...document.querySelectorAll("[data-publish-kind]")];
  if (kind === "collage" && (!collageDraft?.items.length || collageDraft.items.some(item => !collageItemImages(item).length))) {
    status.textContent = "请先为每句字幕添加图片。"; return;
  }
  if (kind === "video" && !videoClipDraft?.blob) { status.textContent = "请先完成录制。"; return; }
  buttons.forEach(item => { item.disabled = true; });
  status.replaceChildren(document.createTextNode("正在准备上传素材…"));
  try {
    // Request only this platform, directly within the user's click gesture.
    await chrome.permissions.request({ origins: [origin] });
    if (previousPending) await chrome.runtime.sendMessage({ type: "PUBLISH_CANCEL", assetId: previousPending });
    if (kind === "collage") {
      await renderCollageCanvas({ includeSelection: false });
      blob = await new Promise(resolve => elements.collageCanvas.toBlob(resolve, "image/png"));
      await renderCollageCanvas();
    } else blob = videoClipDraft.blob;
    if (!blob) throw new Error("素材生成失败，请重试。");
    name = `VideoMind-${Date.now()}.${kind === "collage" ? "png" : videoClipFileExtension(blob.type)}`;
    if (blob.size > 150 * 1024 * 1024) {
      status.textContent = "素材超过自动上传的 150 MB 限制。请缩短录制，或自行使用下载按钮保存素材。";
      return;
    }
    await PublishStore.cleanup();
    assetId = crypto.randomUUID();
    await PublishStore.put({ id: assetId, blob, name, kind, copy: { ...copy, text: WorkflowUtils.publicationText(copy) }, createdAt: Date.now() });
    status.textContent = "正在交接素材，等待平台编辑页并填入文案与标签…";
    status.dataset.pendingAsset = assetId;
    const response = await chrome.runtime.sendMessage({ type: "PUBLISH_OPEN", platform, assetId });
    if (!response?.ok) throw new Error(response?.error?.message || "打开发布页失败。");
    retainedForLogin = response.state === "queued";
    if ((kind === "collage" ? collageDraft : videoClipDraft) !== sourceDraft) return;
    status.textContent = response.message;
    if (retainedForLogin) {
      const cancel = document.createElement("button");
      cancel.type = "button"; cancel.textContent = "取消等待上传";
      cancel.addEventListener("click", async () => {
        cancel.disabled = true;
        try {
          const result = await chrome.runtime.sendMessage({ type: "PUBLISH_CANCEL", assetId });
          if (!result?.ok) throw new Error("取消失败");
        }
        catch { status.textContent = "取消失败，请关闭平台发布标签页以终止等待。"; }
      });
      status.append(document.createElement("br"), cancel);
    } else delete status.dataset.pendingAsset;
  } catch (error) {
    status.textContent = `上传未完成：${error.message} 素材仍保留在当前编辑器，可重试。`;
  } finally {
    buttons.forEach(item => { item.disabled = false; });
    if (assetId && !retainedForLogin) await PublishStore.remove(assetId).catch(() => {});
  }
}
PublishStore.cleanup().catch(() => {});
elements.insightDialog.addEventListener("close", () => stopModuleLoadingExperience("insight"));
window.addEventListener("pagehide", () => {
  for (const module of [...loadingExperienceStates.keys()]) stopModuleLoadingExperience(module);
});
