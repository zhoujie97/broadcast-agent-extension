/* Preview is non-destructive. Apply re-encodes the original recording locally in real time. */
let watermarkExportController = null;
const videoMarkControls = document.querySelector("#video-watermark-controls");
const videoMarkStatus = document.querySelector("#video-watermark-status");
function initializeVideoWatermark(draft) {
  draft.originalBlob = draft.blob;
  draft.originalUrl = draft.url;
  draft.watermarkDirty = false;
  draft.appliedWatermark = "";
  videoMarkControls.querySelector('[data-mark="enabled"]').checked = false;
  videoMarkStatus.textContent = "";
  document.querySelector("#video-watermark-actions").hidden = true;
  updateVideoWatermarkPreview();
  setVideoWatermarkBusy(false);
}
function ensureVideoWatermarkReady() {
  if (!watermarkExportController && !videoClipDraft?.watermarkDirty) return true;
  videoMarkStatus.textContent = watermarkExportController ? "正在处理水印，请稍候或取消。" : "请先应用水印，或关闭水印后再保存、下载和上传。";
  document.querySelector("#video-watermark-actions").hidden = false;
  return false;
}
function setVideoWatermarkBusy(busy) {
  for (const node of document.querySelectorAll('#download-video-clip-button,[data-save-media="video"],[data-publish-kind="video"]')) node.disabled = busy || !!videoClipDraft?.watermarkDirty;
  videoMarkControls.querySelector("fieldset").disabled = busy;
  document.querySelector("#apply-video-watermark").disabled = busy || !videoClipDraft?.watermarkDirty;
  document.querySelector("#cancel-video-watermark").hidden = !busy;
  document.querySelector("#rerecord-video-clip-button").disabled = busy;
}
function updateVideoWatermarkPreview() {
  const video = elements.videoClipPreview;
  const canvas = document.querySelector("#video-watermark-preview-canvas");
  const mark = readWatermarkControls("video");
  canvas.hidden = !mark.enabled || !video.videoWidth;
  if (canvas.hidden) return;
  canvas.width = video.videoWidth; canvas.height = video.videoHeight;
  const ratio = Math.min(video.clientWidth / video.videoWidth, video.clientHeight / video.videoHeight);
  canvas.style.width = `${video.videoWidth * ratio}px`; canvas.style.height = `${video.videoHeight * ratio}px`;
  canvas.style.left = `${video.offsetLeft + (video.clientWidth - video.videoWidth * ratio) / 2}px`;
  canvas.style.top = `${video.offsetTop + (video.clientHeight - video.videoHeight * ratio) / 2}px`;
  WorkflowUtils.drawWatermark(canvas.getContext("2d"), canvas.width, canvas.height, mark);
}
videoMarkControls.addEventListener("input", () => {
  const draft = videoClipDraft;
  if (!draft?.originalBlob || watermarkExportController) return;
  const mark = readWatermarkControls("video");
  if (!mark.enabled) {
    if (draft.url && draft.url !== draft.originalUrl) URL.revokeObjectURL(draft.url);
    draft.blob = draft.originalBlob; draft.url = draft.originalUrl; draft.mimeType = draft.blob.type;
    draft.appliedWatermark = "";
    elements.videoClipResultMeta.textContent = `${videoClipFileExtension(draft.blob.type).toUpperCase()} · ${formatFileSize(draft.blob.size)}`;
  }
  draft.watermarkDirty = mark.enabled && JSON.stringify(mark) !== draft.appliedWatermark;
  document.querySelector("#video-watermark-actions").hidden = !mark.enabled;
  videoMarkStatus.textContent = draft.watermarkDirty ? "预览已更新。应用水印需在本机处理约一遍视频时长。" : "";
  updateVideoWatermarkPreview(); setVideoWatermarkBusy(false);
});
elements.videoClipPreview.addEventListener("loadedmetadata", updateVideoWatermarkPreview);
new ResizeObserver(updateVideoWatermarkPreview).observe(elements.videoClipPreview);
document.querySelector("#cancel-video-watermark").addEventListener("click", () => watermarkExportController?.abort());
document.querySelector("#apply-video-watermark").addEventListener("click", applyVideoWatermark);
async function applyVideoWatermark() {
  const draft = videoClipDraft;
  if (!draft?.originalBlob || !draft.watermarkDirty || watermarkExportController) return;
  const mark = readWatermarkControls("video");
  if (!mark.text.trim()) { videoMarkStatus.textContent = "请填写水印文字，或关闭水印。"; return; }
  const controller = new AbortController(); watermarkExportController = controller;
  setVideoWatermarkBusy(true);
  elements.videoClipPreview.pause();
  try {
    const blob = await renderWatermarkedVideo(draft.originalBlob, mark, controller.signal, percent => { videoMarkStatus.textContent = `正在应用水印 ${percent}%`; });
    if (videoClipDraft !== draft || controller.signal.aborted) return;
    if (draft.url && draft.url !== draft.originalUrl) URL.revokeObjectURL(draft.url);
    draft.blob = blob; draft.url = URL.createObjectURL(blob); draft.mimeType = blob.type;
    draft.appliedWatermark = JSON.stringify(mark); draft.watermarkDirty = false;
    videoMarkStatus.textContent = "水印已应用，可下载、保存或上传。关闭水印可恢复原片。";
    elements.videoClipResultMeta.textContent = `${videoClipFileExtension(blob.type).toUpperCase()} · ${formatFileSize(blob.size)} · 已加水印`;
  } catch (error) {
    if (videoClipDraft === draft) videoMarkStatus.textContent = controller.signal.aborted ? "已取消，原片保留。" : `水印处理失败：${error.message}，原片保留。`;
  } finally {
    if (watermarkExportController === controller) watermarkExportController = null;
    setVideoWatermarkBusy(false);
  }
}
function cancelVideoWatermark() { watermarkExportController?.abort(); }

