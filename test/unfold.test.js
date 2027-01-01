import test from "node:test";
import assert from "node:assert/strict";
import { click, find, findAll, openCard } from "./helpers/card.js";
import { attachedKind } from "../src/primitives/unfold.js";
for (const name of ["expander", "switch"]) await import(`../src/cards/${name}/index.js`);

window.loadCardHelpers = () => new Promise(() => {});
const CARD = { type: "custom:materia-switch", entity: "switch.a" };

test("a card in a joined list is a row, a surface or something without a surface", () => {
  assert.equal(attachedKind({ type: "custom:materia-card" }), "row");
  assert.equal(attachedKind({ type: "custom:materia-switch", flat: true }), "row clear");
  assert.equal(attachedKind({ type: "custom:materia-level", variant: "flat" }), "plain");
  assert.equal(attachedKind({ type: "tile" }), "surface");
  assert.equal(attachedKind({ type: "heading" }), "plain");
});

test("expander: the row has one button to open it, with the arrow inside, and then the switch", () => {
  const card = openCard("expander", { entity: "switch.a", name: "Coffee", cards: [CARD] }, { "switch.a": "on" });
  const row = () => find(card.drawn(), ".disclosure");
  const buttons = findAll(card.drawn(), "button");
  assert.deepEqual(buttons.map((b) => b.attrs.class), ["disclosure", "switch-target"]);
  assert.ok(find(row(), ".chev"), "the arrow is in the row");
  assert.deepEqual([row().attrs["aria-expanded"], row().attrs["aria-label"]], ["false", "Coffee: Expand"]);
  click(row(), card);
  assert.deepEqual([row().attrs["aria-expanded"], row().attrs["aria-label"]], ["true", "Coffee: Collapse"]);
  assert.equal(card.calls.length, 0);
});

test("expander: no arrow when the cards always show", () => {
  const card = openCard("expander", { name: "Coffee", collapsible: false, cards: [CARD] }, {});
  assert.equal(find(card.drawn(), ".chev"), undefined);
});
