const elements = {
  pageSummary: document.querySelector("#page-summary"),
  reloadButton: document.querySelector("#reload-button"),
  status: document.querySelector("#status"),
  statusTitle: document.querySelector("#status-title"),
  statusMessage: document.querySelector("#status-message"),
  bailianWaitActions: document.querySelector("#bailian-wait-actions"),
  bailianChunksCompleted: document.querySelector("#bailian-chunks-completed"),
  bailianKeyForm: document.querySelector("#bailian-key-form"),
  bailianKeyInput: document.querySelector("#bailian-key-input"),
  bailianKeyRemember: document.querySelector("#bailian-key-remember"),
  bailianKeyStatus: document.querySelector("#bailian-key-status"),
  testBailianKeyButton: document.querySelector("#test-bailian-key-button"),
  saveBailianKeyButton: document.querySelector("#save-bailian-key-button"),
  clearBailianKeyButton: document.querySelector("#clear-bailian-key-button"),
  bailianSubtitleActions: document.querySelector("#bailian-subtitle-actions"),
  bailianGenerateButton: document.querySelector("#bailian-generate-button"),
  bailianCancelButton: document.querySelector("#bailian-cancel-button"),
  videoInfo: document.querySelector("#video-info"),
  videoTitle: document.querySelector("#video-title"),
  trackLabel: document.querySelector("#track-label"),
  segmentCount: document.querySelector("#segment-count"),
  currentTime: document.querySelector("#current-time"),
  workspaceTabs: document.querySelector("#workspace-tabs"),
  workspaceTabButtons: [...document.querySelectorAll(".workspace-tab[data-panel]")],
  workspacePanels: [...document.querySelectorAll(".workspace-panel")],
  toolbar: document.querySelector("#toolbar"),
  searchInput: document.querySelector("#search-input"),
  copyButton: document.querySelector("#copy-button"),
  transcriptCorrection: document.querySelector("#transcript-correction"),
  transcriptCorrectionForm: document.querySelector("#transcript-correction-form"),
  transcriptWrongName: document.querySelector("#transcript-wrong-name"),
  transcriptCorrectName: document.querySelector("#transcript-correct-name"),
  transcriptCorrectionButton: document.querySelector("#transcript-correction-button"),
  transcriptCorrectionStatus: document.querySelector("#transcript-correction-status"),
  transcriptCorrectionList: document.querySelector("#transcript-correction-list"),
  backToTopButton: document.querySelector("#back-to-top-button"),
  aiSettings: document.querySelector("#ai-settings"),
  deepseekSettings: document.querySelector("#deepseek-settings"),
  deepseekProviderState: document.querySelector("#deepseek-provider-state"),
  bailianProviderState: document.querySelector("#bailian-provider-state"),
  aiConfigState: document.querySelector("#ai-config-state"),
  aiStatus: document.querySelector("#ai-status"),
  deepseekKeyForm: document.querySelector("#deepseek-key-form"),
  deepseekKeyInput: document.querySelector("#deepseek-key-input"),
  deepseekKeyRemember: document.querySelector("#deepseek-key-remember"),
  deepseekKeyStatus: document.querySelector("#deepseek-key-status"),
  testDeepseekKeyButton: document.querySelector("#test-deepseek-key-button"),
  saveDeepseekKeyButton: document.querySelector("#save-deepseek-key-button"),
  clearDeepseekKeyButton: document.querySelector("#clear-deepseek-key-button"),
  keyRequiredDialog: document.querySelector("#key-required-dialog"),
  keyRequiredDialogMessage: document.querySelector("#key-required-dialog-message"),
  closeKeyRequiredDialogButton: document.querySelector("#close-key-required-dialog-button"),
  laterKeyRequiredButton: document.querySelector("#later-key-required-button"),
  configureKeyButton: document.querySelector("#configure-key-button"),
  reviewAiConsentButton: document.querySelector("#review-ai-consent-button"),
  revokeAiConsentButton: document.querySelector("#revoke-ai-consent-button"),
  clearVideoAiDataButton: document.querySelector("#clear-video-ai-data-button"),
  clearAllDataButton: document.querySelector("#clear-all-data-button"),
  aiConsentDialog: document.querySelector("#ai-consent-dialog"),
  closeAiConsentButton: document.querySelector("#close-ai-consent-button"),
  declineAiConsentButton: document.querySelector("#decline-ai-consent-button"),
  acceptAiConsentButton: document.querySelector("#accept-ai-consent-button"),
  generateOverviewButton: document.querySelector("#generate-overview-button"),
  overviewLoading: document.querySelector("#overview-loading"),
  overviewOutput: document.querySelector("#overview-output"),
  overviewOneLiner: document.querySelector("#overview-one-liner"),
  overviewSummary: document.querySelector("#overview-summary"),
  overviewCover: document.querySelector("#overview-cover"),
  overviewInterviewers: document.querySelector("#overview-interviewers"),
  overviewInterviewees: document.querySelector("#overview-interviewees"),
  overviewCorrectionForm: document.querySelector("#overview-correction-form"),
  overviewCorrectionInput: document.querySelector("#overview-correction-input"),
  overviewCorrectionButton: document.querySelector("#overview-correction-button"),
  overviewCorrectionStatus: document.querySelector("#overview-correction-status"),
  overviewChapters: document.querySelector("#overview-chapters"),
  overviewLifePaths: document.querySelector("#overview-life-paths"),
  overviewThoughtFragments: document.querySelector("#overview-thought-fragments"),
  overviewError: document.querySelector("#overview-error"),
  customClipDialog: document.querySelector("#custom-clip-dialog"),
  openCustomClipButton: document.querySelector("#open-custom-clip-button"),
  closeCustomClipButton: document.querySelector("#close-custom-clip-button"),
  customClipStart: document.querySelector("#custom-clip-start"),
  customClipEnd: document.querySelector("#custom-clip-end"),
  setCustomClipStartButton: document.querySelector("#set-custom-clip-start-button"),
  setCustomClipEndButton: document.querySelector("#set-custom-clip-end-button"),
  createCustomCollageButton: document.querySelector("#create-custom-collage-button"),
  createCustomVideoButton: document.querySelector("#create-custom-video-button"),
  customClipStatus: document.querySelector("#custom-clip-status"),
  generateClipsButton: document.querySelector("#generate-clips-button"),
  clipsLoading: document.querySelector("#clips-loading"),
  clipsOutput: document.querySelector("#clips-output"),
  clipsIntro: document.querySelector("#clips-intro"),
  clipsItems: document.querySelector("#clips-items"),
  clipsError: document.querySelector("#clips-error"),
  clipFilterButtons: [...document.querySelectorAll(".clip-filter")],
  collageDialog: document.querySelector("#collage-dialog"),
  collageTitle: document.querySelector("#collage-title"),
  collageSelection: document.querySelector(".collage-selection"),
  collageRange: document.querySelector("#collage-range"),
  collageSelectionCount: document.querySelector("#collage-selection-count"),
  selectAllCollageSubtitlesButton: document.querySelector("#select-all-collage-subtitles-button"),
  collageSubtitleList: document.querySelector("#collage-subtitle-list"),
  prepareCollageButton: document.querySelector("#prepare-collage-button"),
  collageWorkspace: document.querySelector("#collage-workspace"),
  collageCaptureCount: document.querySelector("#collage-capture-count"),
  collageCaptureList: document.querySelector("#collage-capture-list"),
  collageStatus: document.querySelector("#collage-status"),
  collageCanvas: document.querySelector("#collage-canvas"),
  collageSelectedLabel: document.querySelector("#collage-selected-label"),
  collageScale: document.querySelector("#collage-scale"),
  collageScaleOutput: document.querySelector("#collage-scale-output"),
  collageOffset: document.querySelector("#collage-offset"),
  collageOffsetOutput: document.querySelector("#collage-offset-output"),
  collageCoverHeight: document.querySelector("#collage-cover-height"),
  collageCoverHeightOutput: document.querySelector("#collage-cover-height-output"),
  resetCollageImageButton: document.querySelector("#reset-collage-image-button"),
  selectAllCollageStripsButton: document.querySelector("#select-all-collage-strips-button"),
  backToCollageSelectionButton: document.querySelector("#back-to-collage-selection-button"),
  clearCollageImagesButton: document.querySelector("#clear-collage-images-button"),
  downloadCollageButton: document.querySelector("#download-collage-button"),
  closeCollageButton: document.querySelector("#close-collage-button"),
  videoClipDialog: document.querySelector("#video-clip-dialog"),
  videoClipName: document.querySelector("#video-clip-name"),
  videoClipRange: document.querySelector("#video-clip-range"),
  videoClipSetup: document.querySelector("#video-clip-setup"),
  videoClipPlaybackWarning: document.querySelector("#video-clip-playback-warning"),
  videoClipStatus: document.querySelector("#video-clip-status"),
  videoClipResult: document.querySelector("#video-clip-result"),
  videoClipPreview: document.querySelector("#video-clip-preview"),
  videoClipResultMeta: document.querySelector("#video-clip-result-meta"),
  startVideoClipButton: document.querySelector("#start-video-clip-button"),
  closeVideoClipButton: document.querySelector("#close-video-clip-button"),
  deleteVideoClipButton: document.querySelector("#delete-video-clip-button"),
  rerecordVideoClipButton: document.querySelector("#rerecord-video-clip-button"),
  downloadVideoClipButton: document.querySelector("#download-video-clip-button"),
  remixStyle: document.querySelector("#remix-style"),
  remixGuestField: document.querySelector("#remix-guest-field"),
  remixGuest: document.querySelector("#remix-guest"),
  identifyRemixGuests: document.querySelector("#identify-remix-guests"),
  remixGuestsStatus: document.querySelector("#remix-guests-status"),
  remixLength: document.querySelector("#remix-length"),
  generateRemixButton: document.querySelector("#generate-remix-button"),
  remixLoading: document.querySelector("#remix-loading"),
  remixOutput: document.querySelector("#remix-output"),
  remixTitle: document.querySelector("#remix-title"),
  remixDeck: document.querySelector("#remix-deck"),
  remixBody: document.querySelector("#remix-body"),
  remixDisclaimer: document.querySelector("#remix-disclaimer"),
  remixError: document.querySelector("#remix-error"),
  copyRemixButton: document.querySelector("#copy-remix-button"),
  generateFollowupButton: document.querySelector("#generate-followup-button"),
  followupLoading: document.querySelector("#followup-loading"),
  followupOutput: document.querySelector("#followup-output"),
  followupItems: document.querySelector("#followup-items"),
  followupError: document.querySelector("#followup-error"),
  questionForm: document.querySelector("#question-form"),
  questionInput: document.querySelector("#question-input"),
  askButton: document.querySelector("#ask-button"),
  questionLoading: document.querySelector("#question-loading"),
  questionError: document.querySelector("#question-error"),
  addNoteButton: document.querySelector("#add-note-button"),
  noteCount: document.querySelector("#note-count"),
  notesEmpty: document.querySelector("#notes-empty"),
  notesList: document.querySelector("#notes-list"),
  noteDialog: document.querySelector("#note-dialog"),
  noteForm: document.querySelector("#note-form"),
  noteDialogTime: document.querySelector("#note-dialog-time"),
  noteInput: document.querySelector("#note-input"),
  closeNoteButton: document.querySelector("#close-note-button"),
  cancelNoteButton: document.querySelector("#cancel-note-button"),
  transcript: document.querySelector("#transcript"),
  segmentTemplate: document.querySelector("#segment-template"),
  insightDialog: document.querySelector("#insight-dialog"),
  insightKicker: document.querySelector("#insight-kicker"),
  insightExcerpt: document.querySelector("#insight-excerpt"),
  insightLoading: document.querySelector("#insight-loading"),
  insightContent: document.querySelector("#insight-content"),
  insightExplanation: document.querySelector("#insight-explanation"),
  insightError: document.querySelector("#insight-error"),
  insightErrorMessage: document.querySelector("#insight-error-message"),
  closeInsightButton: document.querySelector("#close-insight-button"),
  retryInsightButton: document.querySelector("#retry-insight-button")
};

let transcriptSegments = [];
let rawSubtitleSegments = [];
let transcriptCorrections = [];
let renderedSegments = [];
let activeSegmentIndex = -1;
let currentPageTabId = null;
let currentVideo = null;
let aiAvailable = false;
let aiModelName = "云端模型";
let currentPlaybackSeconds = 0;
let lastPlaybackPushAt = 0;
let notes = [];
let pendingNoteSeconds = 0;
let currentRemix = null;
let currentOverview = null;
let currentClipRadar = null;
let favoriteClipIds = new Set();
let activeClipFilter = "全部";
let activeWorkspacePanelId = "transcript-panel";
const workspaceScrollPositions = new Map([[activeWorkspacePanelId, 0]]);
let previewRange = null;
let previewSeeking = false;
let collageDraft = null;
let collagePreparedSegmentId = null;
let collageRenderVersion = 0;
let collageImageSequence = 0;
const collageImagePromises = new Map();
let videoClipDraft = null;
let videoClipSequence = 0;
let activeInsightSelection = null;
let insightRequestId = 0;
let completedInsight = null;
let aiConsentResolver = null;
let missingSubtitleVideo = null;
let bailianSubtitleJob = null;
let bailianKeyOperation = null;
let bailianKeyConfigured = false;
const AI_CONSENT_KEY = "aiDataConsent";
const AI_CONSENT_VERSION = 2;
const activeAiModules = new Set();
const loadingExperienceStates = new Map();
const moduleLoadingLabels = Object.freeze({
  overview: "正在分析内容结构并整理知识脉络…",
  clips: "正在提取值得分享的知识片段…",
  remix: "正在构思结构并重写视频内容…",
  question: "正在检索视频上下文并回答…",
  followup: "正在联网检索并核对相关内容…",
  insight: "正在结合前后文分析…"
});

elements.reloadButton.addEventListener("click", loadTranscript);
elements.bailianKeyForm.addEventListener("submit", (event) => {
  event.preventDefault();
  configureBailianKey(true);
});
elements.testBailianKeyButton.addEventListener("click", () => configureBailianKey(false));
elements.bailianKeyInput.addEventListener("input", () => {
  if (elements.bailianKeyStatus.classList.contains("error")) setBailianKeyStatus("");
});
elements.clearBailianKeyButton.addEventListener("click", deleteBailianKey);
elements.bailianGenerateButton.addEventListener("click", generateBailianSubtitles);
elements.bailianCancelButton.addEventListener("click", () => bailianSubtitleJob?.abort());
elements.searchInput.addEventListener("input", filterTranscript);
elements.copyButton.addEventListener("click", copyTranscript);
elements.transcriptCorrectionForm.addEventListener("submit", saveTranscriptCorrection);
elements.backToTopButton.addEventListener("click", () => {
  window.scrollTo({ top: 0, behavior: "smooth" });
});
window.addEventListener("scroll", updateBackToTopButton, { passive: true });
window.addEventListener("pagehide", () => {
  releaseCollageDraft();
  releaseVideoClipDraft({ notifyPage: true });
});
elements.addNoteButton.addEventListener("click", openNoteDialog);
elements.generateOverviewButton.addEventListener("click", generateOverview);
elements.overviewCorrectionForm.addEventListener("submit", correctOverview);
elements.generateClipsButton.addEventListener("click", generateClipCandidates);
elements.openCustomClipButton.addEventListener("click", openCustomClipDialog);
elements.closeCustomClipButton.addEventListener("click", () => elements.customClipDialog.close());
elements.customClipDialog.addEventListener("cancel", (event) => {
  event.preventDefault();
  elements.customClipDialog.close();
});
elements.setCustomClipStartButton.addEventListener("click", () => setCustomClipBoundary("start"));
elements.setCustomClipEndButton.addEventListener("click", () => setCustomClipBoundary("end"));
elements.createCustomCollageButton.addEventListener("click", createCustomCollage);
elements.createCustomVideoButton.addEventListener("click", createCustomVideoClip);
for (const button of elements.clipFilterButtons) {
  button.addEventListener("click", () => setClipFilter(button.dataset.clipFilter));
}
elements.prepareCollageButton.addEventListener("click", prepareCollageWorkspace);
elements.selectAllCollageSubtitlesButton.addEventListener("click", toggleAllCollageSubtitles);
elements.closeCollageButton.addEventListener("click", closeCollageDialog);
elements.backToCollageSelectionButton.addEventListener("click", showCollageSelection);
elements.downloadCollageButton.addEventListener("click", downloadCollage);
elements.resetCollageImageButton.addEventListener("click", resetSelectedCollageImage);
elements.selectAllCollageStripsButton.addEventListener("click", selectAllCollageStrips);
elements.clearCollageImagesButton.addEventListener("click", clearAllCollageImages);
elements.collageScale.addEventListener("input", updateSelectedCollageImage);
elements.collageOffset.addEventListener("input", updateSelectedCollageImage);
elements.collageCoverHeight.addEventListener("input", updateCollageCoverHeight);
elements.collageCanvas.addEventListener("click", selectCollageItemFromCanvas);
elements.collageDialog.addEventListener("paste", handleCollagePaste);
elements.collageDialog.addEventListener("cancel", (event) => {
  if (event.target !== elements.collageDialog) return;
  event.preventDefault();
  closeCollageDialog();
});
elements.startVideoClipButton.addEventListener("click", startVideoClipRecording);
elements.closeVideoClipButton.addEventListener("click", closeVideoClipDialog);
elements.deleteVideoClipButton.addEventListener("click", deleteVideoClipRecording);
elements.rerecordVideoClipButton.addEventListener("click", resetVideoClipRecorder);
elements.downloadVideoClipButton.addEventListener("click", downloadVideoClipRecording);
elements.videoClipDialog.addEventListener("cancel", (event) => {
  event.preventDefault();
  closeVideoClipDialog();
});
elements.generateRemixButton.addEventListener("click", generateRemix);
elements.generateFollowupButton.addEventListener("click", generateFollowup);
elements.copyRemixButton.addEventListener("click", copyRemix);
elements.remixStyle.addEventListener("change", handleRemixControlChange);
elements.remixGuest.addEventListener("change", loadSelectedRemix);
elements.identifyRemixGuests.addEventListener("click", identifyRemixGuests);
elements.remixLength.addEventListener("change", loadSelectedRemix);
elements.remixLength.addEventListener("change", updateRemixCost);
elements.questionForm.addEventListener("submit", askPodcast);
elements.noteForm.addEventListener("submit", saveManualNote);
elements.closeNoteButton.addEventListener("click", () => elements.noteDialog.close());
elements.cancelNoteButton.addEventListener("click", () => elements.noteDialog.close());
for (const button of elements.workspaceTabButtons) {
  button.addEventListener("click", () => activateWorkspace(button.dataset.panel));
}
elements.closeInsightButton.addEventListener("click", () =>
  elements.insightDialog.close()
);
elements.retryInsightButton.addEventListener("click", () => {
  if (activeInsightSelection) {
    requestSelectionInsight(
      activeInsightSelection.segment,
      activeInsightSelection.selectedText,
      true
    );
  }
});
updateRemixGuestControl();
elements.insightDialog.addEventListener("click", (event) => {
  if (event.target === elements.insightDialog) {
    elements.insightDialog.close();
  }
});
elements.reviewAiConsentButton.addEventListener("click", () => {
  showAiConsentDialog();
});
elements.acceptAiConsentButton.addEventListener("click", grantAiConsent);
elements.declineAiConsentButton.addEventListener("click", () => closeAiConsentDialog(false));
elements.closeAiConsentButton.addEventListener("click", () => closeAiConsentDialog(false));
elements.aiConsentDialog.addEventListener("cancel", (event) => {
  event.preventDefault();
  closeAiConsentDialog(false);
});
elements.revokeAiConsentButton.addEventListener("click", revokeAiConsent);
elements.clearVideoAiDataButton.addEventListener("click", clearCurrentVideoAiData);
elements.clearAllDataButton.addEventListener("click", clearAllLocalData);
elements.deepseekKeyForm.addEventListener("submit", saveDeepSeekKey);
elements.testDeepseekKeyButton.addEventListener("click", testDeepSeekKey);
elements.clearDeepseekKeyButton.addEventListener("click", clearDeepSeekKey);
elements.closeKeyRequiredDialogButton.addEventListener("click", closeKeyRequiredDialog);
elements.laterKeyRequiredButton.addEventListener("click", closeKeyRequiredDialog);
elements.configureKeyButton.addEventListener("click", openKeySettingsFromPrompt);
elements.keyRequiredDialog.addEventListener("cancel", (event) => {
  event.preventDefault();
  closeKeyRequiredDialog();
});

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message?.type === "AI_STREAM_PROGRESS") {
    updateAiStreamProgress(message);
    return;
  }
  if (message?.type === "VIDEO_CLIP_RECORDING_ENDED") {
    if (videoClipDraft?.recordingId === message.recordingId) {
      finishVideoClipRecording({
        completed: message.completed === true,
        message: message.message || ""
      });
    }
    return;
  }
  if (message?.type === "VIDEO_CLIP_FINISH_REQUEST") {
    finishVideoClipRecordingEarly(message.recordingId)
      .then(() => sendResponse({ ok: true }))
      .catch((error) => sendResponse({ ok: false, error: { message: error.message || String(error) } }));
    return true;
  }
  if (message?.type === "PLAYBACK_TIME") {
    lastPlaybackPushAt = Date.now();
    currentPlaybackSeconds = Math.max(0, Number(message.seconds) || 0);
    elements.currentTime.textContent = formatTime(message.seconds);
    highlightCurrentSegment(message.seconds);
    maybeLoopClipPreview(message.seconds);
    return;
  }

  if (message?.type === "PAGE_NOTE_SAVED" && currentVideo) {
    const incoming = message.note;
    if (incoming && !notes.some((note) => note.id === incoming.id)) {
      notes.push(incoming);
      renderNotes();
    }
  }
});

