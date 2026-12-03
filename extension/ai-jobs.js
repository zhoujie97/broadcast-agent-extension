const pendingAiJobs = new Map();
const completedAiJobs = new Map();
let aiRecoveryGeneration = 0;
async function clearAiJobCache() {
  aiRecoveryGeneration += 1;
  completedAiJobs.clear();
  const all = await chrome.storage.session.get(null);
  const keys = Object.keys(all).filter(key => key.startsWith("aiJob:"));
  if (keys.length) await chrome.storage.session.remove(keys);
}
async function runRecoverableAiJob(message, generate) {
  const generation = aiRecoveryGeneration;
  const key = `aiJob:${message.requestId}`;
  const fingerprint = JSON.stringify({ type: message.type, payload: message.payload, force: message.force === true });
  const stored = completedAiJobs.get(key) || (await chrome.storage.session.get(key).catch(() => ({})))[key];
  if (stored?.fingerprint === fingerprint && stored.response?.ok) return stored.response;
  const pending = pendingAiJobs.get(key);
  if (pending) {
    if (pending.fingerprint !== fingerprint) throw new Error("重试请求与原任务不一致，请重新生成。");
    return pending.promise;
  }
  const promise = (async () => {
    const response = await generate();
    if (response?.ok && generation === aiRecoveryGeneration) {
      // Keep the successful response even when session storage is full/unavailable.
      const entry = { fingerprint, response, savedAt: Date.now() };
      completedAiJobs.set(key, entry);
      while (completedAiJobs.size > 12) completedAiJobs.delete(completedAiJobs.keys().next().value);
      try {
        const all = await chrome.storage.session.get(null);
        const expired = Object.keys(all).filter(k => k.startsWith("aiJob:") && k !== key)
          .sort((a, b) => all[b].savedAt - all[a].savedAt).slice(11);
        if (expired.length) await chrome.storage.session.remove(expired);
        if (generation === aiRecoveryGeneration) await chrome.storage.session.set({ [key]: entry });
      } catch {
        // Recovery remains available in this worker; never turn a valid result into an API failure.
      }
    }
    return response;
  })();
  pendingAiJobs.set(key, { fingerprint, promise });
  try { return await promise; } finally { pendingAiJobs.delete(key); }
}
