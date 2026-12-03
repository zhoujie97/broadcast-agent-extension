const publishDestinations = {
  xiaohongshu: "https://creator.xiaohongshu.com/publish/publish?source=official",
  douyin: "https://creator.douyin.com/creator-micro/content/upload?enter_from=dou_web"
};
const publishJobLifetime = 30 * 60 * 1000;
const publishRuns = new Map();
const finishedPublishJobs = new Map();
const publishAlarmName = "videomind-pending-publish";
const publishJobKey = tabId => `publishJob:${tabId}`;

async function finishPublishJob(tabId, job, result) {
  if (finishedPublishJobs.has(job.assetId)) return finishedPublishJobs.get(job.assetId);
  finishedPublishJobs.set(job.assetId, result);
  while (finishedPublishJobs.size > 128) finishedPublishJobs.delete(finishedPublishJobs.keys().next().value);
  await chrome.storage.session.remove(publishJobKey(tabId)).catch(() => {});
  await PublishStore.remove(job.assetId).catch(() => {});
  await chrome.runtime.sendMessage({ type: "PUBLISH_STATUS", assetId: job.assetId, ...result }).catch(() => {});
  const all = await chrome.storage.session.get(null);
  if (!Object.keys(all).some(key => key.startsWith("publishJob:"))) await chrome.alarms.clear(publishAlarmName);
  return result;
}

async function updatePublishJob(tabId, job) {
  const key = publishJobKey(tabId);
  const current = (await chrome.storage.session.get(key))[key];
  if (finishedPublishJobs.has(job.assetId) || current?.assetId !== job.assetId) return false;
  await chrome.storage.session.set({ [key]: job });
  if (finishedPublishJobs.has(job.assetId)) { await chrome.storage.session.remove(key); return false; }
  return true;
}

function runPublishJob(tabId) {
  if (publishRuns.has(tabId)) return publishRuns.get(tabId);
  const promise = attemptPublishJob(tabId).finally(() => publishRuns.delete(tabId));
  publishRuns.set(tabId, promise);
  return promise;
}

async function attemptPublishJob(tabId) {
  const job = (await chrome.storage.session.get(publishJobKey(tabId)))[publishJobKey(tabId)];
  if (!job) return { ok: true, state: "cancelled", message: "上传任务已结束。" };
  if (Date.now() - job.startedAt >= publishJobLifetime) {
    return finishPublishJob(tabId, job, { ok: true, state: "expired", message: "等待登录已超过 30 分钟，临时素材已清除，请重新发起上传。" });
  }
  if (job.committed) {
    // An interrupted worker must never attach the same file a second time.
    return finishPublishJob(tabId, job, { ok: true, state: "handed-off", message: "素材交接曾中断，请先检查发布页是否已接收，避免重复上传。" });
  }
  try {
    if (!(await PublishStore.get(job.assetId))) throw new Error("临时素材已释放，请重新上传。");
    if (!(await chrome.permissions.contains({ origins: [`${job.origin}/*`] }))) {
      return finishPublishJob(tabId, job, { ok: true, state: "manual", message: "已打开发布页；未获得平台页面权限，无法自动上传，可使用原有下载按钮保存素材。" });
    }
    let current;
    for (let attempt = 0; attempt < 40; attempt++) {
      current = await chrome.tabs.get(tabId);
      if (current.status === "complete") break;
      await new Promise(resolve => setTimeout(resolve, 500));
    }
    if (current.status !== "complete") return { ok: true, state: "queued", message: "正在等待平台页面加载，将自动继续上传。" };
    if (finishedPublishJobs.has(job.assetId)) return finishedPublishJobs.get(job.assetId);
    if (!current.url?.startsWith(job.origin + "/")) {
      if (!(await updatePublishJob(tabId, { ...job, awaitingLogin: true }))) return { ok: true, state: "cancelled", message: "上传任务已结束。" };
      return { ok: true, state: "queued", message: "请在平台完成登录，返回创作者页面后会自动继续上传，最多等待 30 分钟。" };
    }
    if (job.awaitingLogin && !/\/login(?:[/?]|$)/u.test(current.url) && !current.url.startsWith(job.destination.split("?")[0])) {
      await chrome.tabs.update(tabId, { url: job.destination });
      return { ok: true, state: "queued", message: "正在返回发布编辑页，将自动继续上传。" };
    }
    const results = await chrome.scripting.executeScript({ target: { tabId }, files: ["publish-bridge.js"] });
    const result = results[0]?.result || { ok: true, state: "manual", message: "未识别到上传页面，请使用原有下载按钮保存素材。" };
    if (result.state === "login") {
      const latest = (await chrome.storage.session.get(publishJobKey(tabId)))[publishJobKey(tabId)];
      if (!latest) return { ok: true, state: "cancelled", message: "上传任务已取消。" };
      if (!(await updatePublishJob(tabId, { ...latest, awaitingLogin: true }))) return { ok: true, state: "cancelled", message: "上传任务已结束。" };
      return { ok: true, state: "queued", message: "请在打开的平台页面登录，登录后将自动继续上传；最多等待 30 分钟。" };
    }
    return finishPublishJob(tabId, job, result);
  } catch (error) {
    return finishPublishJob(tabId, job, { ok: true, state: "failed", message: `自动上传未完成：${error.message || "无法连接平台页面"} 请检查发布页后重试。` });
  }
}

