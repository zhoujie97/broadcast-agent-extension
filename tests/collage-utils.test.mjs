import assert from "node:assert/strict";
import test from "node:test";

await import("../extension/collage-utils.js");
const {
  calculateImageCrop,
  createCollageLayout,
  defaultCollageSegments,
  segmentsInRange
} = globalThis.CollageUtils;

test("keeps only subtitles that overlap a highlight range", () => {
  const segments = [
    { id: 1, from: 0, to: 2, text: "片头字幕" },
    { id: 2, from: 5, to: 8, text: "这是第一句有效内容" },
    { id: 3, from: 9, to: 12, text: "这是第二句有效内容" },
    { id: 4, from: 20, to: 22, text: "片尾字幕" }
  ];
  assert.deepEqual(
    segmentsInRange(segments, 6, 15).map((segment) => segment.id),
    [2, 3]
  );
});

test("allows a one-subtitle collage", () => {
  const segments = [{ id: 1, from: 5, to: 9, text: "一句完整字幕" }];
  assert.equal(defaultCollageSegments(segments, 5, 9, 1).length, 1);
});

test("selects at most five meaningful subtitles across the full range", () => {
  const segments = Array.from({ length: 10 }, (_, index) => ({
    id: index,
    from: index * 2,
    to: index * 2 + 1,
    text: index === 4 ? "嗯" : `这是第${index}句完整内容`
  }));
  const selected = defaultCollageSegments(segments, 0, 30, 5);
  assert.equal(selected.length, 5);
  assert.equal(selected.some((segment) => segment.text === "嗯"), false);
  assert.equal(selected[0].id, 0);
  assert.equal(selected.at(-1).id, 9);
});

test("supports selecting up to ten subtitle images", () => {
  const segments = Array.from({ length: 14 }, (_, index) => ({
    id: index,
    from: index * 2,
    to: index * 2 + 1,
    text: `这是第${index + 1}句完整内容`
  }));
  const selected = defaultCollageSegments(segments, 0, 30, 10);
  const layout = createCollageLayout(selected.length, 640, 1080, 1440);
  assert.equal(selected.length, 10);
  assert.equal(layout.boxes.length, 10);
  assert.equal(layout.boxes.at(-1).y + layout.boxes.at(-1).height, 1440);
});

test("caps layout at two images for each of ten subtitles", () => {
  const layout = createCollageLayout(30, 640, 1080, 1440);
  assert.equal(layout.boxes.length, 20);
  assert.equal(layout.boxes[0].role, "cover");
  assert.equal(layout.boxes.slice(1).every((box) => box.role === "strip"), true);
  assert.equal(layout.boxes.at(-1).y + layout.boxes.at(-1).height, 1440);
});

test("creates one cover and evenly fills the remaining fixed canvas", () => {
  const layout = createCollageLayout(5, 560, 1080, 1440);
  assert.equal(layout.boxes.length, 5);
  assert.deepEqual(layout.boxes[0], {
    x: 0,
    y: 0,
    width: 1080,
    height: 560,
    role: "cover"
  });
  assert.equal(layout.boxes.at(-1).y + layout.boxes.at(-1).height, 1440);
  assert.equal(layout.boxes.slice(1).every((box) => box.role === "strip"), true);
});

test("focuses strip crops below center and clamps vertical movement", () => {
  const crop = calculateImageCrop(1920, 1080, 1080, 180, {
    focusY: 0.72,
    scale: 1,
    offsetY: 0.8
  });
  assert.equal(crop.width, 1920);
  assert.equal(crop.height, 320);
  assert.equal(crop.y, 760);
});

test("aligns the default subtitle strip crop to the bottom edge", () => {
  const crop = calculateImageCrop(1920, 1080, 1080, 180, {
    focusY: 1,
    scale: 1,
    offsetY: 0
  });
  assert.equal(crop.height, 320);
  assert.equal(crop.y + crop.height, 1080);
});

test("zooming out shows the whole image without stretching and keeps it inside its slot", () => {
  const crop = calculateImageCrop(1920, 1080, 1080, 180, { scale: 0.25, focusY: 1 });
  assert.equal(crop.width, 1920);
  assert.equal(crop.height, 1080);
  assert.equal(crop.drawWidth / crop.drawHeight, 1920 / 1080);
  assert.equal(crop.drawY + crop.drawHeight, 180);
  assert(crop.drawX >= 0);
  assert(crop.drawX + crop.drawWidth <= 1080);
  const top = calculateImageCrop(1920, 1080, 1080, 180, { scale: 0.25, focusY: 0 });
  assert.equal(top.drawY, 0);
});