async function renderWatermarkedVideo(blob, mark, signal, progress) {
  const video = document.createElement("video"); video.playsInline = true; video.preload = "auto";
  video.style.cssText = "position:fixed;left:-10000px;width:2px;height:2px";
  const url = URL.createObjectURL(blob); video.src = url; document.body.append(video);
  let stream, audio, recorder, timer;
  let rejectExport = () => {};
  const aborted = () => rejectExport(new DOMException("已取消", "AbortError"));
  try {
    audio = new AudioContext();
    // Resume within the Apply button's user gesture and handle rejection immediately.
    const audioReady = audio.resume().then(() => null, error => error);
    await new Promise((resolve, reject) => {
      const timeout = setTimeout(() => finish(new Error("读取视频超时")), 15000);
      const finish = error => { clearTimeout(timeout); video.onloadeddata = null; video.onerror = null; signal.removeEventListener("abort", abort); error ? reject(error) : resolve(); };
      const abort = () => finish(new DOMException("已取消", "AbortError"));
      video.onloadeddata = () => finish(); video.onerror = () => finish(new Error("无法读取原片"));
      signal.addEventListener("abort", abort, { once: true });
      if (signal.aborted) abort(); else if (video.readyState >= 2) finish();
    });
    const canvas = document.createElement("canvas"); canvas.width = video.videoWidth; canvas.height = video.videoHeight;
    const ctx = canvas.getContext("2d");
    const draw = () => { ctx.drawImage(video, 0, 0); WorkflowUtils.drawWatermark(ctx, canvas.width, canvas.height, mark); };
    draw(); stream = canvas.captureStream(30);
    const source = audio.createMediaElementSource(video), destination = audio.createMediaStreamDestination();
    source.connect(destination); // Audio goes into the export; no microphone and no duplicate speaker playback.
    for (const track of destination.stream.getAudioTracks()) stream.addTrack(track);
    const audioError = await audioReady;
    if (audioError) throw audioError;
    const mimeType = chooseVideoClipMimeType();
    recorder = new MediaRecorder(stream, { ...(mimeType ? { mimeType } : {}), videoBitsPerSecond: 4_000_000, audioBitsPerSecond: 128_000 });
    const chunks = [];
    recorder.ondataavailable = event => { if (event.data.size) chunks.push(event.data); };
    return await new Promise((resolve, reject) => {
      rejectExport = reject; signal.addEventListener("abort", aborted, { once: true });
      if (signal.aborted) { aborted(); return; }
      let ended = false, lastTime = 0, lastFrameAt = Date.now();
      recorder.onerror = event => reject(event.error || new Error("视频编码失败"));
      recorder.onstop = () => {
        if (!ended) { reject(new Error("视频处理意外中断")); return; }
        const result = new Blob(chunks, { type: recorder.mimeType || mimeType });
        result.size ? resolve(result) : reject(new Error("未生成视频"));
      };
      video.onended = () => { ended = true; draw(); recorder.stop(); };
      video.onerror = () => reject(new Error("视频播放中断"));
      timer = setInterval(() => {
        if (video.currentTime !== lastTime) { lastTime = video.currentTime; lastFrameAt = Date.now(); }
        if (Date.now() - lastFrameAt > 15000) { reject(new Error("视频处理停滞，请保持插件打开后重试")); return; }
        draw(); progress(Number.isFinite(video.duration) ? Math.min(99, Math.floor(video.currentTime / video.duration * 100)) : 0);
      }, 1000 / 30);
      recorder.start(1000); video.play().catch(reject);
    });
  } finally {
    signal.removeEventListener("abort", aborted); clearInterval(timer);
    video.pause(); video.onended = null; video.onerror = null;
    if (recorder) { recorder.onstop = null; recorder.onerror = null; if (recorder.state !== "inactive") recorder.stop(); }
    for (const track of stream?.getTracks() || []) track.stop();
    if (audio) await audio.close().catch(() => {});
    video.removeAttribute("src"); video.load(); video.remove(); URL.revokeObjectURL(url);
  }
}
