(function (root) {
  function open() {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open("videomind-publish", 1);
      request.onupgradeneeded = () => request.result.createObjectStore("assets", { keyPath: "id" });
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }
  async function access(mode, operation) {
    const db = await open();
    try {
      return await new Promise((resolve, reject) => {
        const tx = db.transaction("assets", mode);
        const request = operation(tx.objectStore("assets"));
        tx.oncomplete = () => resolve(request?.result);
        tx.onerror = () => reject(tx.error);
        tx.onabort = () => reject(tx.error || new Error("素材暂存失败"));
      });
    } finally { db.close(); }
  }
  root.PublishStore = {
    put: asset => access("readwrite", store => store.put(asset)),
    get: id => access("readonly", store => store.get(id)),
    remove: id => access("readwrite", store => store.delete(id)),
    clear: () => access("readwrite", store => store.clear()),
    async cleanup() {
      const db = await open();
      try {
        await new Promise((resolve, reject) => {
          const tx = db.transaction("assets", "readwrite");
          const request = tx.objectStore("assets").openCursor();
          request.onsuccess = () => {
            const cursor = request.result;
            if (!cursor) return;
            if (Date.now() - cursor.value.createdAt > 30 * 60 * 1000) cursor.delete();
            cursor.continue();
          };
          tx.oncomplete = resolve; tx.onerror = () => reject(tx.error);
        });
      } finally { db.close(); }
    }
  };
})(globalThis);
