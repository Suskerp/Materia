import test from "node:test";
import assert from "node:assert/strict";
import { copyDay, daysOfPeriod, freeTime, newPeriod, nowAndNext, periodsOf, putPeriod, removePeriod, wayOut } from "../src/cards/weekly-scheduler/week.js";
import { hoursIn, miniSegments } from "../src/cards/weekly-scheduler/timeline.js";

const b = (from, to, temperature = 20) => ({ from: `${from}:00`, to: `${to}:00`, data: { temperature } });
const at = (h, m = 0) => h * 60 + m;
const times = (week, day) => (week[day] || []).map((x) => `${x.from.slice(0, 5)}-${x.to.slice(0, 5)}`);
const night = () => ({ saturday: [b("21:30", "24:00", 18)], sunday: [b("00:00", "01:30", 18), b("08:00", "10:00")] });

test("a period past midnight is one period on both days", () => {
  const [saturday] = periodsOf(night(), 5), [tail] = periodsOf(night(), 6);
  assert.deepEqual([saturday.from, saturday.to, saturday.bottom, saturday.over], [at(21, 30), at(25, 30), 1440, true]);
  assert.deepEqual([tail.day, tail.from, tail.to, tail.top, tail.tail], [5, at(21, 30), at(25, 30), 0, true]);
});

test("other settings after midnight make another period", () => {
  const week = { saturday: [b("21:30", "24:00", 18)], sunday: [b("00:00", "01:30", 20)] };
  assert.equal(periodsOf(week, 5)[0].over, undefined);
  assert.equal(periodsOf(week, 6)[0].tail, undefined);
});

test("removing a period past midnight takes both blocks away", () => {
  const week = night(), next = removePeriod(week, periodsOf(week, 6)[0], [5]);
  assert.deepEqual([times(next, "saturday"), times(next, "sunday")], [[], ["08:00-10:00"]]);
});

test("a change reaches only the chosen days", () => {
  const week = { monday: [b("07:00", "09:00")], tuesday: [b("07:00", "09:00")], friday: [b("07:00", "09:00", 22)] };
  const period = periodsOf(week, 0)[0];
  assert.deepEqual(daysOfPeriod(week, period), [0, 1]);
  const { week: next } = putPeriod(week, period, { ...period, from: at(6) }, [0]);
  assert.deepEqual([times(next, "monday"), times(next, "tuesday"), times(next, "friday")], [["06:00-09:00"], ["07:00-09:00"], ["07:00-09:00"]]);
});

test("a conflict names the other period, and a way out", () => {
  const week = { monday: [b("07:00", "09:00")] }, next = { from: at(8), to: at(10), data: {} };
  const { conflict } = putPeriod(week, null, next, [0]);
  assert.deepEqual([conflict.day, conflict.other.top, conflict.other.bottom], [0, at(7), at(9)]);
  assert.deepEqual(wayOut(next, conflict), { from: at(9) });
  // Past midnight, the first period of the next day is in the way.
  const late = { from: at(22), to: at(32), data: {} };
  const over = putPeriod(week, null, late, [6]).conflict;
  assert.deepEqual([over.day, over.next, wayOut(late, over)], [6, true, { to: at(31) }]);
});

test("a copy of a day takes the part after midnight with it", () => {
  const next = copyDay({ ...night(), monday: [b("12:00", "13:00")] }, 5, [0]);
  assert.deepEqual([times(next, "monday"), times(next, "tuesday")], [["21:30-24:00"], ["00:00-01:30"]]);
  assert.deepEqual(times(next, "sunday"), ["00:00-01:30", "08:00-10:00"]);
});

test("a new period stays inside its free time", () => {
  const gaps = freeTime(periodsOf({ monday: [b("08:30", "13:00")] }, 0));
  assert.deepEqual(gaps, [{ from: 0, to: at(8, 30) }, { from: at(13), to: 1440 }]);
  assert.deepEqual(newPeriod(gaps[0], at(7, 50)), { from: at(7, 30), to: at(8, 30) });
  assert.deepEqual(newPeriod(gaps[0]), { from: at(7), to: at(8, 30) });
});

test("the scale names the hours of long free time only", () => {
  assert.deepEqual(hoursIn({ from: 0, to: 1440 }), [360, 720, 1080]);
  assert.deepEqual(hoursIn({ from: at(11), to: at(13) }), []);
});

test("what runs now can start on the day before", () => {
  const { current, next } = nowAndNext(night(), 6, at(1));
  assert.deepEqual([current.start, current.end, next.start], [at(-2, -30), at(1, 30), at(8)]);
});

test("the small bar of a day keeps short periods apart", () => {
  const many = Array.from({ length: 8 }, (_, i) => ({ top: at(6 + 2 * i), bottom: at(6 + 2 * i, 45) }));
  const bars = miniSegments(many, 40);
  assert.equal(bars.length, 8);
  bars.forEach((s, i) => assert.ok(s.size >= 2 && s.top + s.size <= 40 && (!i || s.top - bars[i - 1].top - bars[i - 1].size >= 2)));
  // Two long periods with little time between them stay two.
  assert.equal(miniSegments([{ top: 0, bottom: at(12) }, { top: at(12, 15), bottom: 1440 }], 40).length, 2);
  // What cannot be drawn apart is one segment.
  const full = Array.from({ length: 20 }, (_, i) => ({ top: at(i), bottom: at(i, 30) }));
  assert.equal(miniSegments(full, 40).length, 1);
});
