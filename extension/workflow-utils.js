(function (root) {
  function progress(elapsedMs) {
    // An estimated experience indicator, never a measure of model completion.
    const seconds = Math.max(0, elapsedMs) / 1000;
    // Faster initial feedback; slow down near completion. 100 is only set on a real result.
    if (seconds <= 10) return Math.floor(5 + seconds * 4.5);
    if (seconds <= 30) return Math.floor(50 + (seconds - 10) * 1.5);
    if (seconds <= 90) return Math.floor(80 + (seconds - 30) * 15 / 60);
    return Math.min(99, Math.floor(95 + (seconds - 90) / 15));
  }
  function classifyError(error, online = true) {
    const status = Number(error?.details?.status);
    const code = String(error?.code || "");
    const message = String(error?.message || "");
    if (status === 401 || /KEY_REQUIRED|INVALID_KEY/u.test(code)) return { kind: "key", retry: false, message: "API Key 未配置或已失效，请在 AI 设置中检查密钥。" };
    if (status === 402 || /余额|balance|insufficient/iu.test(message)) return { kind: "balance", retry: false, message: "AI 账户余额不足，请充值后重新生成。" };
    if (status === 403) return { kind: "permission", retry: false, message: "AI 服务拒绝了访问，请检查账户或模型使用权限。" };
    if (status === 429 || status >= 500) return { kind: "busy", retry: true, message: "AI 服务暂时繁忙或请求过于频繁，请稍后重试。" };
    if (!online || /NETWORK|TIMEOUT|MESSAGE_FAILED/u.test(code) || /fetch|network|网络|断开|message port/iu.test(message)) return { kind: "network", retry: true, message: "连接中断，请联网后重试。会优先恢复已接收的完整结果；没有完整结果时需重新生成，可能再次计费。" };
    if (/CONSENT/u.test(code)) return { kind: "consent", retry: false, message: "请先在 AI 设置中确认数据使用授权。" };
    if (/INVALID|INCOMPLETE|EMPTY/u.test(code)) return { kind: "result", retry: true, message: "AI 返回的内容不完整或格式异常，请重试。" };
    return { kind: "unknown", retry: true, message: message || "生成未完成，请重试。" };
  }
  function wrapText(context, text, width) {
    const lines = [];
    for (const paragraph of String(text).split(/\n/u)) {
      let line = "";
      for (const char of paragraph) {
        if (line && context.measureText(line + char).width > width) { lines.push(line); line = ""; }
        line += char;
      }
      lines.push(line);
    }
    return lines;
  }
  function drawSubtitle(ctx, box, subtitle) {
    if (!subtitle?.enabled || !subtitle.text?.trim()) return;
    ctx.save();
    ctx.beginPath(); ctx.rect(box.x, box.y, box.width, box.height); ctx.clip();
    let size = Math.min(Number(subtitle.size) || 36, box.height * 0.36);
    const xRatio = Math.min(.85, Math.max(.15, subtitle.x ?? .5));
    const maxWidth = box.width * Math.min(.92, 2 * Math.min(xRatio, 1 - xRatio) - .04);
    const family = subtitle.style === "serif" ? '"Songti SC", SimSun, serif' : '"PingFang SC", "Microsoft YaHei", sans-serif';
    let lines;
    do {
      ctx.font = `600 ${size}px ${family}`;
      lines = wrapText(ctx, subtitle.text, maxWidth);
      if (lines.length * size * 1.3 <= box.height * .88 || size <= 8) break;
      size -= 1;
    } while (true);
    const height = lines.length * size * 1.3;
    const x = box.x + box.width * xRatio;
    const top = box.y + Math.max(4, Math.min(box.height - height - 4, box.height * (subtitle.y ?? .8) - height / 2));
    ctx.textAlign = "center"; ctx.textBaseline = "top";
    ctx.lineJoin = "round"; ctx.lineWidth = Math.max(2, size / 10);
    for (const [index, line] of lines.entries()) {
      const y = top + index * size * 1.3;
      if (subtitle.style === "card") {
        ctx.fillStyle = "rgba(0,0,0,.7)";
        const width = ctx.measureText(line).width;
        ctx.fillRect(x - width / 2 - 8, y - 2, width + 16, size * 1.25);
      }
      ctx.strokeStyle = "rgba(0,0,0,.9)"; ctx.strokeText(line, x, y);
      ctx.fillStyle = subtitle.style === "yellow" ? "#ffe46b" : "#fff";
      ctx.fillText(line, x, y);
    }
    ctx.restore();
  }
  const watermarkLayers = new WeakMap();
  function drawWatermark(ctx, width, height, mark, cache = true) {
    if (!mark?.enabled || !mark.text?.trim()) return;
    // Rasterize the tiled pattern once, not hundreds of text draws per video frame.
    if (cache && mark.style === "diagonal" && typeof document !== "undefined") {
      const key = JSON.stringify([width, height, mark]);
      let layer = watermarkLayers.get(ctx);
      if (layer?.key !== key) {
        const canvas = document.createElement("canvas");
        canvas.width = width; canvas.height = height;
        drawWatermark(canvas.getContext("2d"), width, height, mark, false);
        layer = { key, canvas };
        watermarkLayers.set(ctx, layer);
      }
      ctx.drawImage(layer.canvas, 0, 0);
      return;
    }
    ctx.save();
    ctx.globalAlpha = Math.max(.1, Math.min(1, Number(mark.opacity) || .6));
    const size = Math.max(12, Math.min(Number(mark.size) || width / 32, 96, height / 4));
    ctx.font = `600 ${size}px sans-serif`; ctx.textBaseline = "middle";
    const position = mark.position || "bottom-right";
    const left = position.includes("left"); const top = position.includes("top");
    ctx.textAlign = left ? "left" : "right";
    const x = left ? size : width - size;
    const y = top ? size * 1.4 : height - size * 1.4;
    ctx.lineWidth = Math.max(1, size / 12); ctx.strokeStyle = "#000"; ctx.fillStyle = "#fff";
    const text = mark.text.slice(0, 40);
    if (mark.style === "diagonal") {
      ctx.font = `italic 600 ${size}px sans-serif`;
      ctx.textAlign = "center";
      ctx.translate(width / 2, height / 2);
      ctx.rotate(-Math.PI / 6);
      const extent = Math.hypot(width, height) / 2;
      const stepX = Math.min(width * .75, Math.max(size * 9, ctx.measureText(text).width + size * 3));
      const stepY = size * 5;
      for (let row = -Math.ceil(extent / stepY); row <= Math.ceil(extent / stepY); row++) {
        for (let column = -Math.ceil(extent / stepX); column <= Math.ceil(extent / stepX); column++) {
          const dx = column * stepX + (Math.abs(row) % 2) * stepX / 2;
          ctx.strokeText(text, dx, row * stepY, stepX - size);
          ctx.fillText(text, dx, row * stepY, stepX - size);
        }
      }
      ctx.restore();
      return;
    }
    if (mark.style === "badge") {
      const badgeWidth = Math.min(width - size * 2, ctx.measureText(text).width) + size * .8;
      ctx.fillStyle = "rgba(20,25,40,.75)";
      ctx.fillRect(left ? x - size * .4 : x - badgeWidth + size * .4, y - size * .85, badgeWidth, size * 1.7);
      ctx.fillStyle = "#fff";
    }
    ctx.strokeText(mark.text.slice(0, 40), x, y, width - size * 2);
    ctx.fillText(mark.text.slice(0, 40), x, y, width - size * 2);
    ctx.restore();
  }
  function normalizeTags(tags) {
    const items = Array.isArray(tags) ? tags : String(tags || "").split(/[\s#＃,，;；]+/u);
    return [...new Set(items.map(tag => String(tag).replace(/[^\p{L}\p{N}_]/gu, "").slice(0, 20)).filter(Boolean))].slice(0, 5);
  }
  function publicationCopy(clip = {}) {
    const tags = normalizeTags(clip.tags);
    return {
      title: String(clip.title || "值得回看的访谈片段").slice(0, 80),
      caption: String(clip.copyRecommendation || clip.whyRecommended || (clip.quote ? `这段对话值得回看：“${clip.quote}”` : "分享一段值得停下来认真听的对话。")).slice(0, 1000),
      tags: tags.length ? tags : ["访谈分享", "深度对话", "值得回看"]
    };
  }
  function publicationText(copy) {
    return [String(copy.caption || "").trim(), normalizeTags(copy.tags).map(tag => `#${tag}`).join(" ")].filter(Boolean).join("\n\n");
  }
  root.WorkflowUtils = { progress, classifyError, drawSubtitle, drawWatermark, normalizeTags, publicationCopy, publicationText };
})(globalThis);
