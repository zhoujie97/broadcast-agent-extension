import assert from "node:assert/strict";
import fs from "node:fs/promises";
import test from "node:test";

const [panelHtml, panelSource, contentSource, backgroundSource, manifestSource] = await Promise.all([
  fs.readFile(new URL("../extension/sidepanel.html", import.meta.url), "utf8"),
  fs.readFile(new URL("../extension/sidepanel.js", import.meta.url), "utf8"),
  fs.readFile(new URL("../extension/content.js", import.meta.url), "utf8"),
  fs.readFile(new URL("../extension/background.js", import.meta.url), "utf8"),
  fs.readFile(new URL("../extension/manifest.json", import.meta.url), "utf8")
]);
const manifest = JSON.parse(manifestSource);

test("video clip actions are available for AI and custom ranges", () => {
  assert.match(panelHtml, /id="create-custom-video-button"[^>]*>录制此区间</u);
  assert.match(panelHtml, /id="video-clip-dialog"/u);
  assert.doesNotMatch(panelSource, /制作视频切片（即将上线）/u);
  assert.match(panelSource, /videoButton\.addEventListener\("click", \(\) => openVideoClipRecorder\(clip\)\)/u);
});

test("recording captures the active video tab with audio", () => {
  assert.ok(!manifest.permissions.includes("tabCapture"));
  assert.match(contentSource, /allow="display-capture"/u);
  assert.match(panelSource, /navigator\.mediaDevices\.getDisplayMedia/u);
  assert.match(panelSource, /preferCurrentTab: true/u);
  assert.match(panelSource, /suppressLocalAudioPlayback: false/u);
  assert.match(panelSource, /if \(!stream\.getAudioTracks\(\)\.length\)/u);
  assert.match(panelSource, /new MediaRecorder\(draft\.recordingStream, options\)/u);
});

test("recording crops the captured tab to the player rectangle", () => {
  assert.match(panelSource, /captureContext\?\.videoRect/u);
  assert.match(panelSource, /context\.drawImage\(/u);
  assert.match(panelSource, /canvas\.captureStream\(30\)/u);
  assert.match(panelSource, /1920 \/ cropWidth/u);
  assert.match(panelSource, /window\.setInterval\(drawFrame, 1000 \/ 30\)/u);
  assert.match(panelSource, /document\.body\.append\(captureVideo\)/u);
});

test("recording follows the selected range and restores the plugin", () => {
  assert.match(backgroundSource, /PREPARE_VIDEO_CLIP_RECORDING/u);
  assert.match(backgroundSource, /START_VIDEO_CLIP_PLAYBACK/u);
  assert.doesNotMatch(contentSource, /seconds >= state\.to/u);
  assert.match(contentSource, /if \(state\.video\.ended\)/u);
  assert.match(contentSource, /type: "VIDEO_CLIP_RECORDING_ENDED"/u);
  assert.match(contentSource, /restorePanelAfterCapture\(\)/u);
  assert.doesNotMatch(panelSource, /VIDEO_CLIP_(?:MIN|MAX)_DURATION_SECONDS/u);
  assert.doesNotMatch(panelSource, /armVideoClipFallback/u);
  assert.match(contentSource, /FULLSCREEN_NOT_SUPPORTED/u);
  assert.match(contentSource, /fullscreen: isVideoFullscreen\(video\)/u);
  assert.match(panelSource, /if \(playbackState\.fullscreen\)/u);
  assert.match(panelHtml, /普通和剧场模式可录制/u);
});

test("recording can be ended early outside the captured player", () => {
  assert.match(contentSource, /id = "podcast-reader-recording-control"/u);
  assert.match(contentSource, /■ 结束录制/u);
  assert.doesNotMatch(contentSource, /30 秒后可结束/u);
  assert.match(contentSource, /VIDEO_CLIP_FINISH_REQUEST/u);
  assert.match(panelSource, /finishVideoClipRecordingEarly/u);
  assert.match(panelSource, /已按你的操作结束录制/u);
  assert.doesNotMatch(panelSource, /draft\.recorder\.pause\(\)/u);
});

test("recording uses a stable Opus audio path and keeps tab audio audible", () => {
  assert.match(panelSource, /video\/webm;codecs=vp9,opus/u);
  assert.match(panelSource, /draft\.recordingAudioTrack = audioTrack\.clone\(\)/u);
  assert.match(panelSource, /croppedStream\.addTrack\(draft\.recordingAudioTrack\)/u);
});

test("recordings remain in memory until download or deletion", () => {
  assert.match(panelSource, /URL\.createObjectURL\(blob\)/u);
  assert.match(panelSource, /URL\.revokeObjectURL\(draft\.url\)/u);
  assert.match(panelSource, /link\.download = `\$\{title\}-\$\{clipTitle\}/u);
  assert.doesNotMatch(panelSource, /chrome\.storage\.(?:local|session)\.set\([^)]*videoClip/u);
});
