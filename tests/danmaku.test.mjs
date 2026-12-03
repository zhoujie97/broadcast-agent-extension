import test from "node:test";
import assert from "node:assert/strict";
import vm from "node:vm";
import fs from "node:fs/promises";
const source = await fs.readFile(new URL("../extension/content.js", import.meta.url), "utf8");
const functions = source.slice(source.indexOf("function detectDanmakuState()"), source.indexOf("async function toggleFloatingPanel()"));
function setup(checked, works = true) {
  let clicks = 0;
  const input = checked === null ? null : { checked, click() { clicks++; if (works) this.checked = false; } };
  const wrapper = input ? { querySelector: () => input, click() { throw new Error("Clicked wrapper instead of checkbox"); } } : null;
  const context = vm.createContext({ observedVideo: null, findVideo: () => null, findPlayerContainer: () => null, document: { querySelector: () => wrapper }, setTimeout: resolve => resolve() });
  vm.runInContext(functions, context);
  return { context, clicks: () => clicks };
}
test("closing enabled danmaku verifies the switch changed", async () => {
  const fixture = setup(true);
  assert.equal(fixture.context.detectDanmakuState(), "on");
  assert.equal((await fixture.context.closeVideoDanmaku()).state, "off");
  assert.equal(fixture.clicks(), 1);
});
test("already disabled danmaku is never toggled back on", async () => {
  const fixture = setup(false);
  assert.equal((await fixture.context.closeVideoDanmaku()).ok, true);
  assert.equal(fixture.clicks(), 0);
});
test("missing or unresponsive switch does not report successful closure", async () => {
  const missing = setup(null), unchanged = setup(true, false);
  assert.equal((await missing.context.closeVideoDanmaku()).ok, false);
  assert.equal(missing.clicks(), 0);
  assert.equal((await unchanged.context.closeVideoDanmaku()).ok, false);
});

test("current state wins over stale hover text, and the active player scopes lookup", () => {
  const button = { querySelector: () => null, getAttribute: name => name === "aria-checked" ? "false" : "关闭弹幕", classList: { contains: () => false } };
  const context = vm.createContext({ observedVideo: {}, findPlayerContainer: () => ({ querySelector: () => button }), document: { querySelector() { throw Error("Must not use a different player's control"); } } });
  vm.runInContext(functions, context);
  assert.equal(context.detectDanmakuState(), "off");
});

test("waits for the player to update asynchronously without clicking twice", async () => {
  let ticks = 0, clicks = 0;
  const input = { checked: true, click() { clicks++; } };
  const context = vm.createContext({ observedVideo: null, findVideo: () => null, findPlayerContainer: () => null,
    document: { querySelector: () => ({ querySelector: () => input }) },
    setTimeout(resolve) { if (++ticks === 7) input.checked = false; resolve(); }
  });
  vm.runInContext(functions, context);
  assert.equal((await context.closeVideoDanmaku()).state, "off");
  assert.equal(clicks, 1); assert.equal(ticks, 7);
});
