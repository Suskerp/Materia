import assert from "node:assert/strict";
import test from "node:test";
import { layoutZones, readForecast, findForecast, forecastHours, actualInHour, forecastBars, unitFactor, valueAxis } from "../src/cards/glance-tile/model.js";

const at = (h, m = 0) => new Date(2026, 5, 10, h, m).getTime();
const iso = (h, m = 0) => new Date(at(h, m)).toISOString();

test("zones run from the previous boundary, from numbers or entities", () => {
  const read = (id) => ({ "number.low": 10, "number.high": 90 })[id] ?? null;
  const { segments, marks } = layoutZones(
    [{ entity: "number.low", label: "Low" }, { to: 20 }, { entity: "number.high", label: "High" }, { closed: true }],
    { min: 0, max: 100, value: 55 },
    read
  );
  assert.deepEqual(segments.map((s) => [s.from, s.to, s.fill]), [[0, 10, 1], [10, 20, 1], [20, 90, 0.5], [90, 100, 0]]);
  assert.deepEqual(marks.map((m) => m.at), [10, 90]);
  assert.equal(segments[3].zone.closed, true);
});

test("a boundary that cannot be read does not cut, and says so", () => {
  const { segments, marks } = layoutZones([{ entity: "number.gone", label: "A" }, { to: 50 }], { min: 0, max: 100, value: null });
  assert.deepEqual(segments.map((s) => [s.from, s.to, s.fill]), [[0, 50, 0], [50, 100, 0]]);
  assert.equal(marks[0].at, null);
});

test("zones never run backwards or past the range", () => {
  const { segments } = layoutZones([{ to: 60 }, { to: 40 }, { to: 400 }], { min: 0, max: 100, value: 100 });
  assert.deepEqual(segments.map((s) => [s.from, s.to]), [[0, 60], [60, 100]]);
  assert.deepEqual(layoutZones(undefined, { min: 0, max: 5, value: 1 }).segments.length, 1);
});

test("a forecast is found by shape and the total wins from a per-roof copy", () => {
  const row = (h, v) => ({ period_start: iso(h), pv_estimate: v, pv_estimate10: v / 2 });
  const attributes = { detailedHourly_roof: [row(9, 9)], names: ["a"], detailedHourly: [row(10, 2), row(9, 1)] };
  assert.deepEqual(findForecast(attributes), [{ t: at(9), v: 1 }, { t: at(10), v: 2 }]);
  assert.equal(findForecast(attributes, { valueKey: "pv_estimate10" })[0].v, 0.5);
  assert.deepEqual(readForecast("nope"), []);
  assert.deepEqual(readForecast([{ start: iso(1), end: iso(2), value: 0.3 }]), [{ t: at(1), v: 0.3 }]);
});

test("shorter steps are averaged per hour, for today only", () => {
  const points = [{ t: at(9), v: 1 }, { t: at(9, 30), v: 3 }, { t: at(33), v: 8 }];
  assert.deepEqual(forecastHours(points, at(12)), [{ t: at(9), v: 2 }]);
  assert.deepEqual(forecastHours([{ t: at(33), v: 8 }], at(12)), [{ t: at(33), v: 8 }]);
});

test("a meter's hour is how far it moved, across a restart from zero", () => {
  const series = [{ t: at(7), v: 100 }, { t: at(9, 30), v: 101 }, { t: at(9, 50), v: null }, { t: at(10, 15), v: 0.5 }];
  const o = { counter: true, now: at(10, 30) };
  assert.equal(actualInHour(series, at(8), o), 0);
  assert.equal(actualInHour(series, at(9), o), 1);
  assert.equal(actualInHour(series, at(6), o), 0 + 0);
  assert.equal(actualInHour(series, at(11), o), null);
  assert.equal(actualInHour([], at(9), o), null);
});

test("a power sensor's hour is its time-weighted average", () => {
  const series = [{ t: at(8), v: 1000 }, { t: at(9, 15), v: 2000 }];
  assert.equal(actualInHour(series, at(9), { counter: false, now: at(12) }), 1750);
  assert.equal(actualInHour(series, at(9), { counter: false, now: at(9, 30) }), 1500);
  assert.equal(actualInHour(series, at(7), { counter: false, now: at(12) }), null);
  // As energy, the running hour holds what was made so far, not a full hour of it.
  assert.equal(actualInHour(series, at(9), { counter: false, energy: true, now: at(12) }), 1750);
  assert.equal(actualInHour(series, at(9), { counter: false, energy: true, now: at(9, 30) }), 750);
});

