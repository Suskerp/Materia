import assert from "node:assert/strict";
import test from "node:test";
import { rampStep, sortRamp } from "../src/utils/ramp.js";

const ramp = [{ below: 30, color: "blue" }, { below: 60, color: "yellow" }, { color: "orange" }];

test("a value takes the first step it fits under", () => {
  for (const [frac, color] of [[0, "blue"], [0.3, "blue"], [0.31, "yellow"], [0.6, "yellow"], [0.9, "orange"], [1, "orange"]]) {
    assert.equal(rampStep(ramp, frac).color, color, String(frac));
  }
});

test("past the last limit the last colour stays, and no ramp is no colour", () => {
  assert.equal(rampStep(ramp.slice(0, 2), 1).color, "yellow");
  for (const none of [undefined, null, [], "blue"]) assert.equal(rampStep(none, 0.5), null);
  assert.equal(rampStep(ramp, NaN), null);
});

test("steps are kept in the order they are read", () => {
  assert.deepEqual(sortRamp([ramp[2], ramp[1], ramp[0]]), ramp);
});
