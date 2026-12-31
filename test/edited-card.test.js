import assert from "node:assert/strict";
import test from "node:test";

globalThis.window ??= globalThis;
window.addEventListener ??= () => {};
const { EditedCard } = await import("../src/utils/edited-card.js");
for (const card of ["climate-panel", "switcher", "tabs"]) await import(`../src/cards/${card}/index.js`);

/** An element of a page, with its children. */
function node(localName, children = [], more = {}) {
  const element = { localName, children, ...more };
  for (const child of children) child.parentNode = element;
  return element;
}
/** A card that opens and closes, as Home Assistant builds it after each change. */
function card(cards = 1) {
  const host = node("materia-room", [], { open: false, config: { cards: Array(cards).fill({}) }, addController() {}, _showCards: () => (host.open = true) });
  host.edited = new EditedCard(host, () => [], "open");
  return host;
}
function show(around, cards) {
  const preview = node("hui-card", cards, { preview: true, parentNode: around });
  around.children = [preview];
  for (const each of cards) each.edited.hostConnected();
}
const tap = (host) => {
  host.open = !host.open;
  host.edited._keep();
};

test("a new preview keeps what the user opened, for each card and each dialog", () => {
  const dialog = node("div");
  const cards = [card(), card()];
  show(dialog, cards);
  tap(cards[1]);
  for (let i = 0; i < 2; i++) {
    const next = [card(), card()];
    show(dialog, next);
    assert.deepEqual(next.map((host) => host.open), [false, true]);
  }
  const other = card();
  show(node("div"), [other, card()]);
  assert.equal(other.open, false);
});

test("a card on the dashboard keeps nothing, also in edit mode", () => {
  const page = node("div", [], { parentNode: node("hui-view") });
  const first = card();
  show(page, [first]);
  tap(first);
  const next = card(2);
  show(page, [next]);
  assert.equal(next.open, false);
});

test("a card opens when the editor adds or removes a card inside it", () => {
  for (const count of [1, 3]) {
    const dialog = node("div");
    show(dialog, [card(2)]);
    const same = card(2);
    show(dialog, [same]);
    assert.equal(same.open, false);
    const changed = card(count);
    show(dialog, [changed]);
    assert.equal(changed.open, true);
    const later = card(count);
    show(dialog, [later]);
    assert.equal(later.open, true);
  }
});

test("another part is open when the editor removes the open one", () => {
  const make = (type, config) => {
    const host = new (customElements.get(`materia-${type}`))();
    host._buildSelected = host._buildPanes = () => {};
    host.setConfig(config);
    return host;
  };
  const panel = make("climate-panel", { entity: "climate.a", sections: [{ style: "menu" }, { title: "A" }] });
  panel._openSection = 2;
  assert.equal(panel._openFold, 1);
  const switcher = make("switcher", { items: [{ name: "A" }, { name: "B" }] });
  switcher._sel = 2;
  assert.equal(switcher._shown, 0);
  const tabs = make("tabs", { items: ["A", "B"] });
  tabs._tapped = JSON.stringify([null, "C"]);
  assert.equal(tabs._current, "A");
  tabs._tapped = JSON.stringify(["A", "B"]); // `selected` changed since the tap
  assert.equal(tabs._current, "A");
  tabs._tapped = JSON.stringify([null, "B"]);
  assert.equal(tabs._current, "B");
});
