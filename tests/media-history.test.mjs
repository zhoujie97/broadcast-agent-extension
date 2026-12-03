import assert from "node:assert/strict";
import test from "node:test";
import vm from "node:vm";
import fs from "node:fs/promises";
import { IDBFactory, IDBObjectStore } from "fake-indexeddb";
const read = name => fs.readFile(new URL(`../extension/${name}`, import.meta.url), "utf8");
const [source, library, panel] = await Promise.all([read("media-history-store.js"), read("media-library.js"), read("sidepanel.js")]);
function store(indexedDB = new IDBFactory()) {
  const context = vm.createContext({ indexedDB }); vm.runInContext(source, context);
  return context.MediaHistoryStore;
}
test("saved images and videos survive reopening and list metadata without loading blobs", async () => {
  const db = new IDBFactory();
  const first = store(db);
  await first.put({ id: "image", kind: "image", name: "one.png", createdAt: 1, blob: new Blob(["image"], { type: "image/png" }) });
  await first.put({ id: "video", kind: "video", name: "two.mp4", createdAt: 2, blob: new Blob(["video"], { type: "video/mp4" }) });
  const reopened = store(db);
  const list = await reopened.list();
  assert.equal(list.length, 2);
  assert.ok(list.every(item => !Object.hasOwn(item, "blob") && item.size === 5));
  assert.equal(await (await reopened.get("video")).blob.text(), "video");
  await reopened.remove("image");
  assert.equal(await first.get("image"), undefined);
  assert.equal((await first.list()).length, 1);
  await first.clear();
  assert.equal((await reopened.list()).length, 0);
  assert.equal(await reopened.get("video"), undefined);
});
test("history save failures roll back both file and metadata writes", async () => {
  const history = store();
  const original = IDBObjectStore.prototype.put;
  IDBObjectStore.prototype.put = function (...args) {
    if (this.name === "metadata") throw new DOMException("Full", "QuotaExceededError");
    return original.apply(this, args);
  };
  try {
    await assert.rejects(history.put({ id: "failed", kind: "video", blob: new Blob(["bytes"]) }), { name: "QuotaExceededError" });
  } finally { IDBObjectStore.prototype.put = original; }
  assert.equal(await history.get("failed"), undefined);
  assert.equal((await history.list()).length, 0);
});
test("empty media cannot create an unusable history entry", async () => {
  const history = store();
  await assert.rejects(history.put({ id: "empty", kind: "image", blob: new Blob([]) }), /没有可保存/);
  assert.equal((await history.list()).length, 0);
});
test("cancelling the file picker does not close the collage dialog", () => {
  let handler, closed = 0;
  const dialog = { addEventListener(type, callback) { handler = callback; } };
  const context = vm.createContext({ elements: { collageDialog: dialog }, closeCollageDialog() { closed++; } });
  vm.runInContext(panel.slice(panel.indexOf('elements.collageDialog.addEventListener("cancel"'), panel.indexOf('elements.startVideoClipButton.addEventListener')), context);
  handler({ target: { type: "file" }, preventDefault() { throw Error("File cancel intercepted"); } });
  assert.equal(closed, 0);
  handler({ target: dialog, preventDefault() {} });
  assert.equal(closed, 1);
});
test("preview dragging pans the viewport and suppresses accidental crop selection", () => {
  const events = {};
  const viewport = { scrollLeft: 100, scrollTop: 200, classList: { add() {}, remove() {} },
    addEventListener(type, handler) { events[type] = handler; }, setPointerCapture() {}, style: { setProperty() {} } };
  const zoom = { addEventListener() {} };
  const context = vm.createContext({ ResizeObserver: class { observe() {} }, document: { querySelector: selector => selector === "#collage-preview-viewport" ? viewport : zoom } });
  vm.runInContext(library.slice(0, library.indexOf("const historyDialog")), context);
  events.pointerdown({ button: 0, pointerId: 1, clientX: 100, clientY: 100 });
  events.pointermove({ pointerId: 1, clientX: 80, clientY: 50, preventDefault() {} });
  assert.equal(viewport.scrollLeft, 120); assert.equal(viewport.scrollTop, 250);
  events.pointerup();
  let stopped = false;
  events.click({ preventDefault() {}, stopPropagation() { stopped = true; } });
  assert.equal(stopped, true);
  stopped = false;
  events.pointerdown({ button: 0, pointerId: 2, clientX: 80, clientY: 50 }); events.pointerup();
  events.click({ preventDefault() {}, stopPropagation() { stopped = true; } });
  assert.equal(stopped, false);
});