initialize();
window.setInterval(syncPlaybackState, 1000);

async function initialize() {
  for (const hint of document.querySelectorAll("[data-ai-cost]")) {
    const estimate = VideoMindCosts.formatEstimate(hint.dataset.aiCost);
    hint.textContent = [hint.dataset.costLabel, estimate].filter(Boolean).join(" ");
    hint.title = VideoMindCosts.basis;
  }
  updateRemixCost();
  updateBailianControls();
  await updateAiConsentState();
  await loadDeepSeekKeyStatus();
  await loadBailianKeyStatus();
  await loadAiStatus();
  const pageResponse = await chrome.runtime.sendMessage({
    type: "GET_ACTIVE_PAGE"
  });

  if (pageResponse?.ok) {
    currentPageTabId = pageResponse.page.tabId;
    elements.pageSummary.textContent =
      pageResponse.page.title || "Bilibili 视频页";
  } else {
    showError(pageResponse?.error);
    return;
  }

  await loadTranscript();
}

function updateRemixCost() {
  const { value } = elements.remixLength;
  const feature = { short: "remixShort", medium: "remixMedium", long: "remixLong" }[value] || "remixMedium";
  const hint = document.querySelector("#remix-cost");
  hint.textContent = VideoMindCosts.formatEstimate(feature);
  hint.title = VideoMindCosts.basis;
}

async function readAiConsent() {
  const stored = await chrome.storage.local.get(AI_CONSENT_KEY);
  const consent = stored[AI_CONSENT_KEY];
  return Boolean(consent?.granted && consent?.version === AI_CONSENT_VERSION);
}

async function updateAiConsentState() {
  const granted = await readAiConsent();
  elements.revokeAiConsentButton.hidden = !granted;
  return granted;
}

function showAiConsentDialog() {
  if (!elements.aiConsentDialog.open) {
    elements.aiConsentDialog.showModal();
  }
}

function closeAiConsentDialog(granted) {
  if (elements.aiConsentDialog.open) {
    elements.aiConsentDialog.close();
  }
  if (aiConsentResolver) {
    const resolve = aiConsentResolver;
    aiConsentResolver = null;
    resolve(granted);
  }
}

async function grantAiConsent() {
  await chrome.storage.local.set({
    [AI_CONSENT_KEY]: {
      granted: true,
      version: AI_CONSENT_VERSION,
      grantedAt: new Date().toISOString()
    }
  });
  await updateAiConsentState();
  closeAiConsentDialog(true);
}

async function ensureAiConsent() {
  const status = await chrome.runtime.sendMessage({ type: "GET_DEEPSEEK_KEY_STATUS" });
  if (!status?.configured) {
    showKeyRequiredDialog();
    return false;
  }
  if (await readAiConsent()) return true;
  if (aiConsentResolver) return false;
  showAiConsentDialog();
  return new Promise((resolve) => {
    aiConsentResolver = resolve;
  });
}

async function revokeAiConsent() {
  await clearAiRecoveryCache();
  await chrome.storage.local.remove(AI_CONSENT_KEY);
  await updateAiConsentState();
  setAiStatus("已撤回 AI 授权。字幕阅读、笔记和视频跳转仍可使用。", false);
}

async function clearCurrentVideoAiData() {
  if (!currentVideo) return;
  await clearAiRecoveryCache();
  const videoMarker = `:${currentVideo.bvid || "unknown"}:${currentVideo.cid || "unknown"}`;
  const stored = await chrome.storage.local.get(null);
  const keys = Object.keys(stored).filter((key) =>
    key.includes(videoMarker) &&
    !key.startsWith("timelineNotes:") &&
    !key.startsWith("transcriptNameCorrectionsV1:")
  );
  if (keys.length) await chrome.storage.local.remove(keys);
  currentOverview = null;
  currentClipRadar = null;
  currentRemix = null;
  elements.overviewOutput.hidden = true;
  elements.clipsOutput.hidden = true;
  elements.remixOutput.hidden = true;
  elements.followupOutput.hidden = true;
  elements.generateOverviewButton.textContent = "生成内容地图";
  elements.generateClipsButton.textContent = "生成知识切片";
  elements.generateFollowupButton.textContent = "生成延伸探索";
  setAiStatus("已清除当前视频的 AI 结果缓存，灵感笔记已保留。", false);
}

async function clearAllLocalData() {
  if (!window.confirm("将删除历史图片和视频、生成的字幕、AI 缓存、灵感笔记、授权状态和本机设置。确定继续吗？")) {
    return;
  }
  bailianSubtitleJob?.abort();
  bailianKeyOperation?.abort();
  elements.bailianKeyInput.value = "";
  await chrome.storage.local.clear();
  await chrome.storage.session.remove(BAILIAN_KEY_STORAGE);
  const subtitleCleanup = await chrome.runtime.sendMessage({ type: "CLEAR_BAILIAN_SUBTITLES" }).catch(() => null);
  const subtitlesCleared = subtitleCleanup?.ok === true;
  await clearAiRecoveryCache();
  await chrome.runtime.sendMessage({ type: "PUBLISH_CANCEL_ALL" });
  await PublishStore.clear();
  await MediaHistoryStore.clear();
  await chrome.runtime.sendMessage({ type: "CLEAR_DEEPSEEK_KEY" });
  notes = [];
  renderNotes();
  await updateAiConsentState();
  await loadDeepSeekKeyStatus();
  await loadBailianKeyStatus();
  setAiStatus(subtitlesCleared ? "已清除插件保存在本机浏览器中的全部数据。" : "本地字幕缓存清除失败，请重试。", !subtitlesCleared);
  await loadWorkspaceData();
}

async function loadDeepSeekKeyStatus() {
  const response = await chrome.runtime.sendMessage({
    type: "GET_DEEPSEEK_KEY_STATUS"
  });
  if (!response?.ok) {
    elements.deepseekKeyStatus.textContent =
      response?.error?.message || "无法读取 DeepSeek Key 状态。";
    elements.deepseekKeyStatus.classList.add("error");
    return;
  }
  elements.deepseekKeyStatus.classList.remove("error", "success");
  elements.clearDeepseekKeyButton.hidden = !response.configured;
  elements.deepseekKeyRemember.checked = response.storage === "local";
  await loadAiStatus();
  if (response.configured) {
    elements.deepseekKeyStatus.textContent =
      `已保存 ${response.masked}`;
    elements.deepseekKeyStatus.classList.add("success");
  } else {
    elements.deepseekKeyStatus.textContent =
      "";
  }
}

function isMissingKeyError(error) {
  return error?.code === "USER_API_KEY_REQUIRED" || /请先填写自己的 DeepSeek API Key/u.test(String(error?.message || error || ""));
}

function showKeyRequiredDialog() {
  elements.keyRequiredDialogMessage.textContent = "填写个人 DeepSeek API Key 后即可生成，费用由你的账户承担。";
  if (!elements.keyRequiredDialog.open) elements.keyRequiredDialog.showModal();
}

function handleMissingKeyError(error, inlineElement = null) {
  if (!isMissingKeyError(error)) return false;
  if (inlineElement) inlineElement.hidden = true;
  showKeyRequiredDialog(error);
  return true;
}

function closeKeyRequiredDialog() {
  if (elements.keyRequiredDialog.open) elements.keyRequiredDialog.close();
}

function openKeySettingsFromPrompt() {
  closeKeyRequiredDialog();
  openDeepSeekSettings();
}

function openDeepSeekSettings() {
  elements.aiSettings.open = true;
  elements.deepseekSettings.open = true;
  elements.deepseekSettings.scrollIntoView({ behavior: "smooth", block: "nearest" });
  window.setTimeout(() => elements.deepseekKeyInput.focus(), 250);
}

async function testDeepSeekKey() {
  const apiKey = elements.deepseekKeyInput.value.trim();
  if (!apiKey) {
    elements.deepseekKeyStatus.textContent = "请先输入 DeepSeek API Key。";
    elements.deepseekKeyStatus.classList.add("error");
    return;
  }
  elements.testDeepseekKeyButton.disabled = true;
  elements.deepseekKeyStatus.textContent = "正在验证 Key…";
  elements.deepseekKeyStatus.classList.remove("error", "success");
  try {
    const response = await chrome.runtime.sendMessage({
      type: "TEST_DEEPSEEK_KEY",
      apiKey
    });
    if (!response?.ok) throw new Error(response?.error?.message || "Key 验证失败。");
    elements.deepseekKeyStatus.textContent = "验证成功，可保存。";
    elements.deepseekKeyStatus.classList.add("success");
  } catch (error) {
    elements.deepseekKeyStatus.textContent = error.message;
    elements.deepseekKeyStatus.classList.add("error");
  } finally {
    elements.testDeepseekKeyButton.disabled = false;
  }
}

async function saveDeepSeekKey(event) {
  event.preventDefault();
  const apiKey = elements.deepseekKeyInput.value.trim();
  elements.saveDeepseekKeyButton.disabled = true;
  try {
    const tested = await chrome.runtime.sendMessage({
      type: "TEST_DEEPSEEK_KEY",
      apiKey
    });
    if (!tested?.ok) throw new Error(tested?.error?.message || "Key 验证失败。");
    const response = await chrome.runtime.sendMessage({
      type: "SAVE_DEEPSEEK_KEY",
      apiKey,
      remember: elements.deepseekKeyRemember.checked
    });
    if (!response?.ok) throw new Error(response?.error?.message || "Key 保存失败。");
    elements.deepseekKeyInput.value = "";
    await loadDeepSeekKeyStatus();
  } catch (error) {
    elements.deepseekKeyStatus.textContent = error.message;
    elements.deepseekKeyStatus.classList.add("error");
  } finally {
    elements.saveDeepseekKeyButton.disabled = false;
  }
}

async function clearDeepSeekKey() {
  const response = await chrome.runtime.sendMessage({
    type: "CLEAR_DEEPSEEK_KEY"
  });
  if (!response?.ok) {
    elements.deepseekKeyStatus.textContent =
      response?.error?.message || "Key 删除失败。";
    elements.deepseekKeyStatus.classList.add("error");
    return;
  }
  elements.deepseekKeyInput.value = "";
  await loadDeepSeekKeyStatus();
}

function setBailianKeyStatus(message, isError = false) {
  elements.bailianKeyStatus.textContent = message;
  elements.bailianKeyStatus.classList.toggle("error", isError);
}

async function loadBailianKeyStatus() {
  try {
    const { apiKey, remember } = await readBailianKey();
    bailianKeyConfigured = Boolean(apiKey);
    elements.bailianKeyInput.placeholder = bailianKeyConfigured ? "留空以沿用已保存的 Key" : "粘贴 sk- 开头的完整密钥";
    elements.bailianKeyRemember.checked = remember;
    elements.clearBailianKeyButton.hidden = !bailianKeyConfigured;
    setBailianKeyStatus(apiKey ? `已保存 sk-••••${apiKey.slice(-4)}` : "");
  } catch {
    setBailianKeyStatus("无法读取百炼 Key 状态。", true);
  }
  updateAiConfigState();
}

function readBailianKeyField() {
  try {
    return parseBailianApiKey(elements.bailianKeyInput.value, bailianKeyConfigured);
  } catch (error) {
    setBailianKeyStatus(error.message, true);
    elements.bailianKeyInput.focus();
    return null;
  }
}

function updateBailianControls() {
  const busy = Boolean(bailianSubtitleJob || bailianKeyOperation);
  elements.bailianKeyInput.disabled = busy;
  elements.bailianKeyRemember.disabled = busy;
  elements.testBailianKeyButton.disabled = busy;
  elements.saveBailianKeyButton.disabled = busy;
  elements.clearBailianKeyButton.disabled = busy;
  elements.bailianGenerateButton.disabled = busy;
  elements.bailianSubtitleActions.hidden = !missingSubtitleVideo && !bailianSubtitleJob;
  document.querySelector("#bailian-cost").textContent = VideoMindCosts.formatBailianEstimate(
    missingSubtitleVideo?.duration, missingSubtitleVideo?.pageCount > 1
  );
}

async function configureBailianKey(save) {
  if (bailianKeyOperation || bailianSubtitleJob) return;
  const enteredKey = readBailianKeyField();
  if (enteredKey === null) return;

  const operation = new AbortController();
  bailianKeyOperation = operation;
  updateBailianControls();
  setBailianKeyStatus("正在验证 Key…");
  try {
    const allowed = await chrome.permissions.request({ origins: [`${BAILIAN_ASR_ORIGIN}/*`] });
    operation.signal.throwIfAborted();
    if (!allowed) throw new Error("请允许访问阿里云百炼以验证 Key。");
    const apiKey = enteredKey || parseBailianApiKey((await readBailianKey()).apiKey);
    operation.signal.throwIfAborted();
    await verifyBailianKey(apiKey, operation.signal);
    operation.signal.throwIfAborted();
    if (save) {
      await saveBailianKey(apiKey, elements.bailianKeyRemember.checked);
      elements.bailianKeyInput.value = "";
      await loadBailianKeyStatus();
    } else {
      setBailianKeyStatus(enteredKey ? "验证成功，可保存。" : "已保存的 Key 验证成功。");
    }
  } catch (error) {
    if (!operation.signal.aborted) setBailianKeyStatus(error.message, true);
  } finally {
    bailianKeyOperation = null;
    updateBailianControls();
  }
}

async function deleteBailianKey() {
  try {
    await Promise.all([chrome.storage.session, chrome.storage.local].map((area) => area.remove(BAILIAN_KEY_STORAGE)));
    elements.bailianKeyInput.value = "";
    await loadBailianKeyStatus();
  } catch {
    setBailianKeyStatus("百炼 Key 删除失败，请重试。", true);
  }
}

async function syncPlaybackState() {
  if (!currentVideo) return;
  if (Date.now() - lastPlaybackPushAt < 2500) return;
  try {
    const response = await chrome.runtime.sendMessage({ type: "GET_PLAYBACK_STATE" });
    if (!response?.ok) return;
    currentPlaybackSeconds = Math.max(0, Number(response.seconds) || 0);
    const label = formatTime(currentPlaybackSeconds);
    elements.currentTime.textContent = label;
    highlightCurrentSegment(currentPlaybackSeconds);
    maybeLoopClipPreview(currentPlaybackSeconds);
  } catch {
    // 播放器切换或页面加载期间，下一个轮询周期会自动重试。
  }
}

async function loadAiStatus() {
  try {
    const response = await chrome.runtime.sendMessage({ type: "GET_AI_STATUS" });
    aiAvailable = response?.available === true;
    aiModelName = response?.model || "云端模型";
    setAiStatus("", false);
  } catch (error) {
    aiAvailable = false;
    setAiStatus(`无法读取 DeepSeek 配置：${error.message}`, true);
  }
  updateAiConfigState();
}

function updateAiConfigState() {
  const configuredCount = Number(aiAvailable) + Number(bailianKeyConfigured);
  elements.aiConfigState.textContent = configuredCount ? `已配置 ${configuredCount}/2` : "未配置";
  elements.aiConfigState.classList.toggle("configured", configuredCount > 0);
  elements.deepseekProviderState.hidden = !aiAvailable;
  elements.bailianProviderState.hidden = !bailianKeyConfigured;
  const transcriptUnavailable = transcriptSegments.length === 0;
  elements.generateOverviewButton.disabled = transcriptUnavailable;
  elements.generateClipsButton.disabled = transcriptUnavailable;
  elements.createCustomCollageButton.disabled = transcriptUnavailable;
  elements.createCustomVideoButton.disabled = transcriptUnavailable;
  elements.generateRemixButton.disabled = transcriptUnavailable;
  elements.askButton.disabled = transcriptUnavailable;
  elements.generateFollowupButton.disabled = transcriptUnavailable;
}

function hasIdentifiedInterviewees() {
  return (Array.isArray(currentOverview?.interviewees)
    ? currentOverview.interviewees
    : []).some((person) => String(person?.name || "").trim().length >= 2);
}

async function applyIdentifiedPeople(people = {}, persist = true) {
  const interviewees = Array.isArray(people.interviewees)
    ? people.interviewees.filter((person) => String(person?.name || "").trim())
    : [];
  if (!interviewees.length && people.contentType !== "knowledge") return false;
  const interviewers = Array.isArray(people.interviewers)
    ? people.interviewers.filter((person) => String(person?.name || "").trim())
    : [];
  currentOverview = {
    ...(currentOverview || {}),
    contentType: people.contentType || "interview",
    topics: people.topics || currentOverview?.topics || [],
    interviewers,
    interviewees
  };
  updateRemixGuestOptions(currentOverview);
  updateAiConfigState();
  if (persist && currentVideo) {
    await chrome.storage.local.set({
      [videoStorageKey("identifiedPeopleV1")]: { contentType: currentOverview.contentType, topics: currentOverview.topics, interviewers, interviewees }
    });
  }
  return true;
}

async function loadTranscript() {
  missingSubtitleVideo = null;
  updateBailianControls();
  setLoading(
    "正在检测字幕",
    "正在复用当前 Bilibili 登录态读取中文字幕轨。"
  );
  resetTranscript();

  let response;
  try {
    response = await chrome.runtime.sendMessage({
      type: "LOAD_TRANSCRIPT"
    });
  } catch (error) {
    showError({
      code: "EXTENSION_MESSAGE_FAILED",
      message: error.message
    });
    return;
  }

  if (!response?.ok) {
    showTranscriptLoadError(response?.error);
    return;
  }

  await renderLoadedTranscript(response);
}

function showTranscriptLoadError(error) {
  missingSubtitleVideo = error?.details?.missingSubtitleVideo || null;
  updateBailianControls();
  showError(error);
  if (missingSubtitleVideo && error.code === "AI_SUBTITLE_NOT_FOUND") {
    elements.statusTitle.textContent = "当前视频没有站内字幕";
  }
}

async function generateBailianSubtitles() {
  if (!missingSubtitleVideo || bailianSubtitleJob || bailianKeyOperation) return;
  const enteredKey = readBailianKeyField();
  if (enteredKey === null) return;

  const video = missingSubtitleVideo;
  const job = new AbortController();
  bailianSubtitleJob = job;
  updateBailianControls();
  setLoading(formatBailianWait(null), "正在准备音轨…");
  elements.status.classList.add("bailian-loading");
  elements.bailianCancelButton.disabled = false;
  elements.bailianChunksCompleted.hidden = true;
  elements.bailianWaitActions.hidden = false;
  elements.status.scrollIntoView({ block: "nearest" });

  let waitTimer;
  try {
    const permitted = await chrome.permissions.request({ origins: [
      `${BAILIAN_ASR_ORIGIN}/*`, "https://*.bilivideo.com/*", "https://*.bilivideo.cn/*"
    ] });
    job.signal.throwIfAborted();
    if (!permitted) throw new Error("需要允许访问 Bilibili 音轨和阿里云百炼才能生成字幕。");

    const prepared = await chrome.runtime.sendMessage({ type: "PREPARE_BAILIAN_SUBTITLES", video });
    job.signal.throwIfAborted();
    if (!prepared?.ok) {
      showTranscriptLoadError(prepared?.error);
      return;
    }

    let transcript = prepared.transcript;
    if (!transcript) {
      const apiKey = enteredKey || parseBailianApiKey((await readBailianKey()).apiKey);
      job.signal.throwIfAborted();
      const audio = await decodeBilibiliAudio(prepared.audioUrls, job.signal);
      if (audio.duration + 3 < prepared.video.duration) {
        throw new Error("当前视频的音轨不完整，请确认能播放完整视频后重试。");
      }
      const transcribeStartedAt = performance.now();
      let estimatedFinishAt = null;
      let lastCompleted = -1;
      const updateWait = () => {
        if (estimatedFinishAt === null) return;
        const label = formatBailianWait(estimatedFinishAt - performance.now());
        if (elements.statusTitle.textContent !== label) elements.statusTitle.textContent = label;
      };
      elements.bailianChunksCompleted.hidden = false;
      waitTimer = window.setInterval(updateWait, 1000);
      const segments = await transcribeBilibiliAudio(audio, apiKey, job.signal, ({ completed, count, activeChunks }) => {
        const processingLabel = formatBailianActiveChunks(activeChunks);
        if (elements.statusMessage.textContent !== processingLabel) elements.statusMessage.textContent = processingLabel;
        if (completed === lastCompleted) return;

        lastCompleted = completed;
        elements.bailianChunksCompleted.textContent = `已生成 ${completed} / ${count} 段`;
        if (completed === count) {
          estimatedFinishAt = null;
          elements.statusTitle.textContent = "正在整理字幕";
          return;
        }
        const now = performance.now();
        const remaining = estimateBailianRemainingMs(now - transcribeStartedAt, completed, count);
        if (remaining !== null) {
          // A slower response should not push the displayed countdown back up.
          estimatedFinishAt = Math.min(estimatedFinishAt ?? Infinity, now + remaining);
          updateWait();
        }
      });
      job.signal.throwIfAborted();
      elements.bailianCancelButton.disabled = true;
      transcript = await chrome.runtime.sendMessage({ type: "SAVE_BAILIAN_SUBTITLES", video: prepared.video, segments });
      if (!transcript?.ok) {
        showTranscriptLoadError(transcript?.error);
        return;
      }
    }

    missingSubtitleVideo = null;
    elements.bailianKeyInput.value = "";
    await loadBailianKeyStatus();
    await renderLoadedTranscript(transcript);
    elements.aiSettings.open = false;
  } catch (error) {
    showError({
      code: job.signal.aborted ? "BAILIAN_SUBTITLE_CANCELLED" : "BAILIAN_SUBTITLE_ERROR",
      message: job.signal.aborted ? "可以重新点击「用百炼生成字幕」。" : error.message
    });
  } finally {
    window.clearInterval(waitTimer);
    elements.bailianWaitActions.hidden = true;
    bailianSubtitleJob = null;
    updateBailianControls();
  }
}

