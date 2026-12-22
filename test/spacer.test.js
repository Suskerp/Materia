import assert from "node:assert/strict";
import test from "node:test";
import { DEFAULT_HEIGHT, ownHeight, spacerHeight } from "../src/cards/spacer/size.js";

test("height is whole, non-negative pixels, with a default for nonsense", () => {
  assert.equal(spacerHeight(24), 24);
  assert.equal(spacerHeight("12.6"), 13);
  assert.equal(spacerHeight(0), 0);
  assert.equal(spacerHeight(-5), 0);
  for (const bad of [undefined, null, "", "tall"]) assert.equal(spacerHeight(bad), DEFAULT_HEIGHT);
});

test("the space a header slot already adds counts towards the height", () => {
  assert.equal(ownHeight(24), 24);
  assert.equal(ownHeight(24, 20), 4);
  assert.equal(ownHeight(10, 20), 0);
});