test("the night is left out and units differ by a factor", () => {
  const points = [0, 0, 2, 3, 0].map((v, i) => ({ t: at(4 + i), v }));
  const bars = forecastBars(points, { series: [{ t: at(3), v: 1500 }], factor: unitFactor("W", "kWh"), now: at(6, 30) });
  assert.deepEqual(bars.map((b) => [b.v, b.actual, b.current]), [[0, 1.5, false], [0, 1.5, false], [2, 1.5, true], [3, null, false]]);
  assert.equal(forecastBars(points, { now: at(6, 30) }).length, 2);
  assert.equal(unitFactor("€/kWh", "%"), 1);
  assert.equal(unitFactor("kWh", "Wh"), 1000);
});

test("the value axis has two or three round steps and never cuts a bar off", () => {
  assert.deepEqual(valueAxis(6), { max: 6, values: [6, 4, 2, 0], digits: 0 });
  assert.equal(valueAxis(0.02).digits, 2);
  assert.equal(valueAxis(0.07).digits, 3);
  assert.equal(valueAxis(0), null);
  for (let top = 0.003; top < 9000; top *= 1.07) {
    const { max, values, digits } = valueAxis(top);
    assert.ok(max >= top * (1 - 1e-6) && max <= top * 1.7, `${top} -> ${max}`);
    assert.ok(values.length >= 3 && values.length <= 4, `${top}: ${values}`);
    assert.ok(values.every((v) => Math.abs(Number(v.toFixed(digits)) - v) < 1e-9), `${top}: ${values} at ${digits}`);
  }
});

test("a small drop of a meter is an error, and a net meter can go down", () => {
  const read = (values, counter) => actualInHour(values.map((v, i) => ({ t: at(8, i * 10), v })), at(8), { counter, now: at(12) });
  assert.equal(read([1000, 1010, 1009.5, 1020], "total_increasing"), 20);
  assert.equal(read([1000, 1010, 2, 5], "total_increasing"), 15);
  assert.equal(read([12, 10, 11], "total"), -1);
  assert.equal(read([2, 0, -2], "total"), -4, "zero is a reading as any other one");
});

test("a meter with `last_reset` starts again when that changes, as in the statistics", () => {
  const [monday, tuesday] = ["2026-06-09T00:00:00+02:00", "2026-06-10T00:00:00+02:00"];
  const day = (rows) => rows.map(([h, m, v, reset]) => ({ t: at(h, m), v, reset }));
  const read = (series, h) => actualInHour(series, at(h), { counter: "total", now: at(12) });
  const daily = day([[-1, 48, 18.2, monday], [0, 5, 0.3, tuesday], [0, 50, 0.8, tuesday], [1, 50, 1.3, tuesday]]);
  assert.ok(Math.abs(read(daily, 0) - 0.8) < 1e-9, "without a reading of 0");
  assert.ok(Math.abs(read(daily, 1) - 0.5) < 1e-9);
  assert.ok(Math.abs(read(day([[7, 50, 5.3, monday], [8, 5, 0.1, tuesday], [8, 10, 0.4, tuesday]]), 8) - 0.4) < 1e-9);
  assert.equal(read(day([[7, 50, 2, monday], [8, 5, 0, monday], [8, 10, -2, monday]]), 8), -4, "a step to 0 is no new start");
});

test("a forecast has no negative hour when a `total` meter starts again without `last_reset`", () => {
  const points = [1, 1].map((v, i) => ({ t: at(i), v }));
  const series = [[-1, 48, 18.2], [0, 5, 0.3], [0, 50, 0.8], [1, 50, 1.3]].map(([h, m, v]) => ({ t: at(h, m), v }));
  const actual = forecastBars(points, { series, counter: "total", energy: true, now: at(12) }).map((bar) => Number(bar.actual.toFixed(3)));
  assert.deepEqual(actual, [0.8, 0.5]);
});

test("a meter counts on when its series gets a new point", () => {
  const series = [{ t: at(8), v: 10 }, { t: at(8, 20), v: 12 }];
  const read = () => actualInHour(series, at(8), { counter: "total_increasing", now: at(12) });
  assert.equal(read(), 2);
  series.push({ t: at(8, 40), v: 15 });
  assert.equal(read(), 5);
});
