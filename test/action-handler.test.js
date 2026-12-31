import assert from "node:assert/strict";
import test from "node:test";
import { ActionMixin } from "../src/utils/action-handler.js";

class Harness extends ActionMixin(EventTarget) {
  constructor(callService) {
    super();
    this.config = { entity: "switch.test" };
    this.hass = { callService, states: {}, user: { id: "test" } };
  }

  addController(controller) {
    (this.controllers ??= new Set()).add(controller);
  }

  // Haptics are integration polish, not part of these result-contract tests.
  _fireHaptic() {}
}

test("service calls resolve to an explicit success result", async () => {
  const card = new Harness(async () => "done");
  assert.deepEqual(await card._callService("switch", "turn_on", {}), {
    ok: true,
    value: "done",
  });
});

test("service failures stay observable without becoming unhandled rejections", async () => {
  const failure = new Error("backend refused");
  const card = new Harness(async () => { throw failure; });
  let notification;
  card.addEventListener("hass-notification", (event) => { notification = event.detail; });

  const result = await card._callService("switch", "turn_on", {});
  assert.equal(result.ok, false);
  assert.equal(result.error, failure);
  assert.equal(notification.message, "backend refused");
});

test("perform-action returns the service outcome to transactional callers", async () => {
  const failure = new Error("not saved");
  const card = new Harness(async () => { throw failure; });
  const result = await card._handleAction({
    action: "perform-action",
    perform_action: "scheduler.edit",
    data: { entity_id: "switch.schedule_test" },
  });

  assert.equal(result.ok, false);
  assert.equal(result.error, failure);
});

/** Runs a navigate action against a fake history entry; returns what it wrote. */
function navigateFrom(state, action) {
  const saved = { history: globalThis.history, location: globalThis.location };
  const calls = [];
  const define = (key, value) => Object.defineProperty(globalThis, key, { value, configurable: true, writable: true });
  define("history", {
    state,
    pushState: (s, _t, url) => calls.push({ method: "push", state: s, url }),
    replaceState: (s, _t, url) => calls.push({ method: "replace", state: s, url }),
  });
  define("location", { pathname: "/lovelace/devices" });
  try {
    new Harness(async () => {})._handleAction({ action: "navigate", ...action });
  } finally {
    define("history", saved.history);
    define("location", saved.location);
  }
  return calls;
}

test("navigate records the page it left, so a subview's back button returns there", () => {
  assert.deepEqual(navigateFrom(null, { navigation_path: "/lovelace/robot" }), [
    { method: "push", state: { from: "/lovelace/devices" }, url: "/lovelace/robot" },
  ]);
});

test("a replacing navigate keeps the page behind the replaced entry", () => {
  const replace = { navigation_path: "/lovelace/robot", navigation_replace: true };
  assert.deepEqual(navigateFrom({ from: "/lovelace/home", root: true, dialog: "x" }, replace), [
    { method: "replace", state: { root: true, from: "/lovelace/home" }, url: "/lovelace/robot" },
  ]);
  assert.deepEqual(navigateFrom(null, replace)[0].state, {});
});

test("a templated line is pending until Home Assistant answers, also with nothing", () => {
  const card = new Harness();
  card.config = { secondary: "{{ states('sensor.a') }}", caption: "plain" };
  assert.equal(card._templatePending("secondary", "_resolvedSecondary"), true);
  card._resolvedSecondary = "";
  assert.equal(card._templatePending("secondary", "_resolvedSecondary"), false);
  assert.equal(card._templatePending("caption", "_resolvedCaption"), false);
  assert.ok(!card._templatePending("missing", "_resolvedMissing"));
});

test("an open pop-up follows its card, also when the card overrides updated() without super", async () => {
  class Card extends Harness {
    removeController(c) { this.controllers.delete(c); }
    updated() {}
    set(hass) { this.hass = hass; for (const c of this.controllers) c.hostUpdated(); }
  }
  const card = new Card();
  const seen = [];
  const sheet = { open: true, setHass: (h) => seen.push(h) };
  card.controllers.clear();
  card._followSheet(sheet);
  const next = { states: { "switch.a": { state: "off" } } };
  card.set(next);
  card.set(next);
  assert.deepEqual(seen, [next]);
  sheet.open = false;
  card.set({ states: {} });
  assert.equal(seen.length, 1);
  assert.equal(card.controllers.size, 0);
});
