import assert from "node:assert/strict";
import test from "node:test";
import { fillDays } from "../src/utils/history.js";

test("a day without readings keeps its place, and is not a zero", () => {
  const now = new Date(2026, 5, 10, 15).getTime();
  const today = { t: new Date(2026, 5, 10).getTime(), v: 4 };
  const days = fillDays([today], { days: 7, now });
  assert.equal(days.length, 7);
  assert.equal(days[6], today);
  assert.deepEqual(days[0], { t: new Date(2026, 5, 4).getTime(), v: null });
});

test("no history at all stays nothing", () => {
  assert.deepEqual(fillDays([], { days: 7 }), []);
});
