(() => {
  const tokenPricePerMillion = {
    offPeak: { input: 1, output: 4 },
    peak: { input: 2, output: 8 }
  };
  const bailianPerSecond = 0.00022;
  // Typical input and output token ranges for one action, including its supporting model calls.
  const workloads = {
    overview: { input: [4000, 50000], output: [2000, 14000] },
    clips: { input: [2500, 37000], output: [700, 3200] },
    correction: { input: [5500, 41000], output: [1000, 8500] },
    guests: { input: [2500, 21000], output: [300, 3000] },
    remixShort: { input: [4000, 48000], output: [1000, 5000] },
    remixMedium: { input: [4000, 48000], output: [2000, 7000] },
    remixLong: { input: [4000, 48000], output: [3500, 9000] },
    question: { input: [3500, 30000], output: [400, 4000] },
    followup: { input: [7000, 46000], output: [1700, 18000] },
    insight: { input: [250, 1700], output: [150, 900] },
    collage: { input: [500, 9500], output: [80, 600] }
  };
  const basis = "按常见用量和公开单价估算，实际费用随字幕长度、联网用量及计费时段变化，以服务商账单为准。";

  function formatMoney(amount) {
    const decimals = amount >= 1 ? 2 : 3;
    return `¥${amount.toFixed(decimals).replace(/(\.\d{2})0$/, "$1")}`;
  }

  function formatEstimate(feature) {
    if (feature === "deepseekKey") return "保存或验证估算低于 ¥0.001 / 次";
    const workload = workloads[feature];
    if (!workload) return "";
    const { input, output } = workload;
    const { offPeak, peak } = tokenPricePerMillion;
    const low = (input[0] * offPeak.input + output[0] * offPeak.output) / 1e6;
    const high = (input[1] * peak.input + output[1] * peak.output) / 1e6;
    return `约 ${formatMoney(low)}–${formatMoney(high)} / 次`;
  }

  function formatBailianEstimate(seconds, hasMultipleParts = false) {
    const duration = Number(seconds);
    const videoLabel = hasMultipleParts ? "当前分集" : "本视频";
    return Number.isFinite(duration) && duration > 0
      ? `${videoLabel}约 ${formatMoney(Math.max(0.001, duration * bailianPerSecond))}，按音频时长计费`
      : `约 ${formatMoney(60 * bailianPerSecond)} / 分钟，按音频时长计费`;
  }

  globalThis.VideoMindCosts = { basis, formatEstimate, formatBailianEstimate };
})();
