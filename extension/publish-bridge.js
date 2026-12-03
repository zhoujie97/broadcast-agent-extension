// Runs only in the publishing tab explicitly opened by the user. Never submits a post.
async function fillPublicationCopy(copy, { attempts = 90, delay = 500 } = {}) {
  if (!copy?.text?.trim()) return { filled: false, reason: "empty" };
  const visible = node => node.getClientRects().length > 0 && getComputedStyle(node).visibility !== "hidden" && !node.disabled && !node.readOnly;
  const hint = node => ["placeholder", "data-placeholder", "aria-label"].map(name => node.getAttribute(name) || "").join(" ");
  const value = node => String(node.isContentEditable ? node.textContent : node.value || "").replace(/\u200b/gu, "").trim();
  function write(node, text) {
    if (value(node)) return false; // Never replace a user's/platform's existing draft.
    node.focus();
    if (node.isContentEditable) {
      const range = document.createRange(); range.selectNodeContents(node);
      const selection = window.getSelection(); selection.removeAllRanges(); selection.addRange(range);
      if (!document.execCommand("insertText", false, text)) node.textContent = text;
    } else {
      const prototype = node.tagName === "TEXTAREA" ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
      Object.getOwnPropertyDescriptor(prototype, "value").set.call(node, text);
    }
    node.dispatchEvent(new Event("input", { bubbles: true }));
    node.dispatchEvent(new Event("change", { bubbles: true }));
    return value(node).replace(/\s/gu, "") === text.trim().replace(/\s/gu, "");
  }
  let titleFilled = false;
  for (let attempt = 0; attempt < attempts; attempt++) {
    const fields = [...document.querySelectorAll('input:not([type="file"]),textarea,[contenteditable="true"]')].filter(visible);
    const title = fields.find(node => /标题|作品名称/u.test(hint(node)));
    if (title && !titleFilled && copy.title) {
      titleFilled = write(title, copy.title.slice(0, location.hostname === "creator.xiaohongshu.com" ? 20 : 30));
    }
    const body = fields.find(node => node !== title &&
      (/正文|描述|介绍|分享|内容|说点/u.test(hint(node)) || (node.isContentEditable && node.matches('.ql-editor,.ProseMirror,[data-slate-editor="true"]'))));
    if (body) {
      if (value(body)) return { filled: false, titleFilled, reason: "existing" };
      const limit = body.maxLength > 0 ? body.maxLength : (location.hostname === "creator.xiaohongshu.com" ? 1000 : 2000);
      if (copy.text.length > limit) return { filled: false, titleFilled, reason: "too-long" };
      const filled = write(body, copy.text);
      await new Promise(resolve => setTimeout(resolve, delay));
      const retained = body.isConnected && value(body).replace(/\s/gu, "") === copy.text.trim().replace(/\s/gu, "");
      return { filled: filled && retained, titleFilled, reason: filled && retained ? "filled" : "rejected" };
    }
    await new Promise(resolve => setTimeout(resolve, delay));
  }
  return { filled: false, titleFilled, reason: "not-found" };
}
(async () => {
  const send = async message => {
    const response = await chrome.runtime.sendMessage(message);
    if (!response?.ok) {
      const detail = response?.error?.message || "读取素材失败";
      if (/未知的上传操作|不支持上传指令/u.test(detail)) throw new Error("上传组件版本未同步。请在浏览器扩展管理页重新加载 VideoMind，再关闭并重新打开插件后上传。");
      throw new Error(`${message.type}：${detail}`);
    }
    return response;
  };
  const visible = node => !!node && node.getClientRects().length > 0 && getComputedStyle(node).visibility !== "hidden";
  const loginVisible = () => /\/login(?:[/?]|$)/u.test(location.href) ||
    [...document.querySelectorAll('input[type="tel"], input[placeholder*="手机号"], input[placeholder*="验证码"]')].some(visible) ||
    [...document.querySelectorAll('h1,h2,h3,[role="dialog"]')].some(node => visible(node) && /扫码登录|登录后发布|登录创作者/u.test(node.textContent));
  function watchLogin() {
    if (window.__videoMindLoginTimer) clearInterval(window.__videoMindLoginTimer);
    const startedAt = Date.now();
    window.__videoMindLoginTimer = setInterval(async () => {
      if (Date.now() - startedAt > 30 * 60 * 1000) { clearInterval(window.__videoMindLoginTimer); return; }
      if (loginVisible()) return;
      if (!document.querySelector('input[type="file"]')) return;
      clearInterval(window.__videoMindLoginTimer);
      await send({ type: "PUBLISH_RESUME" }).catch(() => {});
    }, 2000);
  }
  try {
    const meta = await send({ type: "PUBLISH_META" });
    // Check before transferring bytes: an unpacked update may leave the old worker running.
    if (meta.protocolVersion !== 2) throw new Error("上传组件版本未同步。请在浏览器扩展管理页重新加载 VideoMind，再关闭并重新打开插件后上传。");
    const xhs = location.hostname === "creator.xiaohongshu.com";
    const label = meta.kind === "collage" ? (xhs ? "上传图文" : "发布图文") : (xhs ? "上传视频" : "发布视频");
    let input;
    for (let attempt = 0; attempt < 30; attempt++) {
      if (loginVisible()) { watchLogin(); return { ok: true, state: "login", message: "请先登录，登录后将自动继续上传。" }; }
      const tab = [...document.querySelectorAll('button,[role="tab"],a,span,div')]
        .find(node => visible(node) && node.children.length === 0 && node.textContent.trim() === label);
      // Only click the media-type navigation, never the final publish button.
      if (tab && attempt % 5 === 0) tab.click();
      input = [...document.querySelectorAll('input[type="file"]')].find(node => {
        const accept = node.accept.toLowerCase();
        return !node.disabled && (meta.kind === "collage" ? /image|\.png|\.jpg/u.test(accept) : /video|\.mp4|\.mov|\.webm/u.test(accept));
      });
      if (input) break;
      await new Promise(resolve => setTimeout(resolve, 500));
    }
    if (!input) return { ok: true, state: "manual", message: "未能识别平台上传控件。若尚未登录，请登录后返回重试；也可下载后手动上传。" };
    const extension = meta.name.split(".").pop().toLowerCase();
    const accepted = input.accept.toLowerCase().split(",").map(value => value.trim());
    if (!accepted.some(value => value === `.${extension}` || value === meta.mime.split(";")[0] || value === `${meta.mime.split("/")[0]}/*` || value === "*/*")) {
      return { ok: true, state: "manual", message: `平台当前上传控件不接受 ${extension.toUpperCase()}。请下载素材；视频可转换为 MP4 后手动上传。` };
    }
    const chunks = [];
    for (let offset = 0; offset < meta.size;) {
      const chunk = await send({ type: "PUBLISH_CHUNK", offset });
      chunks.push(Uint8Array.from(atob(chunk.data), character => character.charCodeAt(0)));
      offset += chunk.length;
    }
    // Match a native file picker: File.type contains the media type, not recorder codec parameters.
    const fileMime = meta.mime.split(";")[0].trim().toLowerCase();
    const file = new File(chunks, meta.name, { type: fileMime, lastModified: Date.now() });
    const transfer = new DataTransfer(); transfer.items.add(file);
    await send({ type: "PUBLISH_COMMIT" });
    input.files = transfer.files;
    input.dispatchEvent(new Event("input", { bubbles: true }));
    input.dispatchEvent(new Event("change", { bubbles: true }));
    const copyResult = await fillPublicationCopy(meta.copy).catch(() => ({ filled: false, reason: "rejected" }));
    const uploadFailure = await detectPlatformUploadFailure();
    if (uploadFailure) return { ok: true, state: "failed", message: `平台报告上传失败：${uploadFailure}。请在平台点击重新上传，或返回插件重试。` };
    const copyMessage = copyResult.filled
      ? "文案与 #标签 已填入编辑区，请确认平台话题关联和内容后自行发布。"
      : copyResult.reason === "existing"
        ? "平台已有文案，未覆盖；请在发布页自行检查和编辑。"
        : copyResult.reason === "too-long"
          ? "文案超过平台字数限制，请返回插件缩短或复制后手动编辑。"
          : "尚未自动填入文案，请在发布页手动编辑；视频处理较慢时需等待平台完成。";
    return { ok: true, state: "handed-off", copyFilled: copyResult.filled, message: `素材已交给平台上传控件，请确认上传结果。${copyMessage}` };
  } catch (error) {
    return { ok: true, state: "failed", message: error.message };
  }
})();

async function detectPlatformUploadFailure({ attempts = 12, delay = 500 } = {}) {
  for (let attempt = 0; attempt < attempts; attempt++) {
    const nodes = [...document.querySelectorAll('[role="alert"],div,span,p')];
    const failed = nodes.find(node => {
      const text = node.textContent?.trim() || "";
      return text.length < 120 && /上传失败|网络异常|文件格式不支持|视频格式不支持/u.test(text) &&
        node.getClientRects().length > 0 && getComputedStyle(node).visibility !== "hidden";
    });
    if (failed) return failed.textContent.trim();
    await new Promise(resolve => setTimeout(resolve, delay));
  }
  return "";
}
