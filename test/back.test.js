import test from "node:test";
import assert from "node:assert/strict";

/** A browser with a history that, as a real one, goes back later and not at once. */
function browser(list = [{ state: { from: "/a" }, url: "/b" }], at = list.length - 1) {
  const target = new EventTarget();
  const history = {
    get state() {
      return list[at].state;
    },
    pushState: (state, _, url = list[at].url) => (list.splice(++at), list.push({ state, url })),
    replaceState: (state, _, url = list[at].url) => (list[at] = { state, url }),
    go: (steps) =>
      setTimeout(() => {
        if (!list[at + steps]) return;
        at += steps;
        target.dispatchEvent(new Event("popstate"));
      }, 5),
  };
  Object.defineProperty(globalThis, "history", { value: history, configurable: true });
  globalThis.window = target;
  return { history, list, log: () => list.map(({ state, url }, i) => `${i === at ? ">" : ""}${url}${state?.materiaLayer ? `+${state.materiaLayer}` : ""}${state?.dialog ? "+dialog" : ""}`).join(" ") };
}
let copy = 0;
const load = () => import(`../src/utils/back.js?${copy++}`);
const wait = (ms = 30) => new Promise((done) => setTimeout(done, ms));
/** Layers that log when "back" closes them. */
const stack = (openLayer) => {
  const closed = [];
  return { closed, open: (name, full) => openLayer(() => closed.push(name), full) };
};

test("open, back, open, close, back: the browser is on the page before", async () => {
  const { history, log } = browser([{ state: null, url: "/a" }, { state: { from: "/a" }, url: "/b" }]);
  const { closed, open } = stack((await load()).openLayer);
  open("full", true);
  await wait();
  assert.equal(log(), "/a /b >/b+1");
  assert.equal(history.state.from, "/a", "the entry keeps where the page came from");
  history.go(-1);
  await wait();
  assert.deepEqual(closed, ["full"]);
  const close = open("full", true);
  await wait();
  close();
  await wait();
  assert.equal(log(), "/a >/b /b+1", "the entry is behind us, and a new page removes it");
  history.go(-1);
  await wait();
  assert.equal(log(), ">/a /b /b+1");
  assert.deepEqual(closed, ["full"]);
});

test("only the top layer closes, and a layer that replaces another one takes its entry", async () => {
  const { history, log } = browser();
  const { closed, open } = stack((await load()).openLayer);
  open("alone");
  await wait();
  assert.equal(log(), ">/b", "a sheet without a full screen below it has no entry");
  open("full", true);
  const first = open("first");
  await wait();
  first();
  open("second");
  await wait();
  assert.equal(log(), "/b /b+1 >/b+2");
  history.go(-1);
  await wait();
  assert.deepEqual(closed, ["second"]);
  history.go(-1);
  await wait();
  assert.deepEqual(closed, ["second", "full"]);
});

test("closing and opening at once keeps the new full screen open", async () => {
  const { log } = browser();
  const { closed, open } = stack((await load()).openLayer);
  const close = open("one", true);
  await wait();
  close();
  await wait(1);
  open("two", true);
  await wait();
  assert.equal(log(), "/b >/b+1");
  assert.deepEqual(closed, []);
});

test("a dialog of Home Assistant on top keeps its entry", async () => {
  const { history, log } = browser();
  const { closed, open } = stack((await load()).openLayer);
  const close = open("full", true);
  await wait();
  history.replaceState({ ...history.state, opensDialog: true });
  history.pushState({ dialog: "more-info" });
  history.go(-1);
  await wait();
  assert.deepEqual(closed, []);
  open("sheet");
  await wait();
  assert.equal(history.state.opensDialog, undefined, "the sheet does not open a dialog");
  history.go(-1);
  await wait();
  history.pushState({ dialog: "more-info" });
  close();
  await wait();
  assert.equal(log(), "/b /b+1 >/b+dialog", "not our entry, so no step back");
  history.go(-1);
  await wait();
  assert.equal(log(), ">/b /b+1 /b+dialog", "and then over the entry without a layer");
});

test("a navigation starts from the page below, and leaves no full screen on the way back", async () => {
  const { history, log } = browser();
  const { openLayer, leaveLayers } = await load();
  const { closed, open } = stack(openLayer);
  assert.equal(leaveLayers(), null);
  open("full", true);
  open("sheet");
  await wait();
  await leaveLayers();
  assert.deepEqual(closed, ["sheet", "full"]);
  history.pushState({}, "", "/c");
  assert.equal(log(), "/b >/c");

  // A card of Home Assistant navigates without this.
  open("full", true);
  await wait();
  history.pushState({}, "", "/d");
  window.dispatchEvent(new Event("location-changed"));
  assert.equal(closed.length, 3);
  history.go(-1);
  await wait();
  assert.equal(log(), "/b >/c /c+1 /d");
});

test("after a reload, the entry of a full screen is skipped", async () => {
  const { log } = browser([{ state: null, url: "/b" }, { state: { materiaLayer: 1 }, url: "/b" }, { state: { materiaLayer: 2 }, url: "/b" }]);
  await load();
  await wait();
  assert.equal(log(), ">/b /b+1 /b+2");
});

test("without an entry to go back to, the page stays usable", async () => {
  const { log } = browser([{ state: { materiaLayer: 1, from: "/a" }, url: "/b" }]);
  const { openLayer } = await load();
  await wait(600);
  assert.equal(log(), ">/b");
  openLayer(() => {}, true);
  await wait();
  assert.equal(log(), "/b >/b+1");
});