async function renderLoadedTranscript(response) {
  currentPageTabId = response.page.tabId;
  currentVideo = response.video;
  rawSubtitleSegments = response.segments;
  await loadTranscriptCorrections();
  const appliedCorrections = rebuildCorrectedTranscript();
  elements.pageSummary.textContent =
    response.video.pageCount > 1
      ? `第 ${response.video.page}/${response.video.pageCount} 集`
      : "当前视频";
  elements.videoTitle.textContent = response.video.title;
  elements.trackLabel.textContent = response.track.label;
  elements.segmentCount.textContent =
    `${transcriptSegments.length} 段 · ${rawSubtitleSegments.length} 句`;
  elements.videoInfo.hidden = false;
  elements.toolbar.hidden = false;
  elements.transcriptCorrection.hidden = false;
  elements.workspaceTabs.hidden = false;
  updateAiConfigState();

  renderTranscript(transcriptSegments);
  renderTranscriptCorrections();
  if (transcriptCorrections.length) {
    showTranscriptCorrectionStatus(
      `已应用 ${transcriptCorrections.length} 条修正，共替换 ${appliedCorrections} 处。`,
      false
    );
  }
  await loadWorkspaceData();
  await syncPlaybackState();
  initializeCustomClipRange();
  elements.status.hidden = true;
  elements.reloadButton.disabled = false;

  setAiStatus("", false);
}

async function loadTranscriptCorrections() {
  const key = videoStorageKey("transcriptNameCorrectionsV1");
  const stored = await chrome.storage.local.get(key);
  transcriptCorrections = (Array.isArray(stored[key]) ? stored[key] : [])
    .map((correction) => ({
      from: String(correction?.from || "").trim(),
      to: String(correction?.to || "").trim()
    }))
    .filter((correction) =>
      correction.from && correction.to && correction.from !== correction.to
    );
}

function rebuildCorrectedTranscript() {
  const corrected = TranscriptUtils.applyTranscriptCorrections(
    rawSubtitleSegments,
    transcriptCorrections
  );
  transcriptSegments = TranscriptUtils.mergeInterviewTurns(corrected.segments);
  chrome.runtime.sendMessage({
    type: "SET_CORRECTED_TRANSCRIPT",
    payload: { video: currentVideo, segments: corrected.segments }
  }).catch(() => {});
  return corrected.replacementCount;
}

async function saveTranscriptCorrection(event) {
  event.preventDefault();
  const from = elements.transcriptWrongName.value.replace(/\s+/gu, "").trim();
  const to = elements.transcriptCorrectName.value.replace(/\s+/gu, "").trim();
  if (from.length < 2 || to.length < 2) {
    showTranscriptCorrectionStatus("姓名至少需要 2 个字符。", true);
    return;
  }
  if (from === to) {
    showTranscriptCorrectionStatus("错误姓名和正确姓名不能相同。", true);
    return;
  }
  const currentTranscript = TranscriptUtils.applyTranscriptCorrections(
    rawSubtitleSegments,
    transcriptCorrections
  ).segments;
  const occurrences = currentTranscript.reduce((count, segment) =>
    count + (String(segment.text || "").split(from).length - 1), 0);
  if (!occurrences) {
    showTranscriptCorrectionStatus(`当前稿本中没有找到“${from}”。`, true);
    return;
  }

  transcriptCorrections = [
    ...transcriptCorrections.filter((correction) => correction.from !== from),
    { from, to }
  ];
  await chrome.storage.local.set({
    [videoStorageKey("transcriptNameCorrectionsV1")]: transcriptCorrections
  });
  const replacementCount = rebuildCorrectedTranscript();
  renderTranscript(transcriptSegments);
  renderTranscriptCorrections();
  elements.transcriptWrongName.value = "";
  elements.transcriptCorrectName.value = "";
  await notifyGeneratedContentAfterTranscriptEdit();
  showTranscriptCorrectionStatus(
    `已将“${from}”改为“${to}”，当前稿本共替换 ${replacementCount} 处；已有 AI 内容已保留，可按需重新生成。`,
    false
  );
}

function renderTranscriptCorrections() {
  elements.transcriptCorrectionList.replaceChildren();
  for (const [index, correction] of transcriptCorrections.entries()) {
    const item = document.createElement("div");
    item.className = "transcript-correction-item";
    const text = document.createElement("span");
    text.textContent = `${correction.from} → ${correction.to}`;
    const remove = document.createElement("button");
    remove.type = "button";
    remove.textContent = "撤销";
    remove.addEventListener("click", () => removeTranscriptCorrection(index));
    item.append(text, remove);
    elements.transcriptCorrectionList.append(item);
  }
}

async function removeTranscriptCorrection(index) {
  const removed = transcriptCorrections[index];
  if (!removed) return;
  transcriptCorrections.splice(index, 1);
  await chrome.storage.local.set({
    [videoStorageKey("transcriptNameCorrectionsV1")]: transcriptCorrections
  });
  const replacementCount = rebuildCorrectedTranscript();
  renderTranscript(transcriptSegments);
  renderTranscriptCorrections();
  await notifyGeneratedContentAfterTranscriptEdit();
  showTranscriptCorrectionStatus(
    `已撤销“${removed.from} → ${removed.to}”；当前仍应用 ${replacementCount} 处替换；已有 AI 内容已保留，可按需重新生成。`,
    false
  );
}

function showTranscriptCorrectionStatus(message, isError) {
  elements.transcriptCorrectionStatus.textContent = message;
  elements.transcriptCorrectionStatus.classList.toggle("error", isError);
  elements.transcriptCorrectionStatus.hidden = false;
}

async function notifyGeneratedContentAfterTranscriptEdit() {
  setAiStatus("稿本人名已修改，已有 AI 内容已保留；如需更新，可在对应功能中重新生成。", false);
}

function renderTranscript(segments) {
  const fragment = document.createDocumentFragment();
  renderedSegments = [];

  for (const segment of segments) {
    const node =
      elements.segmentTemplate.content.firstElementChild.cloneNode(true);
    const timestamp = node.querySelector(".timestamp");
    const text = node.querySelector(".segment-text");

    timestamp.textContent = formatTime(segment.from);
    timestamp.dataset.seconds = String(segment.from);
    timestamp.addEventListener("click", (event) => {
      event.stopPropagation();
      seekVideo(segment.from);
    });
    text.textContent = segment.text;
    node.dataset.segmentId = String(segment.id);
    node.dataset.from = String(segment.from);
    node.dataset.to = String(segment.to);
    node.dataset.text = segment.text.toLocaleLowerCase();
    node.addEventListener("mouseup", () => {
      window.setTimeout(() => openSelectedTextInsight(node, segment), 0);
    });

    fragment.append(node);
    renderedSegments.push(node);
  }

  elements.transcript.replaceChildren(fragment);
}

function activateWorkspace(panelId) {
  syncNavigationHierarchy(panelId);
  workspaceScrollPositions.set(activeWorkspacePanelId, window.scrollY);
  const targetScroll = workspaceScrollPositions.get(panelId) || 0;
  activeWorkspacePanelId = panelId;
  if (panelId !== "clips-panel") stopClipPreview();
  for (const button of elements.workspaceTabButtons) {
    button.classList.toggle("active", button.dataset.panel === panelId);
  }
  for (const panel of elements.workspacePanels) {
    panel.hidden = panel.id !== panelId;
  }
  window.requestAnimationFrame(() => {
    const maximumScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
    window.scrollTo({ top: Math.min(targetScroll, maximumScroll), behavior: "auto" });
    updateBackToTopButton();
  });
}

function updateBackToTopButton() {
  const transcriptActive = !document.querySelector("#transcript-panel")?.hidden;
  elements.backToTopButton.hidden = !transcriptActive || window.scrollY < 360;
}

function videoStorageKey(prefix, suffix = "") {
  const videoKey = `${currentVideo?.bvid || "unknown"}:${currentVideo?.cid || "unknown"}`;
  return `${prefix}:${videoKey}${suffix ? `:${suffix}` : ""}`;
}

function transcriptForAi() {
  return transcriptSegments.map((segment) => ({
    id: segment.id,
    from: segment.from,
    to: segment.to,
    text: segment.text
  }));
}

async function loadWorkspaceData() {
  const overviewKey = videoStorageKey("contentMapV8");
  const identifiedPeopleKey = videoStorageKey("identifiedPeopleV1");
  const notesKey = videoStorageKey("timelineNotes");
  const followupKey = videoStorageKey("followupV5");
  const clipsKey = videoStorageKey("contentValueRadarV8");
  const clipFavoritesKey = videoStorageKey("contentValueFavoritesV2");
  const stored = await chrome.storage.local.get([
    overviewKey, identifiedPeopleKey, notesKey, followupKey, clipsKey, clipFavoritesKey
  ]);
  notes = Array.isArray(stored[notesKey]) ? stored[notesKey] : [];
  renderNotes();
  if (stored[overviewKey] && isRenderableContentMap(stored[overviewKey])) {
    renderOverview(stored[overviewKey]);
    elements.generateOverviewButton.textContent = "重新生成内容地图";
  } else if (stored[overviewKey]) {
    await chrome.storage.local.remove(overviewKey);
  }
  if (currentOverview?.contentType !== "knowledge" && !hasIdentifiedInterviewees() && stored[identifiedPeopleKey]) {
    await applyIdentifiedPeople(stored[identifiedPeopleKey], false);
  }
  await loadSelectedRemix();
  if (stored[followupKey]) {
    renderFollowup(stored[followupKey]);
    elements.generateFollowupButton.textContent = "重新生成延伸探索";
  }
  favoriteClipIds = new Set(Array.isArray(stored[clipFavoritesKey])
    ? stored[clipFavoritesKey]
    : []);
  if (stored[clipsKey] && isRenderableClipRadar(stored[clipsKey])) {
    renderClipCandidates(stored[clipsKey]);
    elements.generateClipsButton.textContent = "重新生成知识切片";
  } else if (stored[clipsKey]) {
    await chrome.storage.local.remove(clipsKey);
  }
}

async function generateOverview() {
  if (!(await ensureAiConsent())) return;
  setModuleBusy("overview", true);
  try {
    const response = await sendRecoverableAiRequest({
      type: "GENERATE_OVERVIEW",
      payload: {
        video: currentVideo,
        segments: transcriptForAi()
      }
    });
    if (!response?.ok) {
      throw new Error(response?.error?.message || "内容地图生成失败。");
    }
    renderOverview(response.overview);
    await completeModuleProgress("overview");
    await chrome.storage.local.set({
      [videoStorageKey("contentMapV8")]: response.overview
    });
    await loadSelectedRemix();
    elements.generateOverviewButton.textContent = "重新生成内容地图";
  } catch (error) {
    if (handleMissingKeyError(error, elements.overviewError)) return;
    showAiModuleError("overview", elements.overviewError, error, generateOverview);
    elements.overviewError.hidden = false;
  } finally {
    setModuleBusy("overview", false);
  }
}

async function correctOverview(event) {
  event.preventDefault();
  if (!currentVideo || !currentOverview) return;
  if (!(await ensureAiConsent())) return;
  const feedback = elements.overviewCorrectionInput.value.trim();
  if (feedback.length < 4) {
    elements.overviewCorrectionStatus.textContent =
      "请更具体地说明需要核实的问题。";
    elements.overviewCorrectionStatus.classList.add("error");
    elements.overviewCorrectionStatus.hidden = false;
    return;
  }
  elements.overviewCorrectionButton.disabled = true;
  elements.overviewCorrectionButton.textContent = "正在核实…";
  elements.overviewCorrectionStatus.textContent =
    "AI 正在对照视频标题、原声文稿和联网证据判断反馈是否成立。";
  elements.overviewCorrectionStatus.classList.remove("error");
  elements.overviewCorrectionStatus.hidden = false;
  setModuleBusy("correction", true);
  try {
    const response = await sendRecoverableAiRequest({
      type: "CORRECT_OVERVIEW",
      payload: {
        video: currentVideo,
        segments: transcriptForAi(),
        overview: currentOverview,
        feedback
      }
    });
    if (!response?.ok) {
      throw new Error(response?.error?.message || "AI 纠错失败。");
    }
    await completeModuleProgress("correction");
    if (response.corrected !== true) {
      elements.overviewCorrectionStatus.textContent =
        `暂未修改：${response.explanation || "没有足够证据支持这项反馈。"}`;
      return;
    }
    renderOverview(response.overview);
    await chrome.storage.local.set({
      [videoStorageKey("contentMapV8")]: response.overview
    });
    await loadSelectedRemix();
    elements.overviewCorrectionInput.value = "";
    elements.overviewCorrectionStatus.textContent =
      `已核实并修正：${response.explanation || "问题成立。"}`;
  } catch (error) {
    if (handleMissingKeyError(error, elements.overviewCorrectionStatus)) return;
    showAiModuleError("correction", elements.overviewCorrectionStatus, error, () => correctOverview({ preventDefault() {} }));
    elements.overviewCorrectionStatus.classList.add("error");
  } finally {
    setModuleBusy("correction", false);
    elements.overviewCorrectionButton.disabled = false;
    elements.overviewCorrectionButton.textContent = "核实并修正";
    elements.overviewCorrectionStatus.hidden = elements.keyRequiredDialog.open;
  }
}

function isRenderableContentMap(overview) {
  if (!overview || typeof overview !== "object") return false;
  const chapters = Array.isArray(overview.chapters) ? overview.chapters : [];
  const fragments = Array.isArray(overview.thoughtFragments)
    ? overview.thoughtFragments
    : [];
  return (
    String(overview.oneLiner || "").trim().length >= 12 &&
    String(overview.summary || "").trim().length >= 80 &&
    chapters.filter((chapter) =>
      String(chapter?.title || "").trim() &&
      String(chapter?.content || "").trim()
    ).length >= 4 &&
    fragments.filter((fragment) =>
      String(fragment?.statement || "").trim().length >= 18
    ).length >= 3
  );
}

function renderOverview(overview) {
  if (!isRenderableContentMap(overview)) {
    throw new Error("内容地图结果不完整，未保存空结果。请重新生成。");
  }
  currentOverview = overview;
  elements.overviewOneLiner.textContent = overview.oneLiner || "";
  elements.overviewSummary.textContent = overview.summary || "";
  const coverUrl = safeImageUrl(currentVideo?.cover);
  elements.overviewCover.hidden = !coverUrl;
  if (coverUrl) {
    elements.overviewCover.src = coverUrl;
    elements.overviewCover.referrerPolicy = "no-referrer";
  } else {
    elements.overviewCover.removeAttribute("src");
  }
  const knowledge = overview.contentType === "knowledge";
  document.querySelector("#overview-people-details").hidden = knowledge;
  document.querySelector('[data-map-section="life"]').textContent = knowledge ? "知识路径" : "人物轨迹";
  document.querySelector("#path-heading").textContent = knowledge ? "知识路径" : "人物轨迹";
  document.querySelector("#path-description").textContent = knowledge ? "从概念到原理与应用，按理解顺序回看。" : "按人物生命阶段梳理重要事件与转折。";
  document.querySelector("#path-stamp").textContent = knowledge ? "KNOWLEDGE PATH" : "LIFE PATH";
  renderPeopleGroup(elements.overviewInterviewers, overview.interviewers, "采访者");
  renderPeopleGroup(elements.overviewInterviewees, overview.interviewees, "被采访者");
  updateRemixGuestOptions(overview);
  elements.overviewChapters.replaceChildren();
  for (const chapter of Array.isArray(overview.chapters) ? overview.chapters : []) {
    const card = document.createElement("article");
    card.className = "chapter-card";
    const heading = document.createElement("div");
    heading.className = "chapter-heading";
    const title = document.createElement("h3");
    title.textContent = chapter.title || "未命名章节";
    const time = document.createElement("button");
    time.className = "chapter-time";
    time.type = "button";
    time.textContent = `${formatTime(chapter.from)} →`;
    time.addEventListener("click", () => seekVideo(Number(chapter.from) || 0));
    heading.append(title, time);
    const content = document.createElement("p");
    content.className = "chapter-content";
    content.textContent = chapter.content || mergeLegacyChapterText(chapter);
    const insight = document.createElement("p");
    insight.className = "chapter-insight";
    insight.textContent = chapter.insight || chapter.summary || summarizeChapterFallback(content.textContent);
    card.append(heading, insight, content);
    elements.overviewChapters.append(card);
  }
  if (knowledge) renderKnowledgePath(overview.knowledgePath);
  else renderLifePaths(overview.lifeTrajectories);
  renderThoughtFragments(overview.thoughtFragments || overview.takeaways);
  elements.overviewError.hidden = true;
  elements.overviewOutput.hidden = false;
  updateAiConfigState();
}

function summarizeChapterFallback(content) {
  const text = String(content || "").trim();
  const sentence = text.split(/(?<=[。！？])/u).find(Boolean) || text;
  return sentence.slice(0, 72);
}

function renderKnowledgePath(steps) {
  const validSteps = Array.isArray(steps) ? steps.filter((step) => step?.title && step?.explanation) : [];
  if (!validSteps.length) {
    const empty = document.createElement("p");
    empty.className = "life-path-empty";
    empty.textContent = "暂无知识路径节点。";
    elements.overviewLifePaths.replaceChildren(empty);
    return;
  }

  const tree = document.createElement("div");
  tree.className = "knowledge-tree";
  const root = document.createElement("p");
  root.className = "knowledge-tree-root";
  root.textContent = currentVideo?.title?.trim() || "知识路径";
  const branches = document.createElement("ol");
  branches.className = "knowledge-tree-branches";
  branches.setAttribute("role", "list");

  for (const [index, step] of validSteps.entries()) {
    const branch = document.createElement("li");
    const number = document.createElement("span");
    number.className = "knowledge-tree-number";
    number.setAttribute("aria-hidden", "true");
    number.textContent = String(index + 1);
    const node = document.createElement("article");
    node.className = "chapter-card knowledge-tree-node";
    const title = document.createElement("h4");
    title.textContent = step.title;
    const content = document.createElement("p");
    content.textContent = step.explanation;
    node.append(title, content);
    const seconds = Number(step.from ?? NaN);
    if (Number.isFinite(seconds) && seconds >= 0) {
      const jump = document.createElement("button");
      jump.className = "chapter-time knowledge-path-time";
      jump.type = "button";
      const time = formatTime(seconds);
      jump.textContent = `${time} →`;
      jump.setAttribute("aria-label", `跳转到 ${time}`);
      jump.addEventListener("click", () => seekVideo(seconds));
      node.append(jump);
    }
    branch.append(number, node);
    branches.append(branch);
  }
  tree.append(root, branches);
  elements.overviewLifePaths.replaceChildren(tree);
}

