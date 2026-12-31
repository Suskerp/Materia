import test from "node:test";
import assert from "node:assert/strict";
import { HassGateMixin, trackedHass, hassChanged } from "../src/utils/hass-gate.js";

/** The parts of a Lit element that the mixin uses. */
class Base {
  changed = new Map();
  draws = 0;
  static getPropertyDescriptor(name, key) {
    return {
      get() { return this[key]; },
      set(v) { const old = this[key]; this[key] = v; this.requestUpdate(name, old); },
      configurable: true,
    };
  }
  requestUpdate(name, old) { if (name !== undefined && !this.changed.has(name)) this.changed.set(name, old); }
  shouldUpdate() { return true; }
  performUpdate() {
    const changed = this.changed;
    this.changed = new Map();
    if (this.shouldUpdate(changed)) { this.draws++; this.render(); }
  }
}

function makeCard(render) {
  class Card extends HassGateMixin(Base) {
    render() { render(this.hass); }
  }
  Object.defineProperty(Card.prototype, "hass", Card.getPropertyDescriptor("hass", "__hass", {}));
  const card = new Card();
  const give = (hass) => { card.hass = hass; card.performUpdate(); return card.draws; };
  return { card, give };
}

const a = { state: "1" };
const b = { state: "2" };
const locale = { language: "en" };
const hass = (states, more = {}) => ({ states, locale, ...more });

test("a card updates only for an entity it has read", () => {
  const { give } = makeCard((h) => h.states["sensor.a"]?.state);
  assert.equal(give(hass({ "sensor.a": a, "sensor.b": b })), 1);
  assert.equal(give(hass({ "sensor.a": a, "sensor.b": { state: "3" } })), 1);
  assert.equal(give(hass({ "sensor.a": { state: "4" }, "sensor.b": b })), 2);
});

test("an entity that was missing or goes away causes an update", () => {
  const { give } = makeCard((h) => h.states["sensor.a"]?.state);
  give(hass({}));
  assert.equal(give(hass({ "sensor.a": a })), 2);
  assert.equal(give(hass({})), 3);
});

test("a card that lists all entities updates every time", () => {
  const { give } = makeCard((h) => Object.values(h.states).length);
  give(hass({ "sensor.a": a }));
  assert.equal(give(hass({ "sensor.a": a, "sensor.b": b })), 2);
});

test("another part of hass, and a hass with the same states, cause an update", () => {
  const { card, give } = makeCard((h) => h.states["sensor.a"]);
  const states = { "sensor.a": a };
  give(hass(states));
  assert.equal(give(hass({ ...states }, { locale: { language: "nl" } })), 2);
  assert.equal(give({ ...card.hass }), 3);
});

test("a hass is let through after an update without one", () => {
  const { card, give } = makeCard((h) => h.states["sensor.a"]);
  const states = { "sensor.a": a };
  give(hass(states));
  card.requestUpdate("config", {});
  card.performUpdate();
  assert.equal(give(hass({ ...states })), 3);
  assert.equal(give(hass({ ...states })), 3);
  card.connectedCallback();
  assert.equal(give(hass({ ...states })), 4);
});

test("an update that was asked without a property is not lost", () => {
  const { card, give } = makeCard((h) => h.states["sensor.a"]);
  give(hass({ "sensor.a": a }));
  card.requestUpdate();
  assert.equal(give(hass({ "sensor.a": a })), 2);
});

test("a card updates when its last update is too old", (t) => {
  t.mock.timers.enable({ apis: ["Date"], now: 0 });
  const { give } = makeCard((h) => h.states["sensor.a"]);
  give(hass({ "sensor.a": a }));
  t.mock.timers.setTime(29_000);
  assert.equal(give(hass({ "sensor.a": a })), 1);
  t.mock.timers.setTime(60_000);
  assert.equal(give(hass({ "sensor.a": a })), 2);
});

test("trackedHass gives the same object and does not wrap twice", () => {
  const h = hass({ "sensor.a": a });
  assert.equal(trackedHass(h), trackedHass(h));
  assert.equal(trackedHass(trackedHass(h)), trackedHass(h));
  assert.equal(trackedHass(undefined), undefined);
  assert.equal(hassChanged(undefined, h, new Set()), true);
});