async function handlePublishMessage(message, sender) {
  if (["PUBLISH_OPEN", "PUBLISH_CANCEL", "PUBLISH_CANCEL_ALL"].includes(message.type)) {
    if (sender.url !== chrome.runtime.getURL("sidepanel.html")) throw new Error("仅可从创作面板发起上传操作。");
    if (message.type !== "PUBLISH_OPEN") {
      const jobs = await chrome.storage.session.get(null);
      for (const [key, job] of Object.entries(jobs)) {
        if (key.startsWith("publishJob:") && (message.type === "PUBLISH_CANCEL_ALL" || job.assetId === message.assetId)) {
          await finishPublishJob(Number(key.split(":")[1]), job, { ok: true, state: "cancelled", message: "已取消等待上传，临时素材已清除。" });
        }
      }
      return { ok: true };
    }
    const destination = publishDestinations[message.platform];
    if (!destination) throw new Error("不支持的发布平台。");
    const asset = await PublishStore.get(message.assetId);
    if (!asset) throw new Error("素材已释放，请重新点击上传。");
    const tab = await chrome.tabs.create({ url: destination, active: true });
    await chrome.storage.session.set({ [publishJobKey(tab.id)]: {
      assetId: asset.id, origin: new URL(destination).origin, destination, startedAt: Date.now(), awaitingLogin: false
    } });
    await chrome.alarms.create(publishAlarmName, { periodInMinutes: 1 });
    return runPublishJob(tab.id);
  }
  const key = publishJobKey(sender.tab?.id);
  const job = (await chrome.storage.session.get(key))[key];
  if (!job || sender.frameId !== 0 || new URL(sender.url).origin !== job.origin || Date.now() - job.startedAt >= publishJobLifetime) {
    throw new Error("上传会话已结束，请从插件重新上传。");
  }
  if (message.type === "PUBLISH_RESUME") {
    if (!publishRuns.has(sender.tab.id)) runPublishJob(sender.tab.id).catch(() => {});
    return { ok: true };
  }
  const asset = await PublishStore.get(job.assetId);
  if (!asset) throw new Error("素材已释放。");
  if (message.type === "PUBLISH_META") return { ok: true, protocolVersion: 2, name: asset.name, mime: asset.blob.type, size: asset.blob.size, kind: asset.kind, copy: asset.copy };
  if (message.type === "PUBLISH_COMMIT") {
    if (job.committed) throw new Error("素材已交接，请勿重复上传。");
    if (!(await updatePublishJob(sender.tab.id, { ...job, committed: true }))) throw new Error("上传任务已取消。");
    return { ok: true };
  }
  if (message.type === "PUBLISH_CHUNK") {
    const offset = Number(message.offset);
    if (!Number.isInteger(offset) || offset < 0 || offset >= asset.blob.size) throw new Error("无效的素材位置。");
    const bytes = new Uint8Array(await asset.blob.slice(offset, offset + 256 * 1024).arrayBuffer());
    let binary = "";
    for (let i = 0; i < bytes.length; i += 8192) binary += String.fromCharCode(...bytes.subarray(i, i + 8192));
    return { ok: true, data: btoa(binary), length: bytes.length };
  }
  throw new Error(`后台不支持上传指令 ${message.type}。请在浏览器扩展管理页重新加载 VideoMind，再关闭并重新打开插件后上传。`);
}

chrome.tabs.onUpdated.addListener((tabId, change) => {
  if (change.status === "complete") runPublishJob(tabId).catch(() => {});
});
chrome.tabs.onRemoved.addListener(async tabId => {
  const job = (await chrome.storage.session.get(publishJobKey(tabId)))[publishJobKey(tabId)];
  if (job) await finishPublishJob(tabId, job, { ok: true, state: "cancelled", message: "发布页已关闭，等待上传已取消。" });
});
chrome.alarms.onAlarm.addListener(async alarm => {
  if (alarm.name !== publishAlarmName) return;
  const jobs = await chrome.storage.session.get(null);
  await Promise.all(Object.keys(jobs).filter(key => key.startsWith("publishJob:")).map(key => runPublishJob(Number(key.split(":")[1])).catch(() => {})));
});
