import test from "node:test";
import assert from "node:assert/strict";
import { fitHeight } from "../src/primitives/fit.js";

/** A card of 360 px in a box of `room` px, with the height `high(width)`. */
function fitted(room, high) {
  const style = {};
  const width = () => parseInt(style.maxWidth) || 360;
  const card = { style, get offsetWidth() { return width(); }, get offsetHeight() { return high(width()); } };
  const box = { clientHeight: room, get scrollHeight() { return Math.max(room, Math.ceil(high(width()))); } };
  fitHeight(box, card);
  return { width: width(), over: box.scrollHeight - room };
}

const map = (width) => (width * 5) / 3 + 100;

test("a map becomes smaller until it does not scroll", () => {
  const { width, over } = fitted(660, map);
  assert.equal(over, 0);
  assert.ok(width > 320 && width < 340, `${width}`);
});

test("a card keeps its full width when it fits, or when a smaller width does not help", () => {
  assert.equal(fitted(800, map).width, 360);
  assert.equal(fitted(200, map).width, 360, "much too high");
  assert.equal(fitted(500, () => 700).width, 360, "a list");
  assert.equal(fitted(500, (w) => 250000 / w).width, 360, "a text");
});

test("the buttons of a narrow map go to more rows, and the map still fits", () => {
  const rows = (w) => (w < 190 ? 260 : w < 340 ? 160 : 100);
  const high = (w) => w * 1.556 + rows(w);
  const { width, over } = fitted(572, high);
  assert.equal(over, 0);
  assert.ok(width > 250 && width < 266, `${width}`);
  assert.equal(fitted(470, high).over, 0, "the narrowest width does not fit, a wider one does");
});
