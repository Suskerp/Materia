process.env.TZ = "Europe/Brussels";
import assert from "node:assert/strict";
import test from "node:test";
import { automaticBar, periodOf, readSpan, slotsOf, writeSpan } from "../src/utils/period.js";

const at = (day, h = 0, m = 0, month = 6) => new Date(2026, month - 1, day, h, m).getTime();
const now = at(10, 10, 30);
const count = (config, options) => slotsOf(periodOf(config, { now }), options).length;

test("a length of time is a number and a unit", () => {
  assert.deepEqual(readSpan("36 hours"), { count: 36, unit: "hour" });
  assert.deepEqual(readSpan("month"), { count: 1, unit: "month" });
  for (const wrong of [undefined, "", 24, "3 years", "-1 day", "{{ 1 }}"]) assert.equal(readSpan(wrong), null, String(wrong));
  for (const text of ["1 day", "0 days", "90 minutes"]) assert.equal(writeSpan(readSpan(text)), text);
});

test("a period is today, whole days or the past hours", () => {
  const ends = (config) => { const { start, end } = periodOf(config, { now }); return [start, end]; };
  assert.deepEqual(ends({}), [at(10), at(11)]);
  assert.equal(periodOf({}, { now }).today, true);
  assert.deepEqual(ends({ from: "1 day", until: "1 day", whole: true }), [at(9), at(10)]);
  assert.equal(periodOf({ from: "1 day", until: "1 day", whole: true }, { now }).yesterday, true);
  assert.deepEqual(ends({ from: "36 hours" }), [now - 36 * 3_600_000, now]);
  assert.deepEqual(ends({ from: "2 days", until: "1 day" }), [at(8, 10, 30), at(9, 10, 30)]);
  assert.deepEqual(ends({ from: "0 weeks", whole: true }), [at(8), at(15)]);
  assert.deepEqual(ends({ from: "1 month", until: "1 day", whole: true }), [at(1, 0, 0, 5), at(10)]);
  assert.deepEqual(ends({ from: "1 day", until: "3 days", whole: true }), [at(7), at(10)], "the ends in the wrong order");
  assert.deepEqual(ends({ from: "0 hours" }), [now - 3_600_000, now]);
});

test("a month before 31 March is the last day of February", () => {
  const { start } = periodOf({ from: "1 month" }, { now: at(31, 12, 0, 3) });
  assert.equal(start, at(28, 12, 0, 2));
});

test("the bars fit the length of the period", () => {
  for (const [config, expected] of [[{}, 24], [{ from: "24 hours" }, 24], [{ from: "36 hours" }, 36], [{ from: "48 hours" }, 16], [{ from: "3 hours" }, 36], [{ from: "7 days" }, 7], [{ from: "30 days" }, 30], [{ from: "12 months" }, 12]]) {
    const bars = count(config);
    assert.ok(Math.abs(bars - expected) <= 1, `${JSON.stringify(config)}: ${bars}`);
  }
  assert.deepEqual([1, 2, 4].map((sensors) => count({ from: "36 hours" }, { sensors })), [36, 12, 12]);
  assert.equal(count({}, { bar: "30 minutes" }), 48);
  assert.equal(count({ from: "3 months" }, { bar: "5 minutes" }), count({ from: "3 months" }), "too many bars");
  assert.equal(count({ from: "3 hours" }, { bar: "1 day" }), 1);
  assert.deepEqual(automaticBar(86_400_000), { count: 1, unit: "hour" });
});

test("the last bar holds now, and the bars follow each other", () => {
  for (const from of ["90 minutes", "24 hours", "3 days", "5 weeks", "7 months"]) {
    for (const bar of [undefined, "7 minutes", "45 minutes", "5 hours", "2 days", "1 week", "1 month"]) {
      for (const whole of [false, true]) {
        const period = periodOf({ from, whole }, { now });
        const slots = slotsOf(period, { bar });
        slots.slice(1).forEach((slot, i) => assert.equal(slot.t, slots[i].t + slots[i].length, `${from} ${bar}`));
        assert.ok(slots.every((slot) => slot.length > 0));
        assert.ok(slots.at(-1).t < period.end && slots.at(-1).t + slots.at(-1).length >= period.end, `${from} ${bar} ${whole}`);
      }
    }
  }
});

test("a day with a change of the clock has 23 or 25 hours", () => {
  const day = (t, bar) => slotsOf(periodOf({}, { now: t }), { bar });
  assert.equal(day(at(29, 12, 0, 3)).length, 23);
  assert.equal(day(at(25, 12, 0, 10)).length, 25);
  assert.deepEqual(day(at(29, 12, 0, 3), "3 hours").map((slot) => slot.length / 3_600_000), [2, 3, 3, 3, 3, 3, 3, 3]);
  assert.deepEqual(day(at(25, 12, 0, 10), "3 hours").map((slot) => slot.length / 3_600_000), [4, 3, 3, 3, 3, 3, 3, 3]);
  const week = slotsOf(periodOf({ from: "6 days", whole: true }, { now: at(29, 12, 0, 3) }));
  assert.deepEqual([week.length, week.at(-1).length / 3_600_000], [7, 23]);
});

test("a day after a change of the clock at midnight starts at 0:00", () => {
  const before = process.env.TZ;
  process.env.TZ = "America/Santiago";
  try {
    const change = new Date(2026, 8, 6, 12).getTime();
    const { start, end, today } = periodOf({}, { now: change });
    assert.deepEqual([new Date(start).getHours(), end, today], [1, new Date(2026, 8, 7).getTime(), true]);
    const days = slotsOf(periodOf({ from: "2 days", whole: true }, { now: new Date(2026, 8, 8, 12).getTime() }), { bar: "1 day" });
    assert.deepEqual(days.map(({ t, length }) => [new Date(t).getHours(), length / 3_600_000]), [[1, 23], [0, 24], [0, 24]]);
  } finally {
    process.env.TZ = before;
  }
});
