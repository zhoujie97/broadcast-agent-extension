// A larger preview can be panned without changing the image crop or selection.
(() => {
  const viewport = document.querySelector("#collage-preview-viewport");
  let drag = null;
  let dragged = false;
  viewport.addEventListener("pointerdown", event => {
    if (event.button !== 0) return;
    dragged = false;
    drag = { id: event.pointerId, x: event.clientX, y: event.clientY, left: viewport.scrollLeft, top: viewport.scrollTop };
  });
  viewport.addEventListener("pointermove", event => {
    if (!drag || drag.id !== event.pointerId) return;
    const dx = event.clientX - drag.x, dy = event.clientY - drag.y;
    if (!dragged && Math.hypot(dx, dy) < 5) return;
    dragged = true;
    viewport.setPointerCapture(event.pointerId);
    viewport.classList.add("dragging");
    viewport.scrollLeft = drag.left - dx;
    viewport.scrollTop = drag.top - dy;
    event.preventDefault();
  });
  const end = () => { drag = null; viewport.classList.remove("dragging"); };
  viewport.addEventListener("pointerup", end);
  viewport.addEventListener("pointercancel", end);
  viewport.addEventListener("lostpointercapture", end);
  viewport.addEventListener("click", event => {
    if (dragged) { event.preventDefault(); event.stopPropagation(); dragged = false; }
  }, true);
  // In the two-column layout the settings scroller is a sibling, not an
  // ancestor, so hand vertical wheel movement to it at the preview boundary.
  viewport.addEventListener("wheel", event => {
    if (event.ctrlKey || Math.abs(event.deltaX) > Math.abs(event.deltaY)) return;
    const controls = document.querySelector(".collage-controls-scroll");
    if (!controls || !/auto|scroll/u.test(getComputedStyle(controls).overflowY)) return;
    const delta = event.deltaY * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? viewport.clientHeight : 1);
    const edge = delta > 0 ? viewport.scrollTop + viewport.clientHeight >= viewport.scrollHeight - 1 : viewport.scrollTop <= 0;
    const available = delta > 0 ? controls.scrollTop + controls.clientHeight < controls.scrollHeight - 1 : controls.scrollTop > 0;
    if (edge && available) { event.preventDefault(); controls.scrollTop += delta; }
  }, { passive: false });
  const zoom = document.querySelector("#collage-preview-zoom");
  const canvas = document.querySelector("#collage-canvas");
  let fit = true;
  const resizePreview = () => {
    const width = viewport.clientWidth - 16, height = viewport.clientHeight - 16;
    if (width <= 0 || height <= 0) return;
    const displayedWidth = fit ? Math.min(width, height * canvas.width / canvas.height) : width * Number(zoom.value) / 100;
    viewport.style.setProperty("--preview-width", `${displayedWidth}px`);
    if (fit) { zoom.value = String(Math.max(5, Math.round(displayedWidth / width * 100))); viewport.scrollTop = 0; viewport.scrollLeft = 0; }
    document.querySelector("#collage-preview-zoom-value").textContent = `${zoom.value}%`;
  };
  zoom.addEventListener("input", () => { fit = false; resizePreview(); });
  document.querySelector("#collage-preview-fit").addEventListener("click", () => { fit = true; resizePreview(); });
  new ResizeObserver(resizePreview).observe(viewport);
})();

const historyDialog = document.querySelector("#media-history-dialog");
let historyKind = "image";
let historyPreviewUrl = null;
let historyRenderVersion = 0;
function releaseHistoryPreview() {
  const preview = document.querySelector("#media-history-preview");
  const video = preview.querySelector("video");
  if (video) { video.pause(); video.removeAttribute("src"); video.load(); }
  preview.replaceChildren();
  if (historyPreviewUrl) URL.revokeObjectURL(historyPreviewUrl);
  historyPreviewUrl = null;
}
historyDialog.addEventListener("close", () => { historyRenderVersion++; releaseHistoryPreview(); });
document.querySelector("#close-media-history").addEventListener("click", () => historyDialog.close());
document.querySelectorAll("[data-open-media-history]").forEach(button => button.addEventListener("click", () => {
  historyKind = button.dataset.openMediaHistory === "video" ? "video" : "image";
  if (!historyDialog.open) historyDialog.showModal();
  renderMediaHistory();
}));
document.querySelectorAll("[data-history-kind]").forEach(button => button.addEventListener("click", () => {
  historyKind = button.dataset.historyKind;
  renderMediaHistory();
}));
document.querySelectorAll("[data-save-media]").forEach(button => button.addEventListener("click", () => saveMediaHistory(button)));

