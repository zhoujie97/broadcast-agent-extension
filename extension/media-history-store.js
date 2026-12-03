/* Permanent, user-saved media is separate from expiring upload jobs. */
(function (root) {
  function open() {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open("videomind-media-history", 1);
      request.onupgradeneeded = () => {
        request.result.createObjectStore("files", { keyPath: "id" });
        request.result.createObjectStore("metadata", { keyPath: "id" });
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }
  async function access(names, mode, operation) {
    const db = await open();
    try {
      return await new Promise((resolve, reject) => {
        const tx = db.transaction(names, mode);
        let request;
        tx.oncomplete = () => resolve(request?.result);
        tx.onerror = () => reject(tx.error);
        tx.onabort = () => reject(tx.error || new Error("历史记录保存失败"));
        try { request = operation(tx); }
        catch (error) { tx.abort(); reject(error); }
      });
    } finally { db.close(); }
  }
  root.MediaHistoryStore = {
    async put(asset) {
      if (!asset.blob?.size || !["image", "video"].includes(asset.kind)) throw new Error("没有可保存的素材");
      const { blob, ...metadata } = asset;
      // Both stores commit together; listing history never reads video blobs into memory.
      return access(["files", "metadata"], "readwrite", tx => {
        tx.objectStore("files").put({ id: asset.id, blob });
        return tx.objectStore("metadata").put({ ...metadata, size: blob.size, mime: blob.type });
      });
    },
    list: () => access(["metadata"], "readonly", tx => tx.objectStore("metadata").getAll()),
    get: id => access(["files"], "readonly", tx => tx.objectStore("files").get(id)),
    remove: id => access(["files", "metadata"], "readwrite", tx => {
      tx.objectStore("files").delete(id);
      return tx.objectStore("metadata").delete(id);
    }),
    clear: () => access(["files", "metadata"], "readwrite", tx => {
      tx.objectStore("files").clear();
      return tx.objectStore("metadata").clear();
    })
  };
})(globalThis);
