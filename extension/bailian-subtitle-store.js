(function exposeBailianSubtitleStore(root) {
  const storeName = "transcripts";

  function open() {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open("videomind-bailian-subtitles", 1);
      request.onupgradeneeded = () => request.result.createObjectStore(storeName);
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  async function access(mode, operation) {
    const db = await open();
    try {
      return await new Promise((resolve, reject) => {
        const transaction = db.transaction(storeName, mode);
        transaction.onabort = () => reject(transaction.error || new Error("本地字幕缓存操作失败。"));
        const request = operation(transaction.objectStore(storeName));
        transaction.oncomplete = () => resolve(request.result);
      });
    } finally {
      db.close();
    }
  }

  root.BailianSubtitleStore = Object.freeze({
    get: (videoKey) => access("readonly", (store) => store.get(videoKey)),
    put: (videoKey, segments) => access("readwrite", (store) => store.put(segments, videoKey)),
    clear: () => access("readwrite", (store) => store.clear())
  });
})(globalThis);