function renderLifePaths(trajectories) {
  elements.overviewLifePaths.replaceChildren();
  const intervieweeNames = new Set(
    (Array.isArray(currentOverview?.interviewees)
      ? currentOverview.interviewees
      : [])
      .map((person) => String(person?.name || "").replace(/\s+/gu, "").trim())
      .filter(Boolean)
  );
  const seenNames = new Set();
  const validTrajectories = (Array.isArray(trajectories) ? trajectories : [])
    .filter((trajectory) => {
      const name = String(trajectory?.personName || "")
        .replace(/\s+/gu, "")
        .trim();
      if (
        !name ||
        !intervieweeNames.has(name) ||
        seenNames.has(name) ||
        !Array.isArray(trajectory?.events) ||
        !trajectory.events.length
      ) return false;
      seenNames.add(name);
      return true;
    });
  if (!validTrajectories.length) {
    const empty = document.createElement("p");
    empty.className = "life-path-empty";
    empty.textContent = "本期访谈没有提供足够信息来构成可靠的人物轨迹。";
    elements.overviewLifePaths.append(empty);
    return;
  }
  for (const trajectory of validTrajectories) {
    const article = document.createElement("article");
    article.className = "life-path";
    const header = document.createElement("header");
    header.className = "life-path-header";
    const title = document.createElement("h4");
    title.textContent = trajectory.personName || "人物轨迹";
    const overview = document.createElement("p");
    overview.textContent = trajectory.overview || "";
    header.append(title, overview);
    const events = document.createElement("ol");
    events.className = "life-events";
    article.append(header, events);
    for (const event of trajectory.events) {
      const item = document.createElement("li");
      item.className = `life-event${event.turningPoint ? " turning-point" : ""}`;
      const eventTitle = document.createElement("h5");
      eventTitle.textContent = event.title || "重要经历";
      const description = document.createElement("p");
      description.textContent = event.description || "";
      const displayPeriod = displayLifePeriod(event.period);
      if (displayPeriod) {
        const period = document.createElement("span");
        period.className = "life-period";
        period.textContent = displayPeriod;
        item.append(period);
      }
      item.append(eventTitle, description);
      const mentionedAt = Number(event.mentionedAt);
      if (Number.isFinite(mentionedAt) && mentionedAt >= 0) {
        const jump = document.createElement("button");
        jump.className = "life-event-time";
        jump.type = "button";
        jump.textContent = `访谈提及 ${formatTime(mentionedAt)} →`;
        jump.addEventListener("click", () => seekVideo(mentionedAt));
        item.append(jump);
      }
      events.append(item);
    }
    elements.overviewLifePaths.append(article);
  }
}

function displayLifePeriod(value) {
  return ContentUtils.normalizeLifePeriod(value);
}

function renderThoughtFragments(fragments) {
  elements.overviewThoughtFragments.replaceChildren();
  const validFragments = (Array.isArray(fragments) ? fragments : [])
    .filter((fragment) => typeof fragment === "string"
      ? fragment.trim()
      : fragment?.statement?.trim());
  if (!validFragments.length) {
    const empty = document.createElement("p");
    empty.className = "life-path-empty";
    empty.textContent = "暂时没有提炼出能够脱离人物与语境独立成立的观点。";
    elements.overviewThoughtFragments.append(empty);
    return;
  }
  for (const fragment of validFragments) {
    const card = document.createElement("article");
    card.className = "thought-fragment";
    const mark = document.createElement("span");
    mark.className = "thought-fragment-mark";
    mark.textContent = "“";
    const text = document.createElement("p");
    text.textContent = typeof fragment === "string"
      ? fragment
      : fragment?.statement || "";
    const lens = document.createElement("span");
    lens.className = "thought-fragment-lens";
    lens.textContent = typeof fragment === "object" && fragment?.lens
      ? fragment.lens
      : "独立观点";
    card.append(mark, text, lens);
    elements.overviewThoughtFragments.append(card);
  }
}

function openCustomClipDialog() {
  if (!elements.customClipStart.value || !elements.customClipEnd.value) {
    initializeCustomClipRange();
  }
  elements.customClipStatus.hidden = true;
  if (!elements.customClipDialog.open) elements.customClipDialog.showModal();
}

function initializeCustomClipRange() {
  if (!transcriptSegments.length) return;
  const duration = Number(currentVideo?.duration) ||
    Number(correctedSubtitleSegments().at(-1)?.to) || 0;
  const start = Math.min(Math.max(0, currentPlaybackSeconds), Math.max(0, duration - 1));
  const end = Math.min(duration || start + 60, start + 60);
  elements.customClipStart.value = formatTime(start);
  elements.customClipEnd.value = formatTime(Math.max(start + 1, end));
  elements.customClipStatus.hidden = true;
}

function setCustomClipBoundary(boundary) {
  const input = boundary === "start" ? elements.customClipStart : elements.customClipEnd;
  input.value = formatTime(currentPlaybackSeconds);
  elements.customClipStatus.hidden = true;
}

function parseClipTime(value) {
  const text = String(value || "").trim();
  if (!text) return Number.NaN;
  if (/^\d+(?:\.\d+)?$/u.test(text)) return Number(text);
  const parts = text.split(":");
  if (parts.length < 2 || parts.length > 3 || parts.some((part) => !/^\d+(?:\.\d+)?$/u.test(part))) {
    return Number.NaN;
  }
  const numbers = parts.map(Number);
  const seconds = numbers.pop();
  const minutes = numbers.pop() || 0;
  const hours = numbers.pop() || 0;
  if (minutes >= 60 || seconds >= 60) return Number.NaN;
  return hours * 3600 + minutes * 60 + seconds;
}

function readCustomClip({ requireSubtitles = false, minimumDuration = null, maximumDuration = null } = {}) {
  const from = parseClipTime(elements.customClipStart.value);
  const to = parseClipTime(elements.customClipEnd.value);
  const duration = Number(currentVideo?.duration) ||
    Number(correctedSubtitleSegments().at(-1)?.to) || 0;
  let error = "";
  if (!Number.isFinite(from) || !Number.isFinite(to)) {
    error = "请输入正确的开始和结束时间。";
  } else if (from < 0 || to > duration + 1) {
    error = `时间需要位于视频范围 00:00:00–${formatTime(duration)} 内。`;
  } else if (to <= from) {
    error = "结束时间需要晚于开始时间。";
  } else if (Number.isFinite(minimumDuration) && to - from < minimumDuration) {
    error = `视频切片至少需要 ${Math.round(minimumDuration)} 秒。`;
  } else if (Number.isFinite(maximumDuration) && to - from > maximumDuration) {
    error = `视频切片最多支持 ${Math.round(maximumDuration)} 秒。`;
  } else if (requireSubtitles && !CollageUtils.segmentsInRange(correctedSubtitleSegments(), from, to).length) {
    error = "这个区间没有可用字幕，请扩大时间范围。";
  }
  if (error) {
    elements.customClipStatus.textContent = error;
    elements.customClipStatus.hidden = false;
    return null;
  }
  elements.customClipStatus.hidden = true;
  return {
    id: `custom-${Math.round(from)}-${Math.round(to)}`,
    from,
    to,
    type: "自定义片段",
    title: `自定义片段 ${formatTime(from)}–${formatTime(to)}`,
    quote: "",
    copyRecommendation: "",
    valueScore: 0
  };
}

function createCustomCollage() {
  const clip = readCustomClip({ requireSubtitles: true });
  if (!clip) return;
  if (elements.customClipDialog.open) elements.customClipDialog.close();
  openCollageEditor(clip);
}

function createCustomVideoClip() {
  const clip = readCustomClip();
  if (!clip) return;
  if (elements.customClipDialog.open) elements.customClipDialog.close();
  openVideoClipRecorder(clip);
}

async function generateClipCandidates() {
  if (!currentVideo) return;
  if (!(await ensureAiConsent())) return;
  stopClipPreview();
  setModuleBusy("clips", true);
  try {
    const response = await sendRecoverableAiRequest({
      type: "GENERATE_CLIP_CANDIDATES",
      payload: {
        video: currentVideo,
        segments: transcriptForAi()
      }
    });
    if (!response?.ok) {
      throw new Error(response?.error?.message || "知识切片生成失败。");
    }
    renderClipCandidates(response.clips);
    await completeModuleProgress("clips");
    await chrome.storage.local.set({
      [videoStorageKey("contentValueRadarV8")]: response.clips
    });
    elements.generateClipsButton.textContent = "重新生成知识切片";
  } catch (error) {
    if (handleMissingKeyError(error, elements.clipsError)) return;
    showAiModuleError("clips", elements.clipsError, error, generateClipCandidates);
    elements.clipsError.hidden = false;
  } finally {
    setModuleBusy("clips", false);
  }
}

function isRenderableClipRadar(result) {
  return (
    result &&
    typeof result === "object" &&
    String(result.intro || "").trim().length >= 12 &&
    Array.isArray(result.clips) &&
    result.clips.filter((clip) =>
      Number(clip?.to) - Number(clip?.from) >= 30 &&
      Number(clip?.to) - Number(clip?.from) <= 60 &&
      String(clip?.title || "").trim() &&
      String(clip?.quote || "").trim() &&
      String(clip?.copyRecommendation || clip?.whyRecommended || "").trim()
    ).length >= 1
  );
}

function renderClipCandidates(result) {
  if (!isRenderableClipRadar(result)) {
    throw new Error("知识切片结果不完整，未保存空结果。请重新生成。");
  }
  currentClipRadar = result;
  elements.clipsIntro.textContent = result?.intro || "";
  activeClipFilter = "全部";
  for (const button of elements.clipFilterButtons) {
    button.classList.toggle("active", button.dataset.clipFilter === activeClipFilter);
  }
  renderFilteredClipCards();
  elements.clipsError.hidden = true;
  elements.clipsOutput.hidden = false;
}

function setClipFilter(filter) {
  activeClipFilter = filter || "全部";
  for (const button of elements.clipFilterButtons) {
    button.classList.toggle("active", button.dataset.clipFilter === activeClipFilter);
  }
  stopClipPreview();
  renderFilteredClipCards();
}

function renderFilteredClipCards() {
  elements.clipsItems.replaceChildren();
  const clips = [...(Array.isArray(currentClipRadar?.clips) ? currentClipRadar.clips : [])]
    .filter((clip) => activeClipFilter === "全部" || clip.type === activeClipFilter)
    .sort((a, b) => Number(b.valueScore) - Number(a.valueScore) || Number(a.from) - Number(b.from));
  for (const clip of clips) {
    elements.clipsItems.append(createClipCard(clip));
  }
  if (!clips.length) {
    const empty = document.createElement("p");
    empty.className = "empty-state clips-empty";
    empty.textContent = "本期没有识别到这一类型的知识片段。";
    elements.clipsItems.append(empty);
  }
}

function createClipCard(clip) {
  const card = document.createElement("article");
  card.className = "clip-card";
  card.dataset.clipId = clip.id;

  const range = document.createElement("button");
  range.className = "clip-range";
  range.type = "button";
  range.textContent = `${formatTime(clip.from)} – ${formatTime(clip.to)}`;
  range.title = "跳转到片段开头";
  range.addEventListener("click", () => {
    stopClipPreview();
    seekVideo(Number(clip.from) || 0);
  });

  const title = document.createElement("h3");
  title.textContent = clip.title || "未命名片段";

  const heading = document.createElement("div");
  heading.className = "clip-card-heading";
  heading.append(title, range);

  const originalLabel = document.createElement("strong");
  originalLabel.className = "clip-copy-label";
  originalLabel.textContent = "原文";
  const quote = document.createElement("blockquote");
  quote.className = "clip-quote";
  quote.textContent = clip.quote ? `“${conciseClipQuote(clip.quote)}”` : "";

  const copyLabel = document.createElement("strong");
  copyLabel.className = "clip-copy-label";
  copyLabel.textContent = "文案推荐";
  const reason = document.createElement("p");
  reason.className = "clip-reason";
  reason.textContent = clip.copyRecommendation || clip.whyRecommended || "";

  const actions = document.createElement("div");
  actions.className = "clip-actions";
  const collageButton = document.createElement("button");
  collageButton.type = "button";
  collageButton.className = "clip-collage-button";
  collageButton.textContent = "制作字幕拼图";
  collageButton.addEventListener("click", () => openCollageEditor(clip));
  const videoButton = document.createElement("button");
  videoButton.type = "button";
  videoButton.className = "clip-video-button";
  videoButton.textContent = "制作视频切片";
  videoButton.addEventListener("click", () => openVideoClipRecorder(clip));
  actions.append(collageButton, videoButton);
  card.append(heading, originalLabel, quote, copyLabel, reason, actions);
  const collageCost = document.createElement("p");
  collageCost.className = "ai-cost";
  collageCost.textContent = `字幕超过 5 句时，AI 选句 ${VideoMindCosts.formatEstimate("collage")}`;
  card.append(collageCost);
  return card;
}

function conciseClipQuote(value, maximumLength = 60) {
  const text = String(value || "").replace(/^[“”"]+|[“”"]+$/gu, "").replace(/\s+/gu, " ").trim();
  if (text.length <= maximumLength) return text;
  const window = text.slice(0, maximumLength);
  const punctuationIndex = Math.max(
    window.lastIndexOf("。"),
    window.lastIndexOf("！"),
    window.lastIndexOf("？"),
    window.lastIndexOf("；")
  );
  const excerpt = punctuationIndex >= 20 ? window.slice(0, punctuationIndex + 1) : window;
  return `${excerpt.replace(/[，、；：\s]+$/gu, "")}…`;
}

function correctedSubtitleSegments() {
  return TranscriptUtils.applyTranscriptCorrections(
    rawSubtitleSegments,
    transcriptCorrections
  ).segments;
}

function openCollageEditor(clip) {
  stopClipPreview();
  releaseCollageDraft();
  const subtitles = CollageUtils.segmentsInRange(
    correctedSubtitleSegments(),
    clip.from,
    clip.to
  );
  if (subtitles.length < 1) {
    elements.clipsError.textContent = "该片段内没有可用字幕，暂时无法制作拼图。";
    elements.clipsError.hidden = false;
    return;
  }
  const defaults = subtitles.length <= 5 ? subtitles : [];
  collageDraft = {
    clip,
    subtitles,
    selectedIds: new Set(defaults.map((segment) => String(segment.id))),
    coverId: String(defaults[0]?.id ?? subtitles[0].id),
    items: [],
    selectedItemId: null,
    selectedImageId: null,
    adjustmentIds: new Set(),
    coverHeight: 640,
    objectUrls: new Set(),
    selectionRevision: 0, selectingWithAi: false
  };
  collagePreparedSegmentId = null;
  initializePublishCopy("collage", clip);
  elements.collageTitle.textContent = clip.title || "制作字幕拼图";
  elements.collageRange.textContent = `${formatTime(clip.from)} – ${formatTime(clip.to)}`;
  elements.collageWorkspace.hidden = true;
  elements.collageSelection.hidden = false;
  elements.collageCoverHeight.value = "640";
  elements.collageCoverHeightOutput.value = "640";
  setCollageStatus("");
  renderCollageSubtitleSelection();
  if (!elements.collageDialog.open) elements.collageDialog.showModal();
  document.querySelector("#retry-collage-ai-selection").hidden = true;
  document.querySelector("#collage-ai-cost").hidden = subtitles.length <= 5;
  document.querySelector("#collage-ai-selection-status").textContent = subtitles.length <= 5 ? `该区间共 ${subtitles.length} 句，已全部选择；可手动调整。` : "AI 正在选择适合拼图的五句原文，也可直接手动选择。";
  if (subtitles.length > 5) selectCollageSubtitlesWithAi();
}

document.querySelector("#retry-collage-ai-selection").addEventListener("click", () => {
  aiRetryModules.add("collageSelection");
  selectCollageSubtitlesWithAi();
});
async function selectCollageSubtitlesWithAi() {
  const draft = collageDraft;
  if (!draft || draft.selectingWithAi) return;
  draft.selectingWithAi = true;
  const revision = draft.selectionRevision;
  const status = document.querySelector("#collage-ai-selection-status");
  const retry = document.querySelector("#retry-collage-ai-selection");
  retry.hidden = true;
  try {
    if (!(await ensureAiConsent())) { if (collageDraft === draft) { status.textContent = "尚未启用 AI，请手动选择字幕，或完成设置后重试。"; retry.hidden = false; } return; }
    if (collageDraft !== draft || !elements.collageDialog.open) return;
    status.textContent = "AI 正在选择适合拼图的五句原文，也可直接手动选择。";
    const response = await sendRecoverableAiRequest({ type: "SELECT_COLLAGE_SUBTITLES", payload: { title: draft.clip.title, segments: draft.subtitles } });
    if (collageDraft !== draft || !elements.collageDialog.open) return;
    if (draft.selectionRevision !== revision || !elements.collageWorkspace.hidden) {
      status.textContent = "已保留你的手动选择，AI 结果未覆盖。"; return;
    }
    draft.selectedIds = new Set(response.selectedIds);
    draft.coverId = response.selectedIds[0] || "";
    renderCollageSubtitleSelection();
    status.textContent = "AI 已选择五句原文，按时间排列；可手动修改或选择封面。";
  } catch (error) {
    if (collageDraft === draft) { status.textContent = `AI 选句未完成：${error.message} 可手动选择或重试。`; retry.hidden = false; }
  } finally { draft.selectingWithAi = false; }
}

function renderCollageSubtitleSelection() {
  if (!collageDraft) return;
  elements.collageSubtitleList.replaceChildren();
  for (const segment of collageDraft.subtitles) {
    const id = String(segment.id);
    const row = document.createElement("div");
    row.className = "collage-subtitle-option";
    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = collageDraft.selectedIds.has(id);
    checkbox.disabled = !checkbox.checked && collageDraft.selectedIds.size >= 10;
    checkbox.setAttribute("aria-label", `选择 ${formatTime(segment.from)} 的字幕`);
    checkbox.addEventListener("change", () => {
      collageDraft.selectionRevision++;
      if (checkbox.checked) collageDraft.selectedIds.add(id);
      else collageDraft.selectedIds.delete(id);
      if (!collageDraft.selectedIds.has(collageDraft.coverId)) {
        collageDraft.coverId = [...collageDraft.selectedIds][0] || "";
      }
      renderCollageSubtitleSelection();
    });
    const copy = document.createElement("div");
    copy.className = "collage-subtitle-copy";
    const time = document.createElement("strong");
    time.textContent = formatTime(segment.from);
    const text = document.createElement("p");
    text.textContent = segment.text;
    const coverLabel = document.createElement("label");
    coverLabel.className = "collage-cover-choice";
    const cover = document.createElement("input");
    cover.type = "radio";
    cover.name = "collage-cover";
    cover.checked = collageDraft.coverId === id;
    cover.disabled = !checkbox.checked;
    cover.addEventListener("change", () => {
      collageDraft.selectionRevision++;
      collageDraft.coverId = id;
      renderCollageSubtitleSelection();
    });
    coverLabel.append(cover, document.createTextNode("作为顶部完整画面"));
    copy.append(time, text, coverLabel);
    row.append(checkbox, copy);
    elements.collageSubtitleList.append(row);
  }
  elements.collageSelectionCount.textContent = `${collageDraft.selectedIds.size}/10`;
  const selectableIds = collageDraft.subtitles.slice(0, 10).map((segment) => String(segment.id));
  const allSelected = selectableIds.length > 0 &&
    selectableIds.every((id) => collageDraft.selectedIds.has(id));
  elements.selectAllCollageSubtitlesButton.textContent = allSelected
    ? "取消全选"
    : collageDraft.subtitles.length > 10
      ? "全选前 10 句"
      : "一键全选";
  elements.prepareCollageButton.disabled = collageDraft.selectedIds.size < 1;
}

function toggleAllCollageSubtitles() {
  if (!collageDraft) return;
  collageDraft.selectionRevision++;
  const selectableIds = collageDraft.subtitles.slice(0, 10).map((segment) => String(segment.id));
  const allSelected = selectableIds.length > 0 &&
    selectableIds.every((id) => collageDraft.selectedIds.has(id));
  collageDraft.selectedIds = allSelected ? new Set() : new Set(selectableIds);
  if (!collageDraft.selectedIds.has(collageDraft.coverId)) {
    collageDraft.coverId = selectableIds[0] || "";
  }
  renderCollageSubtitleSelection();
}

function prepareCollageWorkspace() {
  if (!collageDraft || collageDraft.selectedIds.size < 1) return;
  const existing = new Map(collageDraft.items.map((item) => [item.segmentId, item]));
  const selected = collageDraft.subtitles.filter((segment) =>
    collageDraft.selectedIds.has(String(segment.id))
  );
  const coverIndex = selected.findIndex((segment) => String(segment.id) === collageDraft.coverId);
  if (coverIndex > 0) selected.unshift(selected.splice(coverIndex, 1)[0]);
  const retainedIds = new Set(selected.map((segment) => String(segment.id)));
  for (const oldItem of collageDraft.items) {
    if (!retainedIds.has(oldItem.segmentId)) clearCollageItemImages(oldItem, { render: false });
    else for (const image of collageItemImages(oldItem).slice(2)) clearCollageImage(oldItem, image.id, { render: false });
  }
  collageDraft.items = selected.map((segment, index) => {
    const segmentId = String(segment.id);
    const existingItem = existing.get(segmentId);
    return existingItem ? {
      ...existingItem,
      images: Array.isArray(existingItem.images) ? existingItem.images.slice(0, 2) : []
    } : {
      segmentId,
      from: segment.from,
      to: segment.to,
      text: segment.text,
      role: index === 0 ? "cover" : "strip",
      images: []
    };
  }).map((item, index) => ({
    ...item,
    role: index === 0 ? "cover" : "strip"
  }));
  collageDraft.selectedItemId = collageDraft.items[0]?.segmentId || null;
  const retainedImageIds = new Set(collageDraft.items.flatMap((item) =>
    item.images.map((image) => image.id)
  ));
  collageDraft.adjustmentIds = new Set(
    [...collageDraft.adjustmentIds].filter((id) => retainedImageIds.has(id))
  );
  if (!retainedImageIds.has(collageDraft.selectedImageId)) {
    collageDraft.selectedImageId = collageDraft.items.flatMap((item) => item.images)[0]?.id || null;
  }
  if (!collageDraft.adjustmentIds.size && collageDraft.selectedImageId) {
    collageDraft.adjustmentIds.add(collageDraft.selectedImageId);
  }
  elements.collageSelection.hidden = true;
  elements.collageWorkspace.hidden = false;
  renderCollageCaptureList();
  syncCollageAdjustmentControls();
  renderCollageCanvas();
}

