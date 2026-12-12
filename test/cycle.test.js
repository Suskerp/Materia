import { test } from "node:test";
import assert from "node:assert/strict";
import { cycleOptions, cycleDelay, cycleCurrentIndex, cycleNextIndex, cycleReadable, CYCLE_DELAY } from "../src/utils/cycle.js";

const options = [
  { label: "Closed", value: 0 },
  { label: "Half", value: 50 },
  { label: "Open", value: 100 },
];

test("fewer than two options is not a cycle", () => {
  assert.deepEqual(cycleOptions({}), []);
  assert.deepEqual(cycleOptions({ cycle: [{ label: "A" }] }), []);
  assert.equal(cycleOptions({ cycle: options }).length, 3);
});

test("the delay defaults and accepts zero", () => {
  assert.equal(cycleDelay({}), CYCLE_DELAY);
  assert.equal(cycleDelay({ cycle_delay: 0 }), 0);
  assert.equal(cycleDelay({ cycle_delay: "abc" }), CYCLE_DELAY);
});

test("the current option is read from the state or an attribute", () => {
  assert.equal(cycleCurrentIndex(options, { state: "50", attributes: {} }), 1);
  assert.equal(cycleCurrentIndex(options, { state: "open", attributes: { current_tilt_position: 100 } }, "current_tilt_position"), 2);
});

test("a value between options picks the nearest; unknown picks the first", () => {
  assert.equal(cycleCurrentIndex(options, { state: "open", attributes: { tilt: 62 } }, "tilt"), 1);
  assert.equal(cycleCurrentIndex(options, { state: "unavailable", attributes: {} }), 0);
  assert.equal(cycleCurrentIndex(options, null), 0);
});

test("text values match exactly", () => {
  const modes = [{ value: "eco" }, { value: "comfort" }];
  assert.equal(cycleCurrentIndex(modes, { state: "comfort", attributes: {} }), 1);
});

test("a tap moves to the next option and wraps", () => {
  assert.equal(cycleNextIndex(options, 0), 1);
  assert.equal(cycleNextIndex(options, 2), 0);
});

test("an entity that reports no value is not readable", () => {
  assert.equal(cycleReadable({ state: "open", attributes: {} }, "current_tilt_position"), false);
  assert.equal(cycleReadable({ state: "open", attributes: { current_tilt_position: 0 } }, "current_tilt_position"), true);
  assert.equal(cycleReadable({ state: "unknown", attributes: {} }), false);
  assert.equal(cycleReadable(null), false);
});
