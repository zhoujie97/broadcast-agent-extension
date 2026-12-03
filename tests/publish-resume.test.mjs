import assert from "node:assert/strict";
import test from "node:test";
import vm from "node:vm";
import fs from "node:fs/promises";
const source = await fs.readFile(new URL("../extension/publish-background.js", import.meta.url), "utf8");
const panelSender = { url: "chrome-extension://test/sidepanel.html" };
const destination = "https://creator.douyin.com/creator-micro/content/upload?enter_from=dou_web";

function setup(shared = {}) {
  shared.stored ||= {}; shared.assets ||= { asset: { id: "asset", blob: { type: "image/png", size: 10 } } };
  shared.state ||= { loggedIn: false, url: destination, injections: 0, attachments: 0, clock: Date.now(), notifications: [] };
  const { stored, assets, state } = shared;
  const events = {};
  let context;
  const bridgeSender = () => ({ tab: { id: 42 }, frameId: 0, url: state.url });
  const chrome = {
    runtime: { getURL: path => `chrome-extension://test/${path}`, sendMessage: async message => state.notifications.push(message) },
    tabs: {
      onUpdated: { addListener: callback => { events.updated = callback; } },
      onRemoved: { addListener: callback => { events.removed = callback; } },
      create: async () => ({ id: 42 }), get: async () => ({ status: "complete", url: state.url }),
      update: async (_id, change) => { state.url = change.url; }
    },
    alarms: { onAlarm: { addListener: callback => { events.alarm = callback; } }, create: async () => {}, clear: async () => {} },
    permissions: { contains: async () => true },
    storage: { session: {
      get: async key => key === null ? structuredClone(stored) : { [key]: stored[key] && structuredClone(stored[key]) },
      set: async data => Object.assign(stored, structuredClone(data)), remove: async key => { delete stored[key]; }
    } },
    scripting: { executeScript: async () => {
      state.injections++;
      if (state.inject) return state.inject();
      if (!state.loggedIn) return [{ result: { ok: true, state: "login" } }];
      await context.handlePublishMessage({ type: "PUBLISH_COMMIT" }, bridgeSender());
      state.attachments++;
      return [{ result: { ok: true, state: "handed-off", message: "已交接" } }];
    } }
  };
  context = vm.createContext({ chrome, URL, Date: { now: () => state.clock }, setTimeout,
    PublishStore: { get: async id => assets[id], remove: async id => { delete assets[id]; } } });
  vm.runInContext(source, context);
  return { context, shared, stored, assets, state, events, bridgeSender,
    open: () => context.handlePublishMessage({ type: "PUBLISH_OPEN", platform: "douyin", assetId: "asset" }, panelSender) };
}

test("login keeps the asset, automatically resumes after login, then releases it exactly once", async () => {
  const app = setup();
  assert.equal((await app.open()).state, "queued");
  assert.ok(app.assets.asset); assert.ok(app.stored["publishJob:42"].awaitingLogin);
  assert.equal(app.state.attachments, 0);
  app.state.loggedIn = true;
  const [a, b] = await Promise.all([app.context.runPublishJob(42), app.context.runPublishJob(42)]);
  assert.equal(a.state, "handed-off"); assert.equal(b.state, "handed-off");
  assert.equal(app.state.attachments, 1); assert.equal(app.assets.asset, undefined);
  assert.equal(app.stored["publishJob:42"], undefined);
  await app.context.runPublishJob(42);
  assert.equal(app.state.attachments, 1);
});

test("pending login survives a worker restart and resumes through the alarm", async () => {
  const first = setup(); await first.open();
  const restarted = setup(first.shared);
  restarted.state.loggedIn = true;
  await restarted.events.alarm({ name: "videomind-pending-publish" });
  assert.equal(restarted.state.attachments, 1);
  assert.equal(restarted.assets.asset, undefined);
});

test("login dashboard is routed back to the upload editor", async () => {
  const app = setup(); await app.open();
  app.state.loggedIn = true; app.state.url = "https://creator.douyin.com/creator-micro/home";
  assert.equal((await app.context.runPublishJob(42)).state, "queued");
  assert.equal(app.state.url, destination);
  await app.context.runPublishJob(42);
  assert.equal(app.state.attachments, 1);
});

test("cancel, tab close and timeout all release pending media without uploading", async () => {
  for (const action of ["cancel", "close", "expire"]) {
    const app = setup(); await app.open();
    if (action === "cancel") await app.context.handlePublishMessage({ type: "PUBLISH_CANCEL", assetId: "asset" }, panelSender);
    if (action === "close") await app.events.removed(42);
    if (action === "expire") { app.state.clock += 31 * 60 * 1000; await app.events.alarm({ name: "videomind-pending-publish" }); }
    assert.equal(app.assets.asset, undefined); assert.equal(app.stored["publishJob:42"], undefined);
    app.state.loggedIn = true; await app.context.runPublishJob(42);
    assert.equal(app.state.attachments, 0);
  }
});

test("cancelling during login detection cannot resurrect a job", async () => {
  const app = setup(); await app.open();
  let finish;
  app.state.inject = () => new Promise(resolve => { finish = resolve; });
  const attempt = app.context.runPublishJob(42);
  await new Promise(resolve => setImmediate(resolve));
  await app.context.handlePublishMessage({ type: "PUBLISH_CANCEL", assetId: "asset" }, panelSender);
  finish([{ result: { ok: true, state: "login" } }]);
  assert.equal((await attempt).state, "cancelled");
  assert.equal(app.stored["publishJob:42"], undefined);
});

test("committed jobs are not uploaded again after interruption and foreign frames cannot commit", async () => {
  const app = setup(); await app.open();
  await assert.rejects(app.context.handlePublishMessage({ type: "PUBLISH_COMMIT" }, { ...app.bridgeSender(), url: "https://example.com/" }));
  await assert.rejects(app.context.handlePublishMessage({ type: "PUBLISH_COMMIT" }, { ...app.bridgeSender(), frameId: 2 }));
  await app.context.handlePublishMessage({ type: "PUBLISH_COMMIT" }, app.bridgeSender());
  await assert.rejects(app.context.handlePublishMessage({ type: "PUBLISH_COMMIT" }, app.bridgeSender()));
  app.state.loggedIn = true;
  const restarted = setup(app.shared);
  await restarted.context.runPublishJob(42);
  assert.equal(app.state.attachments, 0); assert.equal(app.assets.asset, undefined);
});
