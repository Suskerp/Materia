import test from "node:test";
import assert from "node:assert/strict";
import { LitElement } from "lit";

globalThis.window ??= globalThis;
globalThis.HTMLElement ??= Object.getPrototypeOf(Object.getPrototypeOf(LitElement));
for (const name of ["tabs", "art-scope"]) await import(`../src/cards/${name}/index.js`);
for (const name of ["media", "media-progress"]) await import(`../src/elements/${name}/index.js`);
await import("../src/utils/action-editor.js");
await import("../src/utils/panels-editor.js");

const PLAYER = "media_player.a";
const create = (name) => new (customElements.get(`materia-${name}`))();
/** A template as one text. */
const text = (part) =>
  Array.isArray(part) ? part.map(text).join("") : part?.strings ? part.strings.map((string, i) => string + text(part.values[i])).join("") : typeof part === "string" || typeof part === "number" ? String(part) : "";

test("each tab is separate, also without a text or with the same text", () => {
  for (const items of [[{ label: "" }, {}, { icon: "mdi:map" }], [{ label: "A" }, { label: "A" }, "A"]]) {
    const tabs = create("tabs");
    tabs.setConfig({ items });
    tabs.hass = { states: {} };
    const on = () => [...text(tabs.render()).matchAll(/aria-selected=(true|false)/g)].map(([, value]) => value === "true");
    assert.deepEqual(on(), [true, false, false]);
    tabs._tap(items[1], tabs._names()[1]);
    assert.deepEqual(on(), [false, true, false]);
    assert.doesNotMatch(text(tabs.render()), /undefined/);
  }
});

test("an unknown first tab opens the first one", () => {
  const tabs = create("tabs");
  tabs.setConfig({ selected: "Old", items: ["A", "B"] });
  assert.equal(tabs._current, "A");
});

test("tabs without cards ask the full width", () => {
  const tabs = create("tabs");
  tabs.setConfig({ items: ["A", "B"] });
  assert.equal(tabs.getGridOptions().columns, 12);
});

test("a media card in a panel of a kiosk takes the player of the art scope", () => {
  const scope = create("art-scope");
  scope._buildCards = () => {};
  scope.setConfig({ entity: PLAYER, cards: [], panels: { a: { cards: [{ type: "custom:materia-media" }] } } });
  assert.equal(scope._panelRegistry().a.cards[0].entity, PLAYER);
});

test("a tap works on the whole player, also without cover art", () => {
  const media = create("media");
  media.setConfig({ entity: PLAYER, variant: "player", show_art: false });
  media.hass = { states: { [PLAYER]: { state: "playing", attributes: { media_title: "Song" } } } };
  assert.match(text(media.render()), /class="player [^>]*@click=/);
});

test("a tap on the progress bar seeks only when the player can", () => {
  const seeks = (options, attributes) => {
    const bar = create("media-progress");
    let count = 0;
    bar._callService = () => count++;
    bar.setConfig({ entity: PLAYER, ...options });
    bar.hass = { states: { [PLAYER]: { state: "playing", attributes: { media_duration: 200, media_position: 20, supported_features: 3, ...attributes } } } };
    bar._seek({ clientX: 50, currentTarget: { getBoundingClientRect: () => ({ left: 0, width: 100 }) } });
    return count;
  };
  assert.equal(seeks({}, {}), 1);
  assert.equal(seeks({ live: true }, {}), 0);
  assert.equal(seeks({}, { live: true }), 0);
  assert.equal(seeks({}, { supported_features: 1 }), 0);
  assert.equal(seeks({ seekable: false }, {}), 0);
});

test("an action and a panel host use the same names for a panel", () => {
  const labels = (part) => (Array.isArray(part) ? part.flatMap(labels) : part?.strings ? part.values.flatMap((value, i) => (part.strings[i].endsWith(".label=") ? [value] : labels(value))) : []);
  const hass = { language: "en" };
  const action = create("action-field");
  Object.assign(action, { hass, value: { action: "materia-panel", panel: "a" } });
  const panels = create("panels-editor");
  Object.assign(panels, { hass, panels: { a: { cards: [] } } });
  const names = labels(panels._renderPanel({ id: "a", entry: { cards: [] } }));
  assert.equal(names.length, 5);
  assert.deepEqual(names.filter((name) => !labels(action._renderPanel()).includes(name)), []);
});
