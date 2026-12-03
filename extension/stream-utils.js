(function exposeStreamUtils(root) {
  function getSseData(block) {
    return String(block || "")
      .split(/\r?\n/u)
      .filter((line) => line.startsWith("data:"))
      .map((line) => line.slice(5).trimStart())
      .join("\n")
      .trim();
  }

  async function* readSseBlocks(body) {
    const reader = body.getReader();
    const decoder = new TextDecoder();
    let buffer = "";
    try {
      while (true) {
        const { done, value } = await reader.read();
        buffer += decoder.decode(value || new Uint8Array(), { stream: !done });
        const blocks = buffer.split(/\r?\n\r?\n/u);
        buffer = blocks.pop() || "";
        yield* blocks;
        if (done) break;
      }
      if (buffer.trim()) yield buffer;
    } finally {
      reader.releaseLock();
    }
  }

  function parseSseDataBlock(block) {
    const data = getSseData(block);
    if (!data || data === "[DONE]") return { done: data === "[DONE]" };
    try {
      const payload = JSON.parse(data);
      const choice = payload?.choices?.[0] || {};
      return {
        done: false,
        id: String(payload?.id || ""),
        model: String(payload?.model || ""),
        text: String(choice?.delta?.content || choice?.message?.content || ""),
        finishReason: choice?.finish_reason || null
      };
    } catch {
      return { done: false, invalid: true, text: "" };
    }
  }

  root.StreamUtils = Object.freeze({ getSseData, readSseBlocks, parseSseDataBlock });
})(globalThis);
