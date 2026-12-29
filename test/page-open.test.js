import assert from "node:assert/strict";
import test from "node:test";
import { AWAY_MS, PageOpenController, revealDelta } from "../src/utils/page-open.js";

test("a page opens on connect and after more than a minute away", (t) => {
  t.mock.timers.enable({ apis: ["setTimeout", "Date"], now: 1000 });
  const listeners = new Set();
  globalThis.document = {
    hidden: false,
    addEventListener: (_, fn) => listeners.add(fn),
    removeEventListener: (_, fn) => listeners.delete(fn),
  };
  t.after(() => delete globalThis.document);
  const show = (visible) => {
    document.hidden = !visible;
    for (const fn of listeners) fn();
  };
  const calls = [];
  const page = new PageOpenController({ addController() {} }, (back) => calls.push(back));
  page.hostConnected();
  assert.deepEqual(calls, [false]);

  show(false);
  t.mock.timers.tick(AWAY_MS - 1);
  show(true);
  t.mock.timers.tick(5000);
  assert.deepEqual(calls, [false], "a short absence is the same visit");

  show(false);
  t.mock.timers.tick(AWAY_MS + 1);
  show(true);
  t.mock.timers.tick(5000);
  assert.deepEqual(calls, [false, true]);

  page.hostDisconnected();
  assert.equal(listeners.size, 0);
});

test("a rail only scrolls for an item that is out of view, and centres it", () => {
  const rail = { left: 100, right: 400 };
  assert.equal(revealDelta({ left: 100, right: 212 }, rail), 0);
  assert.equal(revealDelta({ left: 350, right: 450 }, rail), 150);
  assert.equal(revealDelta({ left: 0, right: 100 }, rail), -200);
});