async function saveMediaHistory(button) {
  const kind = button.dataset.saveMedia;
  if (kind === "video" && !ensureVideoWatermarkReady()) return;
  const status = document.querySelector(`#${kind}-history-status`);
  const draft = kind === "collage" ? collageDraft : videoClipDraft;
  if (button.disabled) return;
  button.disabled = true;
  try {
    let blob;
    if (kind === "collage") {
      if (!draft?.items.length || draft.items.some(item => !collageItemImages(item).length)) throw new Error("请先为每句字幕添加图片");
      try {
        await renderCollageCanvas({ includeSelection: false });
        blob = await new Promise(resolve => elements.collageCanvas.toBlob(resolve, "image/png"));
      } finally { await renderCollageCanvas(); }
    } else blob = draft?.blob;
    if (!blob?.size) throw new Error("没有可保存的素材，请先完成制作");
    const id = crypto.randomUUID();
    const title = String(draft.clip?.title || currentVideo?.title || "VideoMind");
    const extension = kind === "collage" ? "png" : videoClipFileExtension(blob.type);
    await MediaHistoryStore.put({ id, kind: kind === "collage" ? "image" : "video", title,
      name: `${title.replace(/[\\/:*?"<>|]+/gu, "-").slice(0, 70)}.${extension}`, blob, createdAt: Date.now() });
    status.textContent = "已保存到本机历史记录，关闭插件后仍可查看，可在历史记录中删除。";
  } catch (error) {
    status.textContent = error.name === "QuotaExceededError" ? "本机存储空间不足，请删除不需要的历史素材后重试。" : `保存失败：${error.message}`;
  } finally { button.disabled = false; }
}

async function renderMediaHistory() {
  const version = ++historyRenderVersion;
  releaseHistoryPreview();
  const list = document.querySelector("#media-history-list");
  const status = document.querySelector("#media-history-status");
  list.replaceChildren();
  status.textContent = "正在读取历史记录…";
  document.querySelectorAll("[data-history-kind]").forEach(button => button.setAttribute("aria-pressed", String(button.dataset.historyKind === historyKind)));
  try {
    const all = await MediaHistoryStore.list();
    if (version !== historyRenderVersion) return;
    const entries = all.filter(item => item.kind === historyKind).sort((a, b) => b.createdAt - a.createdAt);
    status.textContent = `${entries.length} 个${historyKind === "image" ? "图片" : "视频"} · 全部历史占用 ${formatFileSize(all.reduce((total, item) => total + item.size, 0))}${entries.length ? "" : " · 暂无已保存素材"}`;
    for (const entry of entries) {
      const card = document.createElement("article"); card.className = "media-history-item";
      const heading = document.createElement("strong"); heading.textContent = entry.title;
      const detail = document.createElement("p"); detail.textContent = `${new Date(entry.createdAt).toLocaleString()} · ${formatFileSize(entry.size)}`;
      const actions = document.createElement("div"); actions.className = "dialog-actions";
      for (const [action, label] of [["preview", "预览"], ["download", "下载"], ["delete", "删除"]]) {
        const button = document.createElement("button"); button.type = "button"; button.textContent = label;
        button.addEventListener("click", async () => {
          button.disabled = true;
          try {
            if (action === "delete") {
              if (!window.confirm(`删除“${entry.title}”？此操作无法恢复，已下载到本地的文件不受影响。`)) return;
              await MediaHistoryStore.remove(entry.id);
              await renderMediaHistory();
              return;
            }
            const asset = await MediaHistoryStore.get(entry.id);
            if (!asset?.blob) throw new Error("素材已被删除");
            if (version !== historyRenderVersion) return;
            if (action === "preview") {
              releaseHistoryPreview();
              historyPreviewUrl = URL.createObjectURL(asset.blob);
              const media = document.createElement(entry.kind === "image" ? "img" : "video");
              media.src = historyPreviewUrl;
              if (entry.kind === "video") { media.controls = true; media.playsInline = true; } else media.alt = entry.title;
              const preview = document.querySelector("#media-history-preview"); preview.append(media);
              preview.scrollIntoView({ block: "nearest", behavior: "smooth" });
            } else {
              const url = URL.createObjectURL(asset.blob);
              const link = document.createElement("a"); link.href = url; link.download = entry.name; link.click();
              window.setTimeout(() => URL.revokeObjectURL(url), 10000);
            }
          } catch (error) { status.textContent = `操作失败：${error.message}`; }
          finally { button.disabled = false; }
        });
        actions.append(button);
      }
      card.append(heading, detail, actions); list.append(card);
    }
  } catch (error) { if (version === historyRenderVersion) status.textContent = `读取失败：${error.message}`; }
}
