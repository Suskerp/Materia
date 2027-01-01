import test from "node:test";
import assert from "node:assert/strict";
import { click, find, findAll, openCard } from "./helpers/card.js";
import { attachCards, attachedCorners, attachedKind } from "../src/primitives/unfold.js";
for (const name of ["expander", "switch"]) await import(`../src/cards/${name}/index.js`);

window.loadCardHelpers = () => new Promise(() => {});
const CARD = { type: "custom:materia-switch", entity: "switch.a" };

test("the last row of the opened cards has the corners of the outside", () => {
  const outer = "var(--unfold-end)";
  const corners = (n, columns) => Array.from({ length: n }, (_, i) => Object.values(attachedCorners(i, n, columns)).map((c) => (c === outer ? "o" : "4")).join(""));
  assert.deepEqual(corners(3, 1), ["44", "44", "oo"]);
  assert.deepEqual(corners(4, 2), ["44", "44", "o4", "4o"]);
  assert.deepEqual(corners(3, 2), ["44", "44", "oo"]);
});

test("a card below the row is a row, a surface or something without a surface", () => {
  assert.equal(attachedKind({ type: "custom:materia-card" }), "row");
  assert.equal(attachedKind({ type: "custom:materia-switch", flat: true }), "row clear");
  assert.equal(attachedKind({ type: "custom:materia-level", variant: "flat" }), "plain");
  assert.equal(attachedKind({ type: "tile" }), "surface");
  assert.equal(attachedKind({ type: "heading" }), "plain");
});

test("the left card of the last row is round only at the bottom outside", () => {
  const cards = [0, 1].map(() => {
    const set = {};
    return { set, classList: { toggle() {} }, style: { setProperty: (name, value) => (set[name] = value) } };
  });
  attachCards(cards, [{ type: "custom:materia-card" }, { type: "custom:materia-card" }], 2);
  const { set } = cards[0];
  assert.deepEqual(["top", "bottom", "start", "end"].map((side) => set[`--materia-corner-${side}`]), ["4px", "var(--unfold-end)", "initial", "4px"]);
});

test("expander: one button opens the row, and it is not the switch", () => {
  const card = openCard("expander", { entity: "switch.a", name: "Coffee", cards: [CARD] }, { "switch.a": "on" });
  const arrow = () => find(card.drawn(), ".unfold");
  assert.equal(findAll(card.drawn(), "button").filter((b) => b.attrs["aria-expanded"]).length, 1);
  assert.deepEqual([arrow().attrs["aria-expanded"], arrow().attrs["aria-label"]], ["false", "Coffee: Expand"]);
  click(arrow(), card);
  assert.deepEqual([arrow().attrs["aria-expanded"], arrow().attrs["aria-label"]], ["true", "Coffee: Collapse"]);
  click(find(card.drawn(), ".disclosure"), card);
  assert.equal(arrow().attrs["aria-expanded"], "false", "a tap on the name works too");
  assert.equal(card.calls.length, 0);
});

test("expander: no arrow when the cards always show", () => {
  const card = openCard("expander", { name: "Coffee", collapsible: false, cards: [CARD] }, {});
  assert.equal(find(card.drawn(), ".unfold"), undefined);
});