function showCollageSelection() {
  if (!collageDraft) return;
  elements.collageWorkspace.hidden = true;
  elements.collageSelection.hidden = false;
  renderCollageSubtitleSelection();
}

function collageItemImages(item) {
  if (!item) return [];
  if (!Array.isArray(item.images)) item.images = [];
  return item.images;
}

function collageCanvasEntries() {
  if (!collageDraft) return [];
  return collageDraft.items.flatMap((item) => {
    const images = collageItemImages(item);
    return images.length
      ? images.map((image) => ({ item, image }))
      : [{ item, image: null }];
  });
}

function renderCollageCaptureList() {
  if (!collageDraft) return;
  elements.collageCaptureList.replaceChildren();
  for (const [index, item] of collageDraft.items.entries()) {
    const images = collageItemImages(item);
    const row = document.createElement("article");
    row.className = "collage-capture-item";
    row.classList.toggle("selected", images.some((image) =>
      collageDraft.adjustmentIds.has(image.id)
    ));

    const thumbnails = document.createElement("div");
    thumbnails.className = "collage-thumbnails";
    if (images.length) {
      for (const [imageIndex, image] of images.entries()) {
        const thumbnail = document.createElement("div");
        thumbnail.className = "collage-thumbnail-item";
        thumbnail.classList.toggle("selected", collageDraft.adjustmentIds.has(image.id));

        const selectButton = document.createElement("button");
        selectButton.type = "button";
        selectButton.className = "collage-thumbnail-select";
        selectButton.title = `选择第 ${imageIndex + 1} 张画面`;
        const preview = document.createElement("img");
        preview.className = "collage-thumb";
        preview.src = image.url;
        preview.alt = `第 ${imageIndex + 1} 张画面`;
        selectButton.append(preview);
        selectButton.addEventListener("click", () => selectCollageImage(image.id));

        const controls = document.createElement("div");
        controls.className = "collage-thumbnail-controls";
        const syncLabel = document.createElement("label");
        const syncCheckbox = document.createElement("input");
        syncCheckbox.type = "checkbox";
        syncCheckbox.checked = collageDraft.adjustmentIds.has(image.id);
        syncCheckbox.addEventListener("change", () => {
          if (syncCheckbox.checked) collageDraft.adjustmentIds.add(image.id);
          else collageDraft.adjustmentIds.delete(image.id);
          collageDraft.selectedItemId = item.segmentId;
          collageDraft.selectedImageId = image.id;
          renderCollageCaptureList();
          syncCollageAdjustmentControls();
          renderCollageCanvas();
        });
        syncLabel.append(syncCheckbox, document.createTextNode("同步"));
        const remove = document.createElement("button");
        remove.type = "button";
        remove.title = `删除第 ${imageIndex + 1} 张画面`;
        remove.textContent = "×";
        remove.addEventListener("click", () => clearCollageImage(item, image.id));
        controls.append(syncLabel, remove);
        thumbnail.append(selectButton, controls);
        thumbnails.append(thumbnail);
      }
    } else {
      const placeholder = document.createElement("div");
      placeholder.className = "collage-thumb collage-thumb-placeholder";
      placeholder.textContent = String(index + 1).padStart(2, "0");
      thumbnails.append(placeholder);
    }

    const copy = document.createElement("div");
    copy.className = "collage-capture-copy";
    const time = document.createElement("strong");
    time.textContent = `${item.role === "cover" ? "完整封面字幕" : `字幕 ${index + 1}`} · ${formatTime(item.from)} · ${images.length}/2 张`;
    const text = document.createElement("p");
    text.textContent = item.text;
    const actions = document.createElement("div");
    actions.className = "collage-capture-actions";
    const locate = document.createElement("button");
    locate.type = "button";
    locate.textContent = "定位并播放";
    locate.addEventListener("click", (event) => {
      event.stopPropagation();
      prepareCollageFrame(item);
    });
    const capture = document.createElement("button");
    capture.type = "button";
    capture.textContent = `截取画面（${images.length}/2）`;
    capture.disabled = collagePreparedSegmentId !== item.segmentId || images.length >= 2;
    capture.title = images.length >= 2
      ? "每句字幕最多添加 2 张画面"
      : capture.disabled ? "请先定位并确认播放器画面" : "截取当前可见视频画面";
    capture.addEventListener("click", (event) => {
      event.stopPropagation();
      captureCollageFrame(item);
    });
    const upload = document.createElement("button");
    upload.type = "button";
    upload.textContent = "上传图片";
    upload.disabled = images.length >= 2;
    const fileInput = document.createElement("input");
    fileInput.type = "file";
    fileInput.accept = "image/png,image/jpeg,image/webp";
    fileInput.multiple = true;
    fileInput.hidden = true;
    fileInput.addEventListener("cancel", event => event.stopPropagation());
    fileInput.addEventListener("change", () => {
      if (!fileInput.files?.length) return;
      const remaining = 2 - collageItemImages(item).length;
      for (const file of [...(fileInput.files || [])].slice(0, remaining)) {
        setCollageItemFile(item, file, "upload", { render: false });
      }
      fileInput.value = "";
      renderCollageCaptureList();
      syncCollageAdjustmentControls();
      renderCollageCanvas();
    });
    upload.addEventListener("click", (event) => {
      event.stopPropagation();
      collageDraft.selectedItemId = item.segmentId;
      fileInput.click();
    });
    actions.append(locate, capture, upload);
    if (images.length) {
      const clear = document.createElement("button");
      clear.type = "button";
      clear.textContent = "清空本句";
      clear.addEventListener("click", () => clearCollageItemImages(item));
      actions.append(clear);
    }
    actions.append(fileInput);
    copy.append(time, text, actions);
    row.append(thumbnails, copy);
    elements.collageCaptureList.append(row);
  }
  const completed = collageDraft.items.filter((item) => collageItemImages(item).length).length;
  const imageCount = collageDraft.items.reduce((total, item) => total + collageItemImages(item).length, 0);
  elements.collageCaptureCount.textContent = `${completed}/${collageDraft.items.length} 句 · ${imageCount} 张`;
  elements.clearCollageImagesButton.disabled = imageCount === 0;
  elements.downloadCollageButton.disabled = completed !== collageDraft.items.length;
}

async function prepareCollageFrame(item) {
  if (!collageDraft) return;
  collageDraft.selectedItemId = item.segmentId;
  collagePreparedSegmentId = null;
  renderCollageCaptureList();
  setCollageStatus(`正在定位到 ${formatTime(item.from)}…`);
  const duration = Math.max(0, Number(item.to) - Number(item.from));
  const seconds = Number(item.from) + Math.min(0.4, duration / 3);
  try {
    const response = await chrome.runtime.sendMessage({
      type: "PREPARE_COLLAGE_FRAME",
      seconds
    });
    if (!response?.ok) throw new Error(response?.error?.message || "无法定位视频画面。");
    collagePreparedSegmentId = item.segmentId;
    setCollageStatus("播放器已定位并继续播放。可在不同画面连续点击截取，最多 2 张。");
  } catch (error) {
    setCollageStatus(error.message || "无法定位视频画面。", true);
  }
  renderCollageCaptureList();
}

async function captureCollageFrame(item) {
  if (!collageDraft || collagePreparedSegmentId !== item.segmentId || collageItemImages(item).length >= 2) return;
  const draft = collageDraft;
  if (!(await confirmCaptureDanmaku("collage")) || collageDraft !== draft) return;
  collageDraft.selectedItemId = item.segmentId;
  renderCollageCaptureList();
  setCollageStatus("正在截取当前可见画面…");
  try {
    let response = await chrome.runtime.sendMessage({ type: "CAPTURE_VIDEO_FRAME" });
    if (!response?.ok) throw new Error(response?.error?.message || "截图失败。");
    const blob = await cropCapturedVideoFrame(response.dataUrl, response.context);
    setCollageItemFile(item, blob, "capture");
    const imageCount = collageItemImages(item).length;
    setCollageStatus(imageCount >= 2
      ? "本句已截取 2 张画面，可继续下一句或调整图片。"
      : `本句已截取第 ${imageCount} 张画面；视频仍在播放，可等待下一个画面继续截取。`);
    if (response.context?.danmakuWarning) setCollageStatus(response.context.danmakuWarning);
  } catch (error) {
    setCollageStatus(`${error.message || "截图失败。"} 可改用上传或粘贴图片。`, true);
  }
}

async function cropCapturedVideoFrame(dataUrl, context = {}) {
  const image = await loadCollageImage(dataUrl, false);
  const viewportWidth = Math.max(1, Number(context.viewportWidth) || image.naturalWidth);
  const viewportHeight = Math.max(1, Number(context.viewportHeight) || image.naturalHeight);
  const rect = context.videoRect || {};
  const scaleX = image.naturalWidth / viewportWidth;
  const scaleY = image.naturalHeight / viewportHeight;
  const sx = Math.max(0, Math.round((Number(rect.left) || 0) * scaleX));
  const sy = Math.max(0, Math.round((Number(rect.top) || 0) * scaleY));
  const width = Math.min(image.naturalWidth - sx, Math.max(1, Math.round((Number(rect.width) || viewportWidth) * scaleX)));
  const height = Math.min(image.naturalHeight - sy, Math.max(1, Math.round((Number(rect.height) || viewportHeight) * scaleY)));
  if (width < 160 || height < 90) throw new Error("没有识别到完整播放器区域。");
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  canvas.getContext("2d").drawImage(image, sx, sy, width, height, 0, 0, width, height);
  return await new Promise((resolve, reject) => canvas.toBlob(
    (blob) => blob ? resolve(blob) : reject(new Error("视频画面裁剪失败。")),
    "image/jpeg",
    0.9
  ));
}

function setCollageItemFile(item, file, source, { render = true } = {}) {
  if (!collageDraft || !item || !file?.type?.startsWith("image/")) {
    setCollageStatus("请选择 PNG、JPG 或 WebP 图片。", true);
    return null;
  }
  const images = collageItemImages(item);
  if (images.length >= 2) {
    setCollageStatus("每句字幕最多添加 2 张画面。", true);
    return null;
  }
  const image = {
    id: `collage-image-${Date.now()}-${collageImageSequence += 1}`,
    url: URL.createObjectURL(file),
    source,
    subtitle: { enabled: collageDraft.overlayDefault === true, text: item.text, style: "classic", size: 36, x: .5, y: .8 },
    scale: 1,
    positionY: item === collageDraft.items[0] && images.length === 0 ? 0.5 : 1
  };
  images.push(image);
  collageDraft.objectUrls.add(image.url);
  collageDraft.selectedItemId = item.segmentId;
  collageDraft.selectedImageId = image.id;
  collageDraft.adjustmentIds = new Set([image.id]);
  if (images.length >= 2) collagePreparedSegmentId = null;
  if (!render) return image;
  renderCollageCaptureList();
  syncCollageAdjustmentControls();
  renderCollageCanvas();
  return image;
}

function clearCollageImage(item, imageId, { render = true } = {}) {
  if (!collageDraft || !item) return;
  const wasCover = allCollageImages()[0]?.image.id === imageId;
  const images = collageItemImages(item);
  const index = images.findIndex((image) => image.id === imageId);
  if (index < 0) return;
  const [image] = images.splice(index, 1);
  URL.revokeObjectURL(image.url);
  collageDraft.objectUrls.delete(image.url);
  collageImagePromises.delete(image.url);
  collageDraft.adjustmentIds.delete(image.id);
  if (wasCover && allCollageImages()[0]?.image) {
    allCollageImages()[0].image.positionY = 0.5;
  }
  if (collageDraft.selectedImageId === image.id) {
    collageDraft.selectedImageId = allCollageImages()[0]?.image.id || null;
  }
  if (!collageDraft.adjustmentIds.size && collageDraft.selectedImageId) {
    collageDraft.adjustmentIds.add(collageDraft.selectedImageId);
  }
  if (!render) return;
  renderCollageCaptureList();
  syncCollageAdjustmentControls();
  renderCollageCanvas();
  setCollageStatus("已删除这张临时截图并释放内存。");
}

function clearCollageItemImages(item, { render = true } = {}) {
  for (const image of [...collageItemImages(item)]) {
    clearCollageImage(item, image.id, { render: false });
  }
  if (!render) return;
  renderCollageCaptureList();
  syncCollageAdjustmentControls();
  renderCollageCanvas();
  setCollageStatus("已清空本句的临时截图并释放内存。");
}

function clearAllCollageImages() {
  if (!collageDraft?.items.some((item) => collageItemImages(item).length)) return;
  if (!window.confirm("清空当前拼图中的全部临时截图？已下载的 PNG 不会被删除。")) return;
  document.querySelector("#collage-publish-status").replaceChildren();
  for (const item of collageDraft.items) clearCollageItemImages(item, { render: false });
  collagePreparedSegmentId = null;
  renderCollageCaptureList();
  syncCollageAdjustmentControls();
  renderCollageCanvas();
  setCollageStatus("已清空全部临时截图并释放内存。");
}

function handleCollagePaste(event) {
  if (!collageDraft || !elements.collageDialog.open || elements.collageWorkspace.hidden) return;
  const item = selectedCollageItem();
  const imageItem = [...(event.clipboardData?.items || [])]
    .find((entry) => entry.type.startsWith("image/"));
  const file = imageItem?.getAsFile();
  if (!item || !file) return;
  event.preventDefault();
  if (setCollageItemFile(item, file, "paste")) {
    setCollageStatus(`已将剪贴板图片添加为本句第 ${collageItemImages(item).length} 张画面。`);
  }
}

function allCollageImages() {
  return collageDraft?.items.flatMap((item) =>
    collageItemImages(item).map((image) => ({ item, image }))
  ) || [];
}

function selectCollageImage(imageId, { preserveSelection = false } = {}) {
  if (!collageDraft) return;
  const selected = allCollageImages().find(({ image }) => image.id === imageId);
  if (!selected) return;
  collageDraft.selectedItemId = selected.item.segmentId;
  collageDraft.selectedImageId = imageId;
  if (!preserveSelection) collageDraft.adjustmentIds = new Set([imageId]);
  else collageDraft.adjustmentIds.add(imageId);
  renderCollageCaptureList();
  syncCollageAdjustmentControls();
  renderCollageCanvas();
}

function selectedCollageItem() {
  return collageDraft?.items.find((item) => item.segmentId === collageDraft.selectedItemId) || null;
}

function selectedCollageImage() {
  return allCollageImages().find(({ image }) => image.id === collageDraft?.selectedImageId) || null;
}

function selectedCollageAdjustmentImages() {
  if (!collageDraft) return [];
  return allCollageImages().filter(({ image }) => collageDraft.adjustmentIds.has(image.id));
}

function selectAllCollageStrips() {
  if (!collageDraft) return;
  const allImages = allCollageImages();
  const selection = allImages.slice(1).length ? allImages.slice(1) : allImages;
  const allSelected = selection.length > 0 && selection.every(({ image }) => collageDraft.adjustmentIds.has(image.id));
  collageDraft.adjustmentIds = new Set(allSelected ? [] : selection.map(({ image }) => image.id));
  collageDraft.selectedImageId = selection[0]?.image.id || null;
  collageDraft.selectedItemId = selection[0]?.item.segmentId || null;
  renderCollageCaptureList();
  syncCollageAdjustmentControls();
  renderCollageCanvas();
}

function syncCollageAdjustmentControls() {
  const selected = selectedCollageImage();
  syncSubtitleOverlayControls(selected);
  const selectedCount = selectedCollageAdjustmentImages().length;
  const disabled = !selected || selectedCount === 0;
  const all = allCollageImages();
  const strips = all.slice(1).length ? all.slice(1) : all;
  const allSelected = strips.length > 0 && strips.every(({ image }) => collageDraft.adjustmentIds.has(image.id));
  elements.selectAllCollageStripsButton.textContent = allSelected ? "取消全部字幕图" : "选择全部字幕图";
  elements.selectAllCollageStripsButton.setAttribute("aria-pressed", String(allSelected));
  elements.collageScale.disabled = disabled;
  elements.collageOffset.disabled = disabled;
  elements.resetCollageImageButton.disabled = disabled;
  const coverImageId = allCollageImages()[0]?.image.id;
  elements.collageSelectedLabel.textContent = selected && selectedCount > 0
    ? selectedCount > 1
      ? `已选 ${selectedCount} 张图片同步调整`
      : `${selected.image.id === coverImageId ? "完整封面" : "字幕窄图"} · ${formatTime(selected.item.from)}`
    : "请选择一张图片";
  elements.collageScale.value = String(Math.round((selected?.image.scale || 1) * 100));
  const positionY = Number.isFinite(selected?.image.positionY)
    ? selected.image.positionY
    : selected?.image.id === coverImageId ? 0.5 : 1;
  elements.collageOffset.value = String(Math.round(positionY * 100));
  elements.collageScaleOutput.value = `${elements.collageScale.value}%`;
  elements.collageOffsetOutput.value = formatCollageVerticalPosition(positionY);
}

function updateSelectedCollageImage() {
  const selectedImages = selectedCollageAdjustmentImages();
  if (!selectedImages.length) return;
  const positionY = Number(elements.collageOffset.value) / 100;
  for (const { image } of selectedImages) {
    image.scale = Number(elements.collageScale.value) / 100;
    image.positionY = positionY;
  }
  elements.collageScaleOutput.value = `${elements.collageScale.value}%`;
  elements.collageOffsetOutput.value = formatCollageVerticalPosition(positionY);
  renderCollageCanvas();
}

function formatCollageVerticalPosition(positionY) {
  const percent = Math.round(Math.min(1, Math.max(0, Number(positionY) || 0)) * 100);
  if (percent <= 5) return "顶部";
  if (percent >= 95) return "底部";
  if (percent >= 45 && percent <= 55) return "居中";
  return `${percent}%`;
}

function resetSelectedCollageImage() {
  const selectedImages = selectedCollageAdjustmentImages();
  if (!selectedImages.length) return;
  const coverImageId = allCollageImages()[0]?.image.id;
  for (const { image } of selectedImages) {
    image.scale = 1;
    image.positionY = image.id === coverImageId ? 0.5 : 1;
  }
  syncCollageAdjustmentControls();
  renderCollageCanvas();
}

function updateCollageCoverHeight() {
  if (!collageDraft) return;
  collageDraft.coverHeight = Number(elements.collageCoverHeight.value) || 640;
  elements.collageCoverHeightOutput.value = String(collageDraft.coverHeight);
  renderCollageCanvas();
}

async function renderCollageCanvas({ includeSelection = true } = {}) {
  if (!collageDraft?.items.length) return;
  const version = ++collageRenderVersion;
  const canvas = elements.collageCanvas;
  const context = canvas.getContext("2d");
  const entries = collageCanvasEntries();
  const layout = CollageUtils.createCollageLayout(
    entries.length,
    collageDraft.coverHeight,
    canvas.width,
    canvas.height
  );
  context.fillStyle = "#111111";
  context.fillRect(0, 0, canvas.width, canvas.height);
  for (const [index, entry] of entries.entries()) {
    const { image: imageData } = entry;
    const box = layout.boxes[index];
    if (imageData?.url) {
      try {
        const image = await loadCollageImage(imageData.url);
        if (version !== collageRenderVersion) return;
        const crop = CollageUtils.calculateImageCrop(
          image.naturalWidth,
          image.naturalHeight,
          box.width,
          box.height,
          {
            scale: imageData.scale,
            offsetY: 0,
            focusY: Number.isFinite(imageData.positionY)
              ? imageData.positionY
              : index === 0 ? 0.5 : 1
          }
        );
        context.drawImage(
          image,
          crop.x,
          crop.y,
          crop.width,
          crop.height,
          box.x + crop.drawX,
          box.y + crop.drawY,
          crop.drawWidth,
          crop.drawHeight
        );
      } catch {
        drawMissingCollageFrame(context, box, index);
      }
    } else {
      drawMissingCollageFrame(context, box, index);
    }
    WorkflowUtils.drawSubtitle(context, box, imageData?.subtitle);
    if (includeSelection && imageData && collageDraft.adjustmentIds.has(imageData.id)) {
      context.save();
      context.strokeStyle = "#00aeec";
      context.lineWidth = imageData.id === collageDraft.selectedImageId ? 7 : 4;
      const inset = context.lineWidth / 2;
      context.strokeRect(box.x + inset, box.y + inset, box.width - context.lineWidth, box.height - context.lineWidth);
      context.restore();
    }
  }
  WorkflowUtils.drawWatermark(context, canvas.width, canvas.height, readWatermarkControls("collage"));
}

function drawMissingCollageFrame(context, box, index) {
  context.fillStyle = index === 0 ? "#23366f" : "#191919";
  context.fillRect(box.x, box.y, box.width, box.height);
  context.fillStyle = "#f2ecd5";
  context.font = "600 28px sans-serif";
  context.textAlign = "center";
  context.textBaseline = "middle";
  context.fillText(`等待添加画面 ${index + 1}`, box.x + box.width / 2, box.y + box.height / 2);
}

