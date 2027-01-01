import test from "node:test";
import assert from "node:assert/strict";
import "./helpers/card.js";
const { holdsSeveral } = await import("../src/primitives/sheet.js");
const { waveWindow } = await import("../src/cards/climate-panel/dial.js");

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

test("the window of the wave starts and ends at the two marks", () => {
  const points = waveWindow(0, 90).slice(8, -1).split(",").map((point) => point.split(" ").map(parseFloat));
  const middle = points.length / 2;
  assert.equal(points[0][0], 50, "twelve o'clock");
  assert.equal(points[middle - 1][1], 50, "three o'clock");
  const depth = (i) => Math.hypot(points[i][0] - 50, points[i][1] - 50) - Math.hypot(points[points.length - 1 - i][0] - 50, points[points.length - 1 - i][1] - 50);
  assert.ok(depth(0) < 8.3, "the small mark covers the end");
  assert.ok(depth(Math.floor(middle / 2)) > 12, "the wave has room in the middle");
});
