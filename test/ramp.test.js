import assert from "node:assert/strict";
import test from "node:test";
import { rampStep, rampToSave, sortRamp } from "../src/utils/ramp.js";

const ramp = [{ below: 30, color: "blue" }, { below: 60, color: "yellow" }, { color: "orange" }];

test("a value takes the first step it fits under", () => {
  for (const [value, color] of [[0, "blue"], [30, "blue"], [31, "yellow"], [60, "yellow"], [90, "orange"], [100, "orange"]]) {
    assert.equal(rampStep(ramp, value).color, color, String(value));
  }
});

test("past the last limit the last colour stays, and no ramp is no colour", () => {
  assert.equal(rampStep(ramp.slice(0, 2), 100).color, "yellow");
  for (const none of [undefined, null, [], "blue"]) assert.equal(rampStep(none, 0.5), null);
  assert.equal(rampStep(ramp, NaN), null);
});

test("steps are kept in the order they are read", () => {
  assert.deepEqual(sortRamp([ramp[2], ramp[1], ramp[0]]), ramp);
});

test("only a first color that the user adds becomes a complete list", () => {
  const added = { below: 10, color: "blue" };
  assert.equal(rampToSave([added], added, ramp), ramp);
  // Undo gives the last color back.
  assert.deepEqual(rampToSave([{ ...added }], undefined, ramp), [added]);
  assert.deepEqual(rampToSave([], undefined, ramp), []);
});