function loadCollageImage(url, cache = true) {
  if (cache && collageImagePromises.has(url)) return collageImagePromises.get(url);
  const promise = new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("图片读取失败。"));
    image.src = url;
  });
  if (cache) collageImagePromises.set(url, promise);
  return promise;
}

function selectCollageItemFromCanvas(event) {
  if (!collageDraft?.items.length) return;
  const rect = elements.collageCanvas.getBoundingClientRect();
  const y = (event.clientY - rect.top) * elements.collageCanvas.height / Math.max(1, rect.height);
  const entries = collageCanvasEntries();
  const layout = CollageUtils.createCollageLayout(
    entries.length,
    collageDraft.coverHeight,
    elements.collageCanvas.width,
    elements.collageCanvas.height
  );
  const index = layout.boxes.findIndex((box) => y >= box.y && y < box.y + box.height);
  const entry = entries[index];
  if (entry?.image) selectCollageImage(entry.image.id);
}

async function downloadCollage() {
  if (!collageDraft || collageDraft.items.some((item) => !collageItemImages(item).length)) return;
  elements.downloadCollageButton.disabled = true;
  setCollageStatus("正在生成 1080 × 1440 PNG…");
  await renderCollageCanvas({ includeSelection: false });
  try {
    const blob = await new Promise((resolve, reject) => elements.collageCanvas.toBlob(
      (result) => result ? resolve(result) : reject(new Error("图片生成失败。")),
      "image/png"
    ));
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    const title = String(currentVideo?.title || "VideoMind")
      .replace(/[\\/:*?"<>|]+/gu, "-")
      .slice(0, 48);
    const clipTitle = String(collageDraft.clip?.title || "高光")
      .replace(/[\\/:*?"<>|]+/gu, "-")
      .slice(0, 32);
    link.href = url;
    link.download = `${title}-${clipTitle}-字幕拼图.png`;
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 2000);
    setCollageStatus("PNG 已生成并开始下载。");
  } catch (error) {
    setCollageStatus(error.message || "图片导出失败。", true);
  } finally {
    elements.downloadCollageButton.disabled = false;
    renderCollageCanvas();
  }
}

function setCollageStatus(message, isError = false) {
  elements.collageStatus.textContent = message;
  elements.collageStatus.classList.toggle("error-text", isError);
}

function closeCollageDialog() {
  if (elements.collageDialog.open) elements.collageDialog.close();
  releaseCollageDraft();
}

function releaseCollageDraft() {
  document.querySelector("#collage-publish-status").replaceChildren();
  delete document.querySelector("#collage-publish-status").dataset.pendingAsset;
  for (const url of collageDraft?.objectUrls || []) URL.revokeObjectURL(url);
  collageImagePromises.clear();
  collageDraft = null;
  collagePreparedSegmentId = null;
  collageRenderVersion += 1;
}

function openVideoClipRecorder(clip) {
  stopClipPreview();
  releaseVideoClipDraft({ notifyPage: true });
  const from = Math.max(0, Number(clip?.from) || 0);
  const to = Math.max(0, Number(clip?.to) || 0);
  const duration = to - from;
  videoClipDraft = {
    clip: { ...clip, from, to },
    recordingId: `video-clip-${Date.now()}-${++videoClipSequence}`,
    phase: "ready",
    stream: null,
    recordingStream: null,
    captureVideo: null,
    cropCanvas: null,
    stopCropLoop: null,
    recordingAudioTrack: null,
    recorder: null,
    chunks: [],
    blob: null,
    url: "",
    mimeType: "",
    stopPromise: null,
    finalizing: false
  };
  elements.videoClipName.textContent = clip?.title || "自定义视频切片";
  initializePublishCopy("video", clip);
  elements.videoClipRange.textContent = `${formatTime(from)} – ${formatTime(to)} · ${formatClipDuration(duration)}`;
  elements.videoClipSetup.hidden = false;
  elements.videoClipResult.hidden = true;
  elements.videoClipPreview.removeAttribute("src");
  elements.videoClipPreview.load();
  elements.videoClipPlaybackWarning.hidden = true;
  elements.startVideoClipButton.disabled = duration <= 0;
  setVideoClipStatus("录制将从片段起点开始，并持续到你点击“结束录制”。", false);
  if (!elements.videoClipDialog.open) elements.videoClipDialog.showModal();
  checkVideoClipPlaybackState(videoClipDraft.recordingId);
}

async function checkVideoClipPlaybackState(recordingId) {
  try {
    const response = await chrome.runtime.sendMessage({ type: "GET_PLAYBACK_STATE" });
    if (!videoClipDraft || videoClipDraft.recordingId !== recordingId || !response?.ok) return;
    const muted = response.muted === true || Number(response.volume) <= 0;
    const fullscreen = response.fullscreen === true;
    elements.videoClipPlaybackWarning.hidden = !muted && !fullscreen;
    elements.videoClipPlaybackWarning.textContent = fullscreen
      ? "当前播放器处于全屏状态。请退出全屏后再开始录制。"
      : muted
        ? "当前播放器处于静音状态。请先取消静音，否则录制无法包含有效声音。"
        : "";
  } catch {
    // The recording preflight will surface actionable player errors.
  }
}

async function startVideoClipRecording() {
  const draft = videoClipDraft;
  if (!draft || draft.phase === "requesting" || draft.phase === "recording") return;
  if (!navigator.mediaDevices?.getDisplayMedia || typeof MediaRecorder === "undefined") {
    setVideoClipStatus("当前浏览器不支持标签页共享录制，请更新 Chrome 后重试。", true);
    return;
  }
  clearVideoClipResult(draft);
  draft.phase = "requesting";
  draft.finalizing = false;
  elements.startVideoClipButton.disabled = true;
  setVideoClipStatus("请选择当前 Bilibili 标签页，并确认分享标签页音频…", false);

  let stream;
  try {
    stream = await captureCurrentVideoTab();
    if (!videoClipDraft || videoClipDraft !== draft) {
      for (const track of stream.getTracks()) track.stop();
      return;
    }
    if (!(await confirmCaptureDanmaku("video"))) {
      for (const track of stream.getTracks()) track.stop();
      draft.phase = "ready";
      elements.startVideoClipButton.disabled = false;
      setVideoClipStatus("已取消录制。", false);
      return;
    }
    if (videoClipDraft !== draft) { for (const track of stream.getTracks()) track.stop(); return; }
    const playbackState = await chrome.runtime.sendMessage({ type: "GET_PLAYBACK_STATE" });
    if (!playbackState?.ok) throw new Error(playbackState?.error?.message || "无法读取播放器状态。");
    if (playbackState.fullscreen) {
      throw new Error("请先退出全屏，再使用普通或剧场模式录制。");
    }
    const videoTrack = stream.getVideoTracks()[0];
    if (!videoTrack) throw new Error("浏览器没有返回可录制的标签页画面。");
    const displaySurface = String(videoTrack.getSettings?.().displaySurface || "");
    if (displaySurface && displaySurface !== "browser") {
      throw new Error("请选择“当前标签页”，不要选择窗口或整个屏幕。");
    }
    if (!stream.getAudioTracks().length) {
      throw new Error("没有获得视频声音。请重新开始，并保持“分享标签页音频”开启。");
    }
    draft.stream = stream;
    videoTrack.addEventListener("ended", () => {
      if (videoClipDraft === draft && !draft.finalizing && draft.phase === "recording") {
        finishVideoClipRecording({ completed: false, message: "标签页捕获已提前停止。" });
      }
    }, { once: true });
    prepareCapturedTabAudio(stream, draft);

    const prepared = await chrome.runtime.sendMessage({
      type: "PREPARE_VIDEO_CLIP_RECORDING",
      tabId: currentPageTabId,
      recordingId: draft.recordingId,
      from: draft.clip.from,
      to: draft.clip.to
    });
    if (!prepared?.ok) throw new Error(prepared?.error?.message || "无法定位视频录制区间。");
    if (prepared.muted) {
      throw new Error("播放器当前处于静音状态。请取消静音后重新录制。");
    }

    draft.recordingStream = await createCroppedVideoClipStream(stream, prepared, draft);
    draft.mimeType = chooseVideoClipMimeType();
    const options = {
      videoBitsPerSecond: 4_000_000,
      audioBitsPerSecond: 128_000
    };
    if (draft.mimeType) options.mimeType = draft.mimeType;
    draft.recorder = new MediaRecorder(draft.recordingStream, options);
    draft.mimeType = draft.recorder.mimeType || draft.mimeType || "video/webm";
    draft.chunks = [];
    draft.recorder.addEventListener("dataavailable", (event) => {
      if (event.data?.size) draft.chunks.push(event.data);
    });
    draft.stopPromise = new Promise((resolve) => {
      draft.recorder.addEventListener("stop", resolve, { once: true });
    });
    draft.recorder.addEventListener("error", (event) => {
      failVideoClipRecording(event.error || new Error("浏览器录制器发生错误。"));
    }, { once: true });

    draft.recorder.start(1000);
    draft.phase = "recording";
    const started = await chrome.runtime.sendMessage({
      type: "START_VIDEO_CLIP_PLAYBACK",
      tabId: currentPageTabId,
      recordingId: draft.recordingId
    });
    if (!started?.ok) throw new Error(started?.error?.message || "视频无法开始播放。");
  } catch (error) {
    if (stream && draft.stream !== stream) {
      for (const track of stream.getTracks()) track.stop();
    }
    await failVideoClipRecording(error);
  }
}

async function captureCurrentVideoTab() {
  try {
    return await navigator.mediaDevices.getDisplayMedia({
      preferCurrentTab: true,
      selfBrowserSurface: "include",
      surfaceSwitching: "exclude",
      systemAudio: "exclude",
      audio: {
        suppressLocalAudioPlayback: false
      },
      video: {
        displaySurface: "browser",
        frameRate: { ideal: 30, max: 30 }
      }
    });
  } catch (error) {
    if (error?.name === "NotAllowedError") {
      throw new Error("标签页共享已取消。请重新点击开始录制并选择当前标签页。");
    }
    throw new Error(error?.message || "无法共享当前视频标签页。");
  }
}

function prepareCapturedTabAudio(stream, draft) {
  const audioTrack = stream.getAudioTracks()[0];
  if (!audioTrack) throw new Error("当前标签页没有可用的音频轨道。");
  audioTrack.enabled = true;
  draft.recordingAudioTrack = audioTrack.clone();
  draft.recordingAudioTrack.enabled = true;
}

async function createCroppedVideoClipStream(stream, captureContext, draft) {
  const videoRect = captureContext?.videoRect;
  const viewportWidth = Number(captureContext?.viewportWidth);
  const viewportHeight = Number(captureContext?.viewportHeight);
  if (
    !videoRect || !(videoRect.width > 0) || !(videoRect.height > 0) ||
    !(viewportWidth > 0) || !(viewportHeight > 0)
  ) {
    throw new Error("无法读取播放器画面范围，请刷新页面后重试。");
  }
  const captureVideo = document.createElement("video");
  captureVideo.muted = true;
  captureVideo.playsInline = true;
  captureVideo.style.cssText = "position:fixed;left:0;bottom:0;width:2px;height:2px;opacity:.001;pointer-events:none";
  document.body.append(captureVideo);
  captureVideo.srcObject = stream;
  await captureVideo.play();
  await waitForCaptureVideoReady(captureVideo);

  const sourceWidth = captureVideo.videoWidth;
  const sourceHeight = captureVideo.videoHeight;
  if (!(sourceWidth > 0) || !(sourceHeight > 0)) {
    throw new Error("标签页画面尚未准备完成，请重试。");
  }
  const scaleX = sourceWidth / viewportWidth;
  const scaleY = sourceHeight / viewportHeight;
  const cropX = Math.min(sourceWidth - 2, Math.max(0, Math.round(Number(videoRect.left) * scaleX)));
  const cropY = Math.min(sourceHeight - 2, Math.max(0, Math.round(Number(videoRect.top) * scaleY)));
  const cropWidth = Math.max(2, Math.min(sourceWidth - cropX, Math.round(Number(videoRect.width) * scaleX)));
  const cropHeight = Math.max(2, Math.min(sourceHeight - cropY, Math.round(Number(videoRect.height) * scaleY)));
  const outputScale = Math.min(1, 1920 / cropWidth, 1080 / cropHeight);
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(2, Math.round(cropWidth * outputScale / 2) * 2);
  canvas.height = Math.max(2, Math.round(cropHeight * outputScale / 2) * 2);
  const context = canvas.getContext("2d", { alpha: false });
  if (!context) throw new Error("浏览器无法创建视频裁剪画布。");

  let stopped = false;
  let frameTimer = 0;
  const drawFrame = () => {
    if (stopped || captureVideo.readyState < HTMLMediaElement.HAVE_CURRENT_DATA) return;
    context.drawImage(
      captureVideo,
      cropX,
      cropY,
      cropWidth,
      cropHeight,
      0,
      0,
      canvas.width,
      canvas.height
    );
  };
  frameTimer = window.setInterval(drawFrame, 1000 / 30);
  await waitForCaptureVideoFrame(captureVideo);
  drawFrame();

  const croppedStream = canvas.captureStream(30);
  if (draft.recordingAudioTrack) croppedStream.addTrack(draft.recordingAudioTrack);
  draft.captureVideo = captureVideo;
  draft.cropCanvas = canvas;
  draft.stopCropLoop = () => {
    stopped = true;
    window.clearInterval(frameTimer);
  };
  return croppedStream;
}

async function finishVideoClipRecordingEarly(recordingId) {
  const draft = videoClipDraft;
  if (!draft || draft.recordingId !== String(recordingId || "")) {
    throw new Error("当前录像不可控制。");
  }
  if (draft.phase !== "recording" || !draft.recorder) {
    throw new Error("当前录像尚未开始或已经结束。");
  }
  await finishVideoClipRecording({ completed: true, message: "已按你的操作结束录制。" });
}

function waitForCaptureVideoReady(video) {
  if (video.readyState >= HTMLMediaElement.HAVE_METADATA && video.videoWidth > 0) {
    return Promise.resolve();
  }
  return new Promise((resolve, reject) => {
    const timeout = window.setTimeout(() => {
      cleanup();
      reject(new Error("等待标签页画面超时，请重试。"));
    }, 4000);
    const ready = () => {
      if (video.videoWidth <= 0) return;
      cleanup();
      resolve();
    };
    const cleanup = () => {
      window.clearTimeout(timeout);
      video.removeEventListener("loadedmetadata", ready);
      video.removeEventListener("resize", ready);
    };
    video.addEventListener("loadedmetadata", ready);
    video.addEventListener("resize", ready);
  });
}

function waitForCaptureVideoFrame(video) {
  return new Promise((resolve) => {
    let settled = false;
    const finish = () => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timeout);
      resolve();
    };
    const timeout = window.setTimeout(finish, 250);
    if (typeof video.requestVideoFrameCallback === "function") {
      video.requestVideoFrameCallback(() => video.requestVideoFrameCallback(finish));
      return;
    }
    window.setTimeout(finish, 100);
  });
}

async function finishVideoClipRecording({ completed = true, message = "" } = {}) {
  const draft = videoClipDraft;
  if (!draft || draft.finalizing) return;
  draft.finalizing = true;
  try {
    if (draft.recorder && draft.recorder.state !== "inactive") {
      draft.recorder.stop();
      await Promise.race([
        draft.stopPromise,
        new Promise((resolve) => window.setTimeout(resolve, 3000))
      ]);
    }
  } catch {
    // Any emitted chunks can still be offered as a partial recording.
  }
  stopVideoClipMedia(draft);
  await restoreVideoClipPage(draft.recordingId);
  const blob = draft.chunks.length
    ? new Blob(draft.chunks, { type: draft.mimeType || draft.chunks[0]?.type || "video/webm" })
    : null;
  if (!blob?.size) {
    draft.finalizing = false;
    draft.phase = "ready";
    elements.startVideoClipButton.disabled = false;
    setVideoClipStatus(message || "没有生成有效录像，请重新尝试。", true);
    return;
  }
  draft.blob = blob;
  draft.url = URL.createObjectURL(blob);
  draft.phase = "result";
  draft.finalizing = false;
  elements.videoClipPreview.src = draft.url;
  initializeVideoWatermark(draft);
  elements.videoClipSetup.hidden = true;
  elements.videoClipResult.hidden = false;
  const extension = videoClipFileExtension(draft.mimeType);
  elements.videoClipResultMeta.textContent = `${completed ? "录制完成" : "提前结束"} · ${extension.toUpperCase()} · ${formatFileSize(blob.size)}`;
  if (message) elements.videoClipResultMeta.textContent += ` · ${message}`;
}

async function failVideoClipRecording(error) {
  const draft = videoClipDraft;
  if (!draft || draft.finalizing) return;
  draft.finalizing = true;
  try {
    if (draft.recorder && draft.recorder.state !== "inactive") draft.recorder.stop();
  } catch {
    // Continue releasing the capture stream.
  }
  stopVideoClipMedia(draft);
  await restoreVideoClipPage(draft.recordingId);
  draft.phase = "ready";
  draft.finalizing = false;
  elements.startVideoClipButton.disabled = false;
  setVideoClipStatus(
    error?.message || "视频录制失败，请重新点击扩展图标后再试。",
    true
  );
}

function stopVideoClipMedia(draft) {
  if (!draft) return;
  draft.stopCropLoop?.();
  draft.stopCropLoop = null;
  if (draft.captureVideo) {
    draft.captureVideo.pause();
    draft.captureVideo.srcObject = null;
    draft.captureVideo.remove();
  }
  draft.captureVideo = null;
  draft.cropCanvas = null;
  for (const track of draft.recordingStream?.getTracks() || []) track.stop();
  for (const track of draft.stream?.getTracks() || []) track.stop();
  draft.recordingAudioTrack?.stop();
  draft.recordingAudioTrack = null;
  draft.recordingStream = null;
  draft.stream = null;
}

async function restoreVideoClipPage(recordingId) {
  await chrome.runtime.sendMessage({
    type: "CANCEL_VIDEO_CLIP_RECORDING",
    tabId: currentPageTabId,
    recordingId
  }).catch(() => {});
}

function chooseVideoClipMimeType() {
  const candidates = [
    "video/mp4;codecs=avc1.42E01E,mp4a.40.2",
    "video/webm;codecs=vp9,opus",
    "video/webm;codecs=vp8,opus",
    "video/webm"
  ];
  if (typeof MediaRecorder.isTypeSupported !== "function") return "";
  return candidates.find((type) => MediaRecorder.isTypeSupported(type)) || "";
}

function videoClipFileExtension(mimeType) {
  return String(mimeType || "").includes("mp4") ? "mp4" : "webm";
}

function formatClipDuration(seconds) {
  const rounded = Math.max(0, Math.round(Number(seconds) || 0));
  return rounded >= 60
    ? `${Math.floor(rounded / 60)} 分 ${rounded % 60} 秒`
    : `${rounded} 秒`;
}

function formatFileSize(bytes) {
  const size = Math.max(0, Number(bytes) || 0);
  if (size < 1024 * 1024) return `${Math.max(1, Math.round(size / 1024))} KB`;
  return `${(size / 1024 / 1024).toFixed(1)} MB`;
}

function setVideoClipStatus(message, isError = false) {
  elements.videoClipStatus.textContent = message;
  elements.videoClipStatus.classList.toggle("error-text", isError);
}

function clearVideoClipResult(draft = videoClipDraft) {
  if (typeof cancelVideoWatermark === "function") cancelVideoWatermark();
  document.querySelector("#video-publish-status").replaceChildren();
  delete document.querySelector("#video-publish-status").dataset.pendingAsset;
  if (!draft) return;
  if (draft.originalUrl && draft.originalUrl !== draft.url) URL.revokeObjectURL(draft.originalUrl);
  draft.originalUrl = ""; draft.originalBlob = null; draft.watermarkDirty = false;
  if (draft.url) URL.revokeObjectURL(draft.url);
  draft.url = "";
  draft.blob = null;
  draft.chunks = [];
  elements.videoClipPreview.pause();
  elements.videoClipPreview.removeAttribute("src");
  elements.videoClipPreview.load();
}

function resetVideoClipRecorder() {
  const draft = videoClipDraft;
  if (!draft || draft.phase === "recording" || draft.phase === "requesting") return;
  clearVideoClipResult(draft);
  draft.phase = "ready";
  elements.videoClipSetup.hidden = false;
  elements.videoClipResult.hidden = true;
  elements.startVideoClipButton.disabled = false;
  setVideoClipStatus("可以重新录制当前播放器画面。", false);
}

function deleteVideoClipRecording() {
  resetVideoClipRecorder();
  setVideoClipStatus("录像已删除，所占内存已经释放。", false);
}

function downloadVideoClipRecording() {
  if (!ensureVideoWatermarkReady()) return;
  const draft = videoClipDraft;
  if (!draft?.blob || !draft.url) return;
  const title = String(currentVideo?.title || "VideoMind")
    .replace(/[\\/:*?"<>|]+/gu, "-")
    .slice(0, 48);
  const clipTitle = String(draft.clip?.title || "视频切片")
    .replace(/[\\/:*?"<>|]+/gu, "-")
    .slice(0, 32);
  const link = document.createElement("a");
  link.href = draft.url;
  link.download = `${title}-${clipTitle}.${videoClipFileExtension(draft.mimeType)}`;
  link.click();
  elements.videoClipResultMeta.textContent = `${videoClipFileExtension(draft.mimeType).toUpperCase()} · ${formatFileSize(draft.blob.size)} · 已开始下载`;
}

function closeVideoClipDialog() {
  const recording = ["recording", "requesting"].includes(videoClipDraft?.phase);
  if (recording && !window.confirm("当前正在准备或录制视频，确定停止并关闭吗？")) return;
  if (elements.videoClipDialog.open) elements.videoClipDialog.close();
  releaseVideoClipDraft({ notifyPage: true });
}

function releaseVideoClipDraft({ notifyPage = false } = {}) {
  const draft = videoClipDraft;
  if (!draft) return;
  draft.finalizing = true;
  try {
    if (draft.recorder && draft.recorder.state !== "inactive") draft.recorder.stop();
  } catch {
    // The stream is released below even if the recorder already stopped.
  }
  stopVideoClipMedia(draft);
  clearVideoClipResult(draft);
  if (notifyPage) restoreVideoClipPage(draft.recordingId);
  videoClipDraft = null;
}

async function toggleFavoriteClip(clip, button) {
  if (favoriteClipIds.has(clip.id)) {
    favoriteClipIds.delete(clip.id);
  } else {
    favoriteClipIds.add(clip.id);
  }
  const selected = favoriteClipIds.has(clip.id);
  button.setAttribute("aria-pressed", String(selected));
  button.textContent = selected ? "★ 已收藏" : "☆ 收藏";
  await chrome.storage.local.set({
    [videoStorageKey("contentValueFavoritesV2")]: [...favoriteClipIds]
  });
}

async function toggleClipPreview(clip) {
  if (previewRange?.id === clip.id) {
    stopClipPreview();
    return;
  }
  previewRange = { id: clip.id, from: Number(clip.from) || 0, to: Number(clip.to) || 0 };
  updateClipPreviewButtons();
  previewSeeking = true;
  await seekVideo(previewRange.from, { preservePreview: true });
  previewSeeking = false;
}

function stopClipPreview() {
  previewRange = null;
  previewSeeking = false;
  updateClipPreviewButtons();
}

function updateClipPreviewButtons() {
  for (const button of elements.clipsItems.querySelectorAll(".clip-preview-button")) {
    const card = button.closest(".clip-card");
    const active = Boolean(previewRange && card?.dataset.clipId === previewRange.id);
    button.classList.toggle("active", active);
    button.textContent = active ? "停止循环" : "循环预览";
  }
}

async function maybeLoopClipPreview(seconds) {
  if (!previewRange || previewSeeking) return;
  if (Number(seconds) < previewRange.from - 1 || Number(seconds) > previewRange.to + 2) {
    stopClipPreview();
    return;
  }
  if (Number(seconds) < previewRange.to - 0.25) return;
  previewSeeking = true;
  await seekVideo(previewRange.from, { preservePreview: true });
  previewSeeking = false;
}

function mergeLegacyChapterText(chapter) {
  const parts = [chapter.summary, ...(Array.isArray(chapter.keyPoints)
    ? chapter.keyPoints
    : [])]
    .map((part) => String(part || "").trim())
    .filter(Boolean)
    .map((part) => /[。！？]$/u.test(part) ? part : `${part}。`);
  return parts.join("");
}

function renderPeopleGroup(container, people, fallbackRole) {
  container.replaceChildren();
  for (const person of Array.isArray(people) ? people : []) {
    const card = document.createElement("article");
    card.className = "person-card";
    const title = document.createElement("h3");
    title.textContent = person.name || "未识别人物";
    const role = document.createElement("p");
    role.className = "person-role";
    role.textContent = person.role || fallbackRole;
    const bio = document.createElement("p");
    bio.textContent = person.bio || "暂无可核实的简介。";
    card.append(title, role, bio);
    if (person.knownFor) {
      const knownFor = document.createElement("p");
      knownFor.className = "person-known-for";
      knownFor.textContent = `相关领域：${person.knownFor}`;
      card.append(knownFor);
    }
    const links = document.createElement("div");
    links.className = "person-links";
    for (const source of Array.isArray(person.sourceLinks)
      ? person.sourceLinks
      : []) {
      const url = safeExternalUrl(source.url);
      if (!url) continue;
      const link = document.createElement("a");
      link.href = url;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.textContent = source.title || "资料来源";
      links.append(link);
    }
    if (links.childElementCount) card.append(links);
    container.append(card);
  }
}

function setModuleBusy(module, busy) {
  const unavailable = transcriptSegments.length === 0;
  if (busy) activeAiModules.add(module);
  else activeAiModules.delete(module);
  if (busy) startModuleLoadingExperience(module);
  else stopModuleLoadingExperience(module);
  if (["correction", "people"].includes(module)) {
    const loading = getModuleLoadingElement(module);
    if (loading) loading.hidden = !busy;
  }
  if (module === "overview") {
    elements.generateOverviewButton.disabled = busy || unavailable;
    elements.overviewLoading.hidden = !busy;
    if (busy) elements.overviewError.hidden = true;
  }
  if (module === "clips") {
    elements.generateClipsButton.disabled = busy || unavailable;
    elements.clipsLoading.hidden = !busy;
    if (busy) elements.clipsError.hidden = true;
  }
  if (module === "remix") {
    elements.generateRemixButton.disabled = busy || unavailable;
    elements.remixLoading.hidden = !busy;
    if (busy) elements.remixError.hidden = true;
  }
  if (module === "question") {
    elements.askButton.disabled = busy || unavailable;
    elements.questionLoading.hidden = !busy;
    if (busy) elements.questionError.hidden = true;
  }
  if (module === "followup") {
    elements.generateFollowupButton.disabled = busy || unavailable;
    elements.followupLoading.hidden = !busy;
    if (busy) elements.followupError.hidden = true;
  }
}

function getModuleLoadingElement(module) {
  return ({
    overview: elements.overviewLoading,
    clips: elements.clipsLoading,
    remix: elements.remixLoading,
    question: elements.questionLoading,
    followup: elements.followupLoading,
    insight: elements.insightLoading,
    correction: document.querySelector("#correction-loading"),
    people: document.querySelector("#people-loading")
  })[module];
}

function loadingQuotes() {
  const candidates = transcriptSegments
    .map((segment) => String(segment?.text || "").replace(/\s+/gu, " ").trim())
    .filter((text) => text.length >= 10);
  if (!candidates.length) return ["字幕已经就绪，正在建立内容结构。"];
  const count = Math.min(6, candidates.length);
  return Array.from({ length: count }, (_, index) =>
    candidates[Math.round(index * (candidates.length - 1) / Math.max(1, count - 1))]
  );
}

function startModuleLoadingExperience(module) {
  const loadingElement = getModuleLoadingElement(module);
  if (!loadingElement) return;
  stopModuleLoadingExperience(module, { preserveMarkup: false });
  const state = {
    module,
    startedAt: Date.now(),
    stage: "prepare",
    quoteIndex: 0,
    receivedCharacters: 0,
    quotes: loadingQuotes(),
    timers: []
  };
  loadingExperienceStates.set(module, state);
  loadingElement.classList.add("module-loading-experience");
  loadingElement.innerHTML = `
    <div class="loading-experience-copy">
      <strong class="loading-stage-title"></strong>
      <p class="loading-stage-message" aria-live="polite"></p>
      <div class="estimated-progress"><progress max="100" value="5" aria-label="预估生成进度"></progress><span>5%</span></div>
      <small class="progress-explanation">预估进度 · 完整结果就绪后完成</small>
      <div class="loading-source"><span>正在处理的原文</span><q></q></div>
      <ol class="loading-steps" aria-label="生成进度">
        <li data-stage="prepare">准备资料</li>
        <li data-stage="generate">AI 生成</li>
        <li data-stage="polish">整理结果</li>
      </ol>
    </div>`;
  renderModuleLoadingExperience(state);
  state.timers.push(window.setTimeout(() => {
    if (state.stage === "prepare") {
      state.stage = "waiting";
      renderModuleLoadingExperience(state);
    }
  }, 450));
  state.timers.push(window.setInterval(() => {
    state.quoteIndex = (state.quoteIndex + 1) % state.quotes.length;
    renderModuleLoadingExperience(state);
  }, 3500));
  state.timers.push(window.setInterval(() => {
    renderModuleLoadingExperience(state);
  }, 1000));
}

function stopModuleLoadingExperience(module, { preserveMarkup = true } = {}) {
  const state = loadingExperienceStates.get(module);
  for (const timer of state?.timers || []) {
    window.clearTimeout(timer);
    window.clearInterval(timer);
  }
  loadingExperienceStates.delete(module);
  const loadingElement = getModuleLoadingElement(module);
  if (!loadingElement || preserveMarkup) return;
  loadingElement.classList.remove("module-loading-experience");
  loadingElement.innerHTML = `<div class="spinner"></div><span>${moduleLoadingLabels[module] || "正在处理…"}</span>`;
}

function renderModuleLoadingExperience(state) {
  const loadingElement = getModuleLoadingElement(state.module);
  if (!loadingElement?.classList.contains("module-loading-experience")) return;
  const title = loadingElement.querySelector(".loading-stage-title");
  const message = loadingElement.querySelector(".loading-stage-message");
  const quote = loadingElement.querySelector(".loading-source q");
  const elapsedSeconds = Math.max(1, Math.floor((Date.now() - state.startedAt) / 1000));
  const copy = state.stage === "prepare"
    ? ["正在准备字幕", `${transcriptSegments.length} 段内容已就绪，正在整理请求。`]
    : state.stage === "waiting"
      ? ["等待模型响应", `请求已发送，已等待 ${elapsedSeconds} 秒。`]
      : state.stage === "fallback"
        ? ["正在自动重试", "流式连接短暂中断，内容仍在处理中。"]
        : state.stage === "polish"
          ? ["正在校验与排版", "AI 已生成完成，正在检查结构并整理结果。"]
          : ["AI 正在生成", `已接收 ${state.receivedCharacters.toLocaleString("zh-CN")} 个字符。`];
  title.textContent = copy[0];
  message.textContent = copy[1];
  const percent = state.completed ? 100 : WorkflowUtils.progress(Date.now() - state.startedAt);
  loadingElement.querySelector("progress").value = percent;
  loadingElement.querySelector(".estimated-progress span").textContent = `${percent}%`;
  if (state.completed) title.textContent = "生成完成";
  else if (percent === 99) message.textContent = "仍在处理中，正在等待完整结果…";
  quote.textContent = state.quotes[state.quoteIndex] || "";
  const stageOrder = state.stage === "prepare" || state.stage === "waiting"
    ? 0
    : state.stage === "polish"
      ? 2
      : 1;
  for (const [index, item] of [...loadingElement.querySelectorAll(".loading-steps li")].entries()) {
    item.classList.toggle("active", index === stageOrder);
    item.classList.toggle("done", index < stageOrder);
  }
}

function updateAiStreamProgress(message = {}) {
  const directModule = ({
    content_map: "overview",
    interview_people: "overview",
    clip_candidates: "clips",
    remix_article: "remix",
    podcast_answer: "question",
    ai_followup: "followup",
    selection_insight: "insight"
  })[message.feature];
  let module = directModule;
  if (message.feature === "interview_people_identification") {
    module = ["people", "remix", "followup", "overview"]
      .find((candidate) => activeAiModules.has(candidate));
  }
  if (message.feature === "content_map_correction") {
    elements.overviewCorrectionStatus.textContent = message.done
      ? "AI 已返回结果，正在核验结构和证据…"
      : message.fallback
        ? "流式传输未完整结束，正在自动重试…"
        : `DeepSeek 正在流式生成，已生成 ${Number(message.receivedCharacters) || 0} 个字符…`;
    module = "correction";
  }
  if (!module || (module !== "insight" && !activeAiModules.has(module))) return;
  const loadingElement = getModuleLoadingElement(module);
  const experience = loadingExperienceStates.get(module);
  if (experience) {
    experience.receivedCharacters = Number(message.receivedCharacters) || 0;
    experience.stage = message.done
      ? "polish"
      : message.fallback
        ? "fallback"
        : "generate";
    renderModuleLoadingExperience(experience);
    return;
  }
  const label = loadingElement?.querySelector("span");
  if (!label) return;
  label.textContent = message.done
    ? "DeepSeek 已生成完成，正在校验并整理结果…"
    : message.fallback
      ? "流式传输未完整结束，正在自动重试…"
      : `DeepSeek 正在流式生成，已生成 ${Number(message.receivedCharacters) || 0} 个字符…`;
}

async function generateFollowup() {
  if (!currentVideo) return;
  if (!(await ensureAiConsent())) return;
  setModuleBusy("followup", true);
  try {
    const response = await sendRecoverableAiRequest({
      type: "GENERATE_FOLLOWUP",
      payload: {
        video: currentVideo,
        overview: currentOverview,
        segments: transcriptForAi()
      }
    });
    if (!response?.ok) {
      throw new Error(response?.error?.message || "延伸探索生成失败。");
    }
    if (response.people) await applyIdentifiedPeople(response.people);
    renderFollowup(response.followup);
    await completeModuleProgress("followup");
    await chrome.storage.local.set({
      [videoStorageKey("followupV5")]: response.followup
    });
    elements.generateFollowupButton.textContent = "重新生成延伸探索";
  } catch (error) {
    if (handleMissingKeyError(error, elements.followupError)) return;
    showAiModuleError("followup", elements.followupError, error, generateFollowup);
    elements.followupError.hidden = false;
  } finally {
    setModuleBusy("followup", false);
  }
}

function renderFollowup(followup) {
  elements.followupItems.replaceChildren();
  const containers = {};
  for (const section of ["media", "articles"]) {
    const container = document.createElement("section");
    container.dataset.followupContent = section;
    container.className = "followup-list";
    container.hidden = section !== selectedFollowupSection;
    containers[section] = container;
    elements.followupItems.append(container);
  }
  const normalizedResults = (Array.isArray(followup.items) ? followup.items : [])
    .map((result) => ({
      ...result,
      guestName: String(result.guestName || "本期主题").trim(),
      type: normalizeFollowupType(result)
    }));
  const guestOrder = [...new Set(normalizedResults.map((result) => result.guestName))];
  const groupedResults = normalizedResults.sort((a, b) => {
    const guestDifference = guestOrder.indexOf(a.guestName) - guestOrder.indexOf(b.guestName);
    return guestDifference || followupTypeRank(a.type) - followupTypeRank(b.type);
  });
  const activeGuests = {};
  const activeGroups = {};
  for (const result of groupedResults) {
    const url = safeExternalUrl(result.url);
    if (!url || isCurrentVideoFollowup(result, url)) continue;
    const section = result.type === "article" ? "articles" : "media";
    const container = containers[section];
    if (result.guestName !== activeGuests[section]) {
      activeGuests[section] = result.guestName;
      activeGroups[section] = "";
      const guestTitle = document.createElement("h3");
      guestTitle.className = "followup-guest-title";
      guestTitle.textContent = result.guestName === "本期主题"
        ? result.guestName
        : `关于 ${result.guestName}`;
      container.append(guestTitle);
    }
    if (result.type !== activeGroups[section]) {
      activeGroups[section] = result.type;
      const groupTitle = document.createElement("h3");
      groupTitle.className = "followup-group-title";
      groupTitle.textContent = ({
        podcast: "相关视频播客",
        video: "其他视频",
        article: "深度文章与资料"
      })[result.type];
      container.append(groupTitle);
    }
    const card = document.createElement("article");
    card.className = "followup-card";
    const title = document.createElement("h3");
    const link = document.createElement("a");
    link.href = url;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.textContent = result.title || "相关资料";
    title.append(link);
    const meta = document.createElement("p");
    meta.className = "followup-meta";
    meta.textContent = [followupTypeLabel(result.type), result.source, result.publishDate]
      .filter(Boolean).join(" · ");
    const why = document.createElement("p");
    why.textContent = result.why || "与本期主题相关。";
    card.append(title, meta, why);
    container.append(card);
  }
  for (const container of Object.values(containers)) {
    if (!container.childElementCount) {
      const empty = document.createElement("p");
      empty.className = "empty-state";
      empty.textContent = "本次没有找到这一类相关内容。";
      container.append(empty);
    }
  }
  elements.followupError.hidden = true;
  elements.followupOutput.hidden = false;
}

function isCurrentVideoFollowup(result, url) {
  return ContentUtils.shouldExcludeFollowupResult(result, currentVideo, url);
}

function followupTypeLabel(type) {
  return ({
    podcast: "视频播客", video: "视频", article: "文章"
  })[type] || "文章";
}

function normalizeFollowupType(result = {}) {
  if (["podcast", "video", "article"].includes(result.type)) return result.type;
  let hostname = "";
  try {
    hostname = new URL(result.url).hostname.toLocaleLowerCase();
  } catch {
    return "article";
  }
  const text = `${result.title || ""} ${result.why || ""}`.toLocaleLowerCase();
  const videoHost = [
    "bilibili.com", "youtube.com", "youtu.be", "vimeo.com",
    "youku.com", "iqiyi.com", "v.qq.com", "ximalaya.com"
  ].some((domain) => hostname === domain || hostname.endsWith(`.${domain}`));
  if (videoHost && /播客|podcast|访谈|采访|对谈|对话|圆桌|interview/u.test(text)) {
    return "podcast";
  }
  return videoHost ? "video" : "article";
}

function followupTypeRank(type) {
  return ({ podcast: 0, video: 1, article: 2 })[type] ?? 3;
}

function safeExternalUrl(value) {
  try {
    const url = new URL(String(value || ""));
    return url.protocol === "https:" || url.protocol === "http:"
      ? url.href
      : "";
  } catch {
    return "";
  }
}

function safeImageUrl(value) {
  try {
    const raw = String(value || "").trim();
    const url = new URL(raw.startsWith("//") ? `https:${raw}` : raw);
    if (url.protocol === "https:") return url.href;
    const hostname = url.hostname.toLocaleLowerCase();
    const trustedBilibiliImage = [
      "hdslb.com",
      "biliimg.com",
      "bilivideo.com"
    ].some((domain) => hostname === domain || hostname.endsWith(`.${domain}`));
    if (url.protocol === "http:" && trustedBilibiliImage) {
      url.protocol = "https:";
      return url.href;
    }
    return "";
  } catch {
    return "";
  }
}

async function generateRemix() {
  if (!(await ensureAiConsent())) return;
  setModuleBusy("remix", true);
  try {
    const style = elements.remixStyle.value;
    const length = elements.remixLength.value;
    const selectedGuest = selectedRemixGuestName();
    const guestNames = getIntervieweeNames(currentOverview);
    if (
      ContentUtils.PERSON_SPECIFIC_REMIX_STYLES.has(style) &&
      guestNames.length > 1 &&
      !selectedGuest
    ) {
      throw new Error("请选择要写作的嘉宾对象。");
    }
    const referenceRemixes = await loadOtherRemixSamples(
      style,
      length,
      selectedGuest
    );
    const response = await sendRecoverableAiRequest({
      type: "GENERATE_REMIX",
      payload: {
        video: currentVideo,
        segments: transcriptForAi(),
        style,
        length,
        selectedGuest,
        people: {
          contentType: currentOverview?.contentType,
          topics: currentOverview?.topics || [],
          interviewers: (Array.isArray(currentOverview?.interviewers)
            ? currentOverview.interviewers
            : []).map((person) => person?.name).filter(Boolean),
          interviewees: (Array.isArray(currentOverview?.interviewees)
            ? currentOverview.interviewees
            : []).map((person) => person?.name).filter(Boolean)
        },
        referenceRemixes
      }
    });
    if (!response?.ok) {
      throw new Error(response?.error?.message || "文字重构生成失败。");
    }
    if (response.people) await applyIdentifiedPeople(response.people);
    if (response.selectionRequired) {
      elements.remixError.textContent =
        `已自动识别 ${getIntervieweeNames(currentOverview).join("、")}，请选择嘉宾对象后再次生成。`;
      elements.remixError.classList.add("info");
      elements.remixError.hidden = false;
      return;
    }
    renderRemix(response.remix);
    await completeModuleProgress("remix");
    await chrome.storage.local.set({
      [videoStorageKey(
        "remixV5",
        ContentUtils.remixCacheScope(response.remix.mode || style, length, selectedGuest)
      )]: response.remix
    });
  } catch (error) {
    if (handleMissingKeyError(error, elements.remixError)) return;
    elements.remixError.classList.remove("info");
    showAiModuleError("remix", elements.remixError, error, generateRemix);
    elements.remixError.hidden = false;
  } finally {
    setModuleBusy("remix", false);
  }
}

async function loadSelectedRemix() {
  if (!currentVideo) return;
  updateRemixGuestControl();
  const key = videoStorageKey(
    "remixV5",
    ContentUtils.remixCacheScope(
      elements.remixStyle.value,
      elements.remixLength.value,
      selectedRemixGuestName()
    )
  );
  const stored = await chrome.storage.local.get(key);
  if (stored[key]) {
    renderRemix(stored[key]);
  } else {
    currentRemix = null;
    elements.remixOutput.hidden = true;
  }
}

async function loadOtherRemixSamples(activeStyle, length, selectedGuest) {
  const styles = ["profile", "first_person", "insight_essay"]
    .filter((style) => style !== activeStyle);
  const keys = styles.map((style) =>
    videoStorageKey(
      "remixV5",
      ContentUtils.remixCacheScope(style, length, selectedGuest)
    )
  );
  const stored = await chrome.storage.local.get(keys);
  return styles.map((style, index) => {
    const remix = stored[keys[index]];
    if (!remix) return null;
    const sections = normalizeRemixSections(remix);
    return {
      mode: style,
      title: String(remix.title || "").slice(0, 80),
      headings: sections.map((section) => section.heading).slice(0, 7),
      opening: sections
        .slice(0, 2)
        .flatMap((section) => section.paragraphs)
        .join("")
        .slice(0, 900)
    };
  }).filter(Boolean);
}

function handleRemixControlChange() {
  updateRemixGuestControl();
  return loadSelectedRemix();
}

function getIntervieweeNames(overview = currentOverview) {
  return ContentUtils.normalizeGuestNames(
    (Array.isArray(overview?.interviewees) ? overview.interviewees : [])
      .map((person) => person?.name)
  );
}

function updateRemixGuestOptions(overview = currentOverview) {
  if (overview?.contentType === "knowledge" && ContentUtils.PERSON_SPECIFIC_REMIX_STYLES.has(elements.remixStyle.value)) {
    elements.remixStyle.value = "knowledge_share";
    elements.remixStyle.dispatchEvent(new Event("change"));
  }
  const names = getIntervieweeNames(overview);
  const previous = elements.remixGuest.value;
  elements.remixGuest.replaceChildren();
  if (!names.length) {
    const option = document.createElement("option");
    option.value = "";
    option.textContent = "请先识别嘉宾";
    elements.remixGuest.append(option);
  } else {
    for (const name of names) {
      const option = document.createElement("option");
      option.value = name;
      option.textContent = name;
      elements.remixGuest.append(option);
    }
    elements.remixGuest.value = names.includes(previous) ? previous : names[0];
  }
  updateRemixGuestControl();
}

async function identifyRemixGuests() {
  if (elements.identifyRemixGuests.disabled) return;
  if (!currentVideo || !transcriptSegments.length) {
    elements.remixGuestsStatus.textContent = "请先加载视频字幕。";
    return;
  }
  if (!(await ensureAiConsent())) return;
  const videoKey = videoStorageKey("identifiedPeopleV1");
  elements.identifyRemixGuests.disabled = true;
  elements.remixGuestsStatus.textContent = "正在识别嘉宾…";
  setModuleBusy("people", true);
  try {
    const response = await sendRecoverableAiRequest({
      type: "IDENTIFY_REMIX_GUESTS",
      payload: { video: currentVideo, segments: transcriptForAi() }
    });
    if (videoStorageKey("identifiedPeopleV1") !== videoKey) return;
    if (!response?.ok) throw new Error(response?.error?.message || "嘉宾识别失败，请重试。");
    if (!(await applyIdentifiedPeople(response.people))) throw new Error("未识别到嘉宾，请检查字幕后重试。");
    await completeModuleProgress("people");
    elements.remixGuestsStatus.textContent = currentOverview?.contentType === "knowledge" ? "已识别为知识类视频，可撰写知识分享或科普总结。" : "嘉宾已识别，可以选择后生成作品。";
    await loadSelectedRemix();
  } catch (error) {
    if (videoStorageKey("identifiedPeopleV1") === videoKey) {
      showAiModuleError("people", elements.remixGuestsStatus, error, identifyRemixGuests);
    }
  } finally {
    setModuleBusy("people", false);
    elements.identifyRemixGuests.disabled = false;
  }
}

function updateRemixGuestControl() {
  const personSpecific = ContentUtils.PERSON_SPECIFIC_REMIX_STYLES.has(
    elements.remixStyle.value
  );
  elements.remixGuestField.hidden = !personSpecific;
  elements.identifyRemixGuests.hidden = getIntervieweeNames().length > 0;
  elements.remixGuest.disabled = !personSpecific || elements.remixGuest.options.length <= 1;
}

function selectedRemixGuestName() {
  return ContentUtils.PERSON_SPECIFIC_REMIX_STYLES.has(elements.remixStyle.value)
    ? String(elements.remixGuest.value || "").trim()
    : "";
}

function renderRemix(remix) {
  currentRemix = remix;
  elements.remixTitle.textContent = remix.title || "未命名文章";
  elements.remixDeck.textContent = remix.deck || "";
  elements.remixBody.replaceChildren();
  for (const section of normalizeRemixSections(remix)) {
    const sectionElement = document.createElement("section");
    sectionElement.className = "article-section";
    const heading = document.createElement("h3");
    heading.textContent = section.heading;
    sectionElement.append(heading);
    for (const paragraphText of section.paragraphs) {
      const paragraph = document.createElement("p");
      paragraph.textContent = paragraphText;
      sectionElement.append(paragraph);
    }
    elements.remixBody.append(sectionElement);
  }
  elements.remixDisclaimer.textContent = remix.disclaimer ||
    "本文由 AI 基于采访智能稿本重写，未引入稿本之外的事实。";
  elements.remixError.classList.remove("info");
  elements.remixError.hidden = true;
  elements.remixOutput.hidden = false;
}

async function copyRemix() {
  if (!currentRemix) return;
  const sectionText = normalizeRemixSections(currentRemix)
    .map((section) => [
      section.heading,
      ...section.paragraphs
    ].join("\n\n"))
    .join("\n\n");
  const text = [currentRemix.title, currentRemix.deck, sectionText]
    .filter(Boolean).join("\n\n");
  const original = elements.copyRemixButton.textContent;
  try {
    await writeClipboardText(text);
    elements.copyRemixButton.textContent = "copied";
  } catch (error) {
    elements.copyRemixButton.textContent = "failed";
    elements.remixError.textContent = `复制失败：${error.message}`;
    elements.remixError.hidden = false;
  }
  window.setTimeout(() => { elements.copyRemixButton.textContent = original; }, 1500);
}

function normalizeRemixSections(remix = {}) {
  const structured = (Array.isArray(remix.sections) ? remix.sections : [])
    .map((section) => ({
      heading: String(section?.heading || "").trim(),
      paragraphs: (Array.isArray(section?.paragraphs) ? section.paragraphs : [])
        .map((paragraph) => String(paragraph || "").trim())
        .filter(Boolean)
    }))
    .filter((section) => section.heading && section.paragraphs.length);
  if (structured.length) return structured;

  const legacyParagraphs = String(remix.body || "")
    .split(/\n{2,}/u)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);
  return legacyParagraphs.length
    ? [{ heading: "正文", paragraphs: legacyParagraphs }]
    : [];
}

async function writeClipboardText(text) {
  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return;
    } catch {
      // 部分嵌入式扩展页面会拒绝 Clipboard API，继续使用兼容方案。
    }
  }
  const textarea = document.createElement("textarea");
  textarea.value = text;
  textarea.setAttribute("readonly", "");
  textarea.style.position = "fixed";
  textarea.style.opacity = "0";
  document.body.append(textarea);
  textarea.select();
  const copied = document.execCommand("copy");
  textarea.remove();
  if (!copied) throw new Error("浏览器拒绝了剪贴板写入");
}

function openNoteDialog() {
  if (!currentVideo) return;
  pendingNoteSeconds = currentPlaybackSeconds;
  elements.noteDialogTime.textContent = formatTime(pendingNoteSeconds);
  elements.noteInput.value = "";
  elements.noteDialog.showModal();
  elements.noteInput.focus();
}

async function saveManualNote(event) {
  event.preventDefault();
  const text = elements.noteInput.value.trim();
  if (!text) return;
  notes.push({
    id: crypto.randomUUID(),
    type: "note",
    time: pendingNoteSeconds,
    text,
    createdAt: Date.now()
  });
  await persistNotes();
  elements.noteDialog.close();
  renderNotes();
}

async function askPodcast(event) {
  event.preventDefault();
  const question = elements.questionInput.value.trim();
  if (!question || !currentVideo) return;
  if (!(await ensureAiConsent())) return;
  setModuleBusy("question", true);
  try {
    const response = await sendRecoverableAiRequest({
      type: "ASK_PODCAST",
      payload: {
        video: currentVideo,
        question,
        currentTime: currentPlaybackSeconds,
        segments: transcriptForAi()
      }
    });
    if (!response?.ok) {
      throw new Error(response?.error?.message || "AI 问答失败。");
    }
    notes.push({
      id: crypto.randomUUID(),
      type: "qa",
      time: currentPlaybackSeconds,
      question,
      answer: response.answer.answer,
      citations: response.answer.citations || [],
      sources: response.answer.sources || [],
      createdAt: Date.now()
    });
    await persistNotes();
    renderNotes();
    elements.questionInput.value = "";
    await completeModuleProgress("question");
  } catch (error) {
    if (handleMissingKeyError(error, elements.questionError)) return;
    showAiModuleError("question", elements.questionError, error, () => askPodcast({ preventDefault() {} }));
    elements.questionError.hidden = false;
  } finally {
    setModuleBusy("question", false);
  }
}

async function persistNotes() {
  await chrome.storage.local.set({ [videoStorageKey("timelineNotes")]: notes });
}

function renderNotes() {
  notes.sort((a, b) => (a.time - b.time) || (a.createdAt - b.createdAt));
  elements.notesList.replaceChildren();
  elements.noteCount.textContent = String(notes.length);
  elements.notesEmpty.hidden = notes.length > 0;
  for (const note of notes) {
    const card = document.createElement("article");
    card.className = `note-card ${note.type === "qa" ? "ai-note" : ""}`;
    const header = document.createElement("div");
    header.className = "note-card-header";
    const time = document.createElement("button");
    time.type = "button";
    time.className = "note-time";
    time.textContent = formatTime(note.time);
    time.addEventListener("click", () => seekVideo(note.time));
    const type = document.createElement("span");
    type.className = "note-type";
    type.textContent = note.subtype === "insight" ? "上下文理解" : note.type === "qa" ? "AI 问答" : "我的笔记";
    const remove = document.createElement("button");
    remove.type = "button";
    remove.className = "note-delete";
    remove.textContent = "删除";
    remove.addEventListener("click", async () => {
      notes = notes.filter((item) => item.id !== note.id);
      await persistNotes();
      renderNotes();
    });
    header.append(time, type, remove);
    card.append(header);
    if (note.type === "qa") {
      const question = document.createElement("p");
      question.className = "note-question";
      question.textContent = `${note.subtype === "insight" ? "原文" : "Q"}：${note.question}`;
      const answer = document.createElement("p");
      answer.className = "note-answer";
      answer.textContent = note.answer;
      card.append(question, answer);
      if (Array.isArray(note.sources) && note.sources.length) {
        const sources = document.createElement("div");
        sources.className = "note-sources";
        for (const source of note.sources) {
          const link = document.createElement("a");
          link.href = safeExternalUrl(source.url) || "#";
          link.target = "_blank";
          link.rel = "noreferrer noopener";
          link.textContent = String(source.title || "外部资料").slice(0, 28);
          sources.append(link);
        }
        card.append(sources);
      }
    } else {
      const text = document.createElement("p");
      text.className = "note-text";
      text.textContent = note.text;
      card.append(text);
    }
    elements.notesList.append(card);
  }
}

async function openSelectedTextInsight(node, segment) {
  const selection = window.getSelection();
  if (!selection || selection.isCollapsed || !selection.rangeCount) return;
  const range = selection.getRangeAt(0);
  if (!elements.transcript.contains(range.commonAncestorContainer)) return;
  const selectedText = selection.toString().replace(/\s+/gu, " ").trim();
  if (selectedText.length < 2) return;
  activeInsightSelection = { segment, selectedText };
  showTranscriptSelectionMenu(range);
}

async function understandSelectedText() {
  if (!activeInsightSelection || !(await ensureAiConsent())) return;
  const { segment, selectedText } = activeInsightSelection;
  document.querySelector("#transcript-selection-menu").hidden = true;
  elements.insightKicker.textContent = formatTime(segment.from);
  elements.insightExcerpt.textContent = selectedText;
  elements.insightContent.hidden = true;
  elements.insightError.hidden = true;
  elements.insightLoading.hidden = false;

  if (!elements.insightDialog.open) {
    elements.insightDialog.showModal();
  }

  requestSelectionInsight(segment, selectedText);
}

async function requestSelectionInsight(segment, selectedText, force = false) {
  const requestId = ++insightRequestId;
  const videoKey = videoStorageKey("timelineNotes");
  completedInsight = null;
  document.querySelector("#save-insight-status").textContent = "";
  document.querySelector("#save-insight-note").disabled = true;
  if (force) aiRetryModules.add("insight");
  startModuleLoadingExperience("insight");
  elements.insightLoading.hidden = false;
  elements.insightContent.hidden = true;
  elements.insightError.hidden = true;

  const index = transcriptSegments.findIndex((item) => item.id === segment.id);
  const contextSegments = transcriptSegments
    .slice(Math.max(0, index - 3), Math.min(transcriptSegments.length, index + 4))
    .filter((item) => item.id !== segment.id)
    .map((item) => ({ ...item }));

  let response;
  try {
    response = await sendRecoverableAiRequest({
      type: "EXPLAIN_SEGMENT",
      force,
      payload: {
        video: currentVideo,
        segment: { ...segment, text: selectedText },
        fullSegmentText: segment.text,
        contextSegments
      }
    });
  } catch (error) {
    if (requestId === insightRequestId) {
      if (!handleMissingKeyError(error, elements.insightError)) {
        showInsightError(WorkflowUtils.classifyError(error, navigator.onLine).message);
      }
    }
    return;
  }

  if (requestId !== insightRequestId) {
    return;
  }

  if (!response?.ok) {
    const error = new Error(response?.error?.message || "AI 选中文字解释失败。");
    if (!handleMissingKeyError(error, elements.insightError)) {
      showInsightError(error.message);
    }
    return;
  }

  const insight = response.insight;
  await completeModuleProgress("insight");
  if (requestId !== insightRequestId || videoStorageKey("timelineNotes") !== videoKey) return;
  completedInsight = { videoKey, time: segment.from, selectedText, explanation: insight.explanation || "" };
  document.querySelector("#save-insight-note").disabled = !completedInsight.explanation;
  stopModuleLoadingExperience("insight");
  elements.insightExplanation.textContent = insight.explanation || "未能生成解释。";
  elements.insightLoading.hidden = true;
  elements.insightError.hidden = true;
  elements.insightContent.hidden = false;
}

function showInsightError(message) {
  stopModuleLoadingExperience("insight");
  elements.insightLoading.hidden = true;
  elements.insightContent.hidden = true;
  elements.insightError.hidden = false;
  elements.insightErrorMessage.textContent = message;
}

async function seekVideo(seconds, { preservePreview = false } = {}) {
  if (!preservePreview) stopClipPreview();
  let response;
  try {
    response = await chrome.runtime.sendMessage({
      type: "SEEK_ACTIVE_VIDEO",
      seconds
    });
  } catch (error) {
    showError({ code: "SEEK_FAILED", message: `视频跳转失败：${error.message}` });
    return;
  }

  if (!response?.ok) {
    showError(response?.error);
    return;
  }

  currentPlaybackSeconds = Math.max(0, Number(response.seconds) || 0);
  elements.currentTime.textContent = formatTime(response.seconds);
  highlightCurrentSegment(response.seconds, true);
}

function highlightCurrentSegment(seconds, shouldScroll = false) {
  const index = ContentUtils.findStableTranscriptSegmentIndex(
    transcriptSegments,
    seconds,
    shouldScroll ? -1 : activeSegmentIndex,
    shouldScroll ? 0 : 0.22
  );
  if (index === activeSegmentIndex) {
    if (shouldScroll) scrollToActiveTranscript(renderedSegments[index], true);
    return;
  }

  if (activeSegmentIndex >= 0) {
    renderedSegments[activeSegmentIndex]?.classList.remove("active");
  }

  activeSegmentIndex = index;
  if (index < 0) {
    return;
  }

  const activeNode = renderedSegments[index];
  activeNode?.classList.add("active");

  scrollToActiveTranscript(activeNode, shouldScroll);
}

function filterTranscript() {
  const query = elements.searchInput.value
    .trim()
    .toLocaleLowerCase();

  for (const node of renderedSegments) {
    const searchableText = node.dataset.text.toLocaleLowerCase();
    node.hidden = Boolean(query) && !searchableText.includes(query);
  }
}

async function copyTranscript() {
  const text = transcriptSegments
    .map((segment) => `[${formatTime(segment.from)}] ${segment.text}`)
    .join("\n");

  try {
    await navigator.clipboard.writeText(text);
    const original = elements.copyButton.textContent;
    elements.copyButton.textContent = "已复制";
    window.setTimeout(() => {
      elements.copyButton.textContent = original;
    }, 1500);
  } catch (error) {
    showError({
      code: "COPY_FAILED",
      message: `复制失败：${error.message}`
    });
  }
}

function setAiStatus(message, isError = false) {
  elements.aiStatus.textContent = message;
  elements.aiStatus.classList.toggle("error-text", isError);
}

function setLoading(title, message) {
  elements.status.className = "status loading";
  elements.status.hidden = false;
  elements.statusTitle.textContent = title;
  elements.statusMessage.textContent = message;
  elements.reloadButton.disabled = true;
}

function showError(error = {}) {
  const code = error.code || "UNKNOWN_ERROR";
  elements.status.className = "status error";
  elements.status.hidden = false;
  elements.statusTitle.textContent = errorTitle(code);
  elements.statusMessage.textContent =
    error.message || "发生未知错误，请刷新页面后重试。";
  elements.reloadButton.disabled = false;

}

function errorTitle(code) {
  const titles = {
    LOGIN_REQUIRED: "需要登录 Bilibili",
    AI_SUBTITLE_NOT_FOUND: "尚未找到中文 AI 字幕",
    BAILIAN_SUBTITLE_ERROR: "百炼补字幕失败",
    BAILIAN_SUBTITLE_CANCELLED: "已取消百炼补字幕",
    BILIBILI_AUDIO_UNAVAILABLE: "无法读取 Bilibili 音轨",
    EMPTY_SUBTITLE: "字幕文件为空",
    VIDEO_NOT_FOUND: "播放器尚未就绪",
    UNSUPPORTED_PAGE: "当前页面不受支持",
    NETWORK_ERROR: "无法连接 Bilibili 接口",
    HTTP_ERROR: "网络请求失败",
    INVALID_JSON: "接口响应格式异常",
    SEEK_FAILED: "视频跳转失败",
    PLAYER_BRIDGE_UNAVAILABLE: "播放器连接失败",
    EXTENSION_MESSAGE_FAILED: "扩展连接失败",
    BILIBILI_API_ERROR: "Bilibili 接口返回错误"
  };

  return titles[code] || "操作失败";
}

function resetTranscript() {
  if (collageDraft) closeCollageDialog();
  if (videoClipDraft) {
    if (elements.videoClipDialog.open) elements.videoClipDialog.close();
    releaseVideoClipDraft({ notifyPage: true });
  }
  transcriptSegments = [];
  rawSubtitleSegments = [];
  transcriptCorrections = [];
  renderedSegments = [];
  activeSegmentIndex = -1;
  currentVideo = null;
  currentPlaybackSeconds = 0;
  lastPlaybackPushAt = 0;
  notes = [];
  currentRemix = null;
  currentOverview = null;
  currentClipRadar = null;
  favoriteClipIds = new Set();
  activeWorkspacePanelId = elements.workspacePanels.find((panel) => !panel.hidden)?.id || "transcript-panel";
  workspaceScrollPositions.clear();
  workspaceScrollPositions.set(activeWorkspacePanelId, 0);
  stopClipPreview();
  elements.customClipStart.value = "";
  elements.customClipEnd.value = "";
  elements.customClipStatus.hidden = true;
  elements.transcript.replaceChildren();
  elements.videoInfo.hidden = true;
  elements.toolbar.hidden = true;
  elements.transcriptCorrection.hidden = true;
  elements.transcriptCorrectionList.replaceChildren();
  elements.transcriptCorrectionStatus.hidden = true;
  elements.workspaceTabs.hidden = true;
  elements.overviewOutput.hidden = true;
  elements.clipsOutput.hidden = true;
  elements.remixOutput.hidden = true;
  elements.followupOutput.hidden = true;
  elements.notesList.replaceChildren();
  elements.noteCount.textContent = "0";
  updateAiConfigState();
}

function formatTime(seconds) {
  const safeSeconds = Math.max(0, Math.floor(Number(seconds) || 0));
  const hours = Math.floor(safeSeconds / 3600);
  const minutes = Math.floor((safeSeconds % 3600) / 60);
  const remainingSeconds = safeSeconds % 60;

  return [hours, minutes, remainingSeconds]
    .map((value) => String(value).padStart(2, "0"))
    .join(":");
}
