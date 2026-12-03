import assert from "node:assert/strict";
import test from "node:test";
import vm from "node:vm";
import fs from "node:fs/promises";
const read = name => fs.readFile(new URL(`../extension/${name}`, import.meta.url), "utf8");
const [promptsSource, panel, background, content, watermark, css] = await Promise.all([
  read("prompts.js"), read("sidepanel.html"), read("background.js"), read("content.js"), read("video-watermark.js"), read("sidepanel.css")
]);
const prompts = vm.createContext({}); vm.runInContext(promptsSource, prompts);

test("content map prompt distinguishes knowledge paths from interview trajectories", () => {
  const prompt = prompts.contentMapInstructions();
  assert.match(prompt, /contentType.*interview.*knowledge/su);
  assert.match(prompt, /knowledgePath.*由浅入深/u);
  assert.match(prompt, /knowledge.*interviewers、interviewees、lifeTrajectories 必须为空数组/u);
  assert.match(prompt, /不得为视频作者编造人生履历/u);
  assert.match(background, /if \(result\.contentType === "knowledge"\).*lifeTrajectories = \[\]/su);
});

test("knowledge videos offer knowledge sharing and science summary writing", () => {
  assert.match(panel, /value="knowledge_share">知识分享文章/u);
  assert.match(panel, /value="science_summary">科普总结文章/u);
  assert.match(prompts.knowledgeArticleInstructions("science_summary"), /非专业读者.*科普总结/u);
  assert.match(prompts.knowledgeArticleInstructions("knowledge_share"), /知识分享.*适用/u);
});

test("followup research uses topics for knowledge videos", () => {
  assert.match(background, /const knowledge = overview\.contentType === "knowledge"/u);
  assert.match(background, /const subjects = knowledge \? topics\.slice\(0, 3\) : names/u);
  assert.match(background, /核心主题.*知识分享、科普、研究类文章/su);
});

test("danmaku status is a warning and never blocks a screenshot", () => {
  const branch = content.slice(content.indexOf('if (message?.type === "PREPARE_VIDEO_CAPTURE")'), content.indexOf('if (message?.type === "RESTORE_VIDEO_CAPTURE")'));
  assert.match(branch, /prepareVideoCapture\(\)/u);
  assert.match(branch, /danmakuWarning/u);
  assert.doesNotMatch(branch, /if \(danmaku|DANMAKU_(?:CHECK|UNKNOWN)|return false/u);
});

test("collage keeps its header visible and groups secondary actions", () => {
  assert.match(panel, /class="collage-more"/u);
  assert.match(css, /\.collage-dialog\[open\].*overflow: hidden/su);
  assert.match(css, /\.collage-dialog > \.dialog-header.*z-index: 5/su);
  assert.match(css, /\.collage-controls-scroll.*overflow-y: auto/su);
});

test("video watermark is applied after recording and gates export while dirty", () => {
  assert.match(panel, /id="video-clip-result"[\s\S]*data-toggle-controls="video-watermark-controls"/u);
  assert.match(watermark, /draft\.originalBlob = draft\.blob/u);
  assert.match(watermark, /renderWatermarkedVideo\(draft\.originalBlob/u);
  assert.match(watermark, /ensureVideoWatermarkReady/u);
  assert.match(watermark, /drawWatermark/u);
  assert.match(watermark, /source\.connect\(destination\)/u);
});
