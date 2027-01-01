import test from "node:test";
import assert from "node:assert/strict";
import "./helpers/card.js";
const { holdsSeveral } = await import("../src/primitives/sheet.js");

test("a pop-up knows when it holds more than one card", () => {
  const card = { type: "custom:materia-card" };
  for (const type of ["custom:materia-stack", "vertical-stack", "horizontal-stack", "grid"]) {
    assert.equal(holdsSeveral({ type, cards: [card, card] }), true, type);
    assert.equal(holdsSeveral({ type, cards: [card] }), false, type);
    assert.equal(holdsSeveral({ type: "vertical-stack", cards: [{ type, cards: [card, card] }] }), true, `${type} in a stack`);
  }
  assert.equal(holdsSeveral({ type: "custom:materia-chips", cards: [card, card] }), false);
  assert.equal(holdsSeveral({ type: "vertical-stack" }), false);
  assert.equal(holdsSeveral(undefined), false);
});
