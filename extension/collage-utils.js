(function exposeCollageUtils(root) {
  const fillerPattern = /^(?:嗯+|啊+|哦+|呃+|对+|是+|好+|然后|就是|这个|那个)[。！？，、…\s]*$/u;

  function segmentsInRange(segments, from, to) {
    const start = Math.max(0, Number(from) || 0);
    const end = Math.max(start, Number(to) || start);
    return (Array.isArray(segments) ? segments : [])
      .map((segment, index) => ({
        ...segment,
        id: segment?.id ?? `subtitle-${index}`,
        from: Number(segment?.from) || 0,
        to: Number(segment?.to) || Number(segment?.from) || 0,
        text: String(segment?.text || segment?.content || "").replace(/\s+/gu, " ").trim()
      }))
      .filter((segment) =>
        segment.text &&
        segment.to >= start &&
        segment.from <= end
      )
      .sort((a, b) => a.from - b.from || a.to - b.to);
  }

  function defaultCollageSegments(segments, from, to, limit = 5) {
    const maximum = Math.max(1, Math.min(10, Number(limit) || 5));
    const ranged = segmentsInRange(segments, from, to);
    const meaningful = ranged.filter((segment) =>
      segment.text.replace(/[\p{P}\p{S}\s]/gu, "").length >= 4 &&
      !fillerPattern.test(segment.text)
    );
    const candidates = meaningful.length >= 2 ? meaningful : ranged;
    if (candidates.length <= maximum) return candidates;

    const selected = [];
    for (let index = 0; index < maximum; index += 1) {
      const candidateIndex = Math.round(index * (candidates.length - 1) / (maximum - 1));
      const candidate = candidates[candidateIndex];
      if (candidate && !selected.some((item) => item.id === candidate.id)) {
        selected.push(candidate);
      }
    }
    return selected;
  }

  function createCollageLayout(itemCount, coverHeight = 560, width = 1080, height = 1440) {
    const count = Math.max(1, Math.min(20, Number(itemCount) || 1));
    const safeWidth = Math.max(320, Number(width) || 1080);
    const safeHeight = Math.max(480, Number(height) || 1440);
    const minimumStripHeight = count > 16 ? 32 : count > 10 ? 48 : 80;
    const safeCoverHeight = Math.round(Math.min(
      safeHeight - Math.max(1, count - 1) * minimumStripHeight,
      Math.max(240, Number(coverHeight) || 560)
    ));
    const remainingCount = Math.max(0, count - 1);
    const stripHeight = remainingCount
      ? (safeHeight - safeCoverHeight) / remainingCount
      : safeHeight - safeCoverHeight;
    const boxes = [{ x: 0, y: 0, width: safeWidth, height: safeCoverHeight, role: "cover" }];
    for (let index = 0; index < remainingCount; index += 1) {
      const y = safeCoverHeight + stripHeight * index;
      const nextY = index === remainingCount - 1 ? safeHeight : safeCoverHeight + stripHeight * (index + 1);
      boxes.push({
        x: 0,
        y: Math.round(y),
        width: safeWidth,
        height: Math.round(nextY) - Math.round(y),
        role: "strip"
      });
    }
    return { width: safeWidth, height: safeHeight, coverHeight: safeCoverHeight, boxes };
  }

  function calculateImageCrop(
    sourceWidth,
    sourceHeight,
    destinationWidth,
    destinationHeight,
    options = {}
  ) {
    const sw = Math.max(1, Number(sourceWidth) || 1);
    const sh = Math.max(1, Number(sourceHeight) || 1);
    const dw = Math.max(1, Number(destinationWidth) || 1);
    const dh = Math.max(1, Number(destinationHeight) || 1);
    const zoom = Math.min(1.8, Math.max(0.25, Number(options.scale) || 1));
    const focusY = Math.min(1, Math.max(0, Number.isFinite(Number(options.focusY)) ? Number(options.focusY) : 0.5));
    const offsetY = Math.min(0.35, Math.max(-0.35, Number(options.offsetY) || 0));
    const baseScale = Math.max(dw / sw, dh / sh) * zoom;
    const cropWidth = Math.min(sw, dw / baseScale);
    const cropHeight = Math.min(sh, dh / baseScale);
    const sourceX = Math.min(sw - cropWidth, Math.max(0, (sw - cropWidth) / 2));
    const centerY = sh * focusY + sh * offsetY;
    const sourceY = Math.min(sh - cropHeight, Math.max(0, centerY - cropHeight / 2));
    return {
      x: sourceX,
      y: sourceY,
      width: cropWidth,
      height: cropHeight,
      drawX: (dw - cropWidth * baseScale) / 2,
      drawY: (dh - cropHeight * baseScale) * focusY,
      drawWidth: cropWidth * baseScale,
      drawHeight: cropHeight * baseScale
    };
  }

  root.CollageUtils = Object.freeze({
    calculateImageCrop,
    createCollageLayout,
    defaultCollageSegments,
    segmentsInRange
  });
})(globalThis);
