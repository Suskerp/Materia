process.env.TZ = "Europe/Brussels";
import assert from "node:assert/strict";
import test from "node:test";
import { click, find, findAll, openCard, text } from "./helpers/card.js";
import {
  chartAxis, chartData, chartEntities, colorSet, converter, currentLook, fetchPast, lookPeriod, lookSlots, measure, PART_COLORS, partsOf, ringArcs, smoothLine, stackEnds, timelineRuns,
} from "../src/cards/glance-tile/chart-model.js";
await import("../src/cards/glance-tile/index.js");

const HOUR = 3_600_000;
const at = (h, m = 0) => new Date(2026, 5, 10, h, m).getTime();
const sun = (from, to, value) => [{ t: at(-24), v: 0 }, { t: at(from), v: value }, { t: at(to), v: 0 }];
const columns = { variant: "columns" };
const lines = { variant: "lines" };

test("a chart of today leaves out the hours that were empty today and yesterday", () => {
  const east = { points: [{ t: at(-30), v: 0 }, { t: at(-18), v: 100 }, { t: at(-8), v: 0 }, { t: at(7), v: 200 }, { t: at(9), v: 0 }] };
  const { slots, yesterday } = chartData([east, { points: sun(8, 11, 50) }], columns, { now: at(12) });
  assert.equal(yesterday, false);
  assert.deepEqual([slots[0].t, slots.at(-1).t], [at(6), at(15)], "yesterday ran from 6 to 16");
  assert.deepEqual(slots.find((slot) => slot.t === at(8)).values, [200, 50]);
  assert.deepEqual(slots.at(-1).values, [null, null], "the future has no values");
});

test("a chart shows yesterday until the hour of its first value", () => {
  const panel = [{ points: sun(-16, -10, 80) }];
  const night = chartData(panel, columns, { now: at(5) });
  assert.equal(night.yesterday, true);
  assert.deepEqual([night.slots[0].t, night.slots.length, night.slots[0].values[0]], [at(-16), 6, 80]);
  const cloudy = chartData(panel, columns, { now: at(8, 20) });
  assert.equal(cloudy.yesterday, false);
  assert.deepEqual([cloudy.slots[0].t, cloudy.slots.length, cloudy.slots[0].values[0]], [at(8), 6, 0]);
});

test("a chart without any value keeps the whole day", () => {
  assert.equal(chartData([{ points: [] }], columns, { now: at(5) }).slots.length, 24);
  assert.equal(chartData([{ points: [{ t: at(-30), v: 0 }] }], columns, { now: at(5) }).slots.length, 24);
});

test("the line of a meter has one point for each complete bar", () => {
  const points = [{ t: at(5), v: 1000 }, { t: at(8, 20), v: 1500 }, { t: at(9, 50), v: 2000 }, { t: at(10, 5), v: 2100 }];
  const { slots, lines: [line] } = chartData([{ points, counter: "total_increasing", convert: converter("Wh", "kWh") }], lines, { now: at(10, 10) });
  assert.deepEqual(slots.map((slot) => slot.values[0]), [0.5, 0.5, 0.1]);
  assert.deepEqual(line.map(({ v }) => v), [0.5, 0.5, null]);
  const other = chartData([{ points }], { ...lines, from: "3 hours", bar: "1 hour" }, { now: at(10, 10) });
  assert.equal(other.lines[0].length, other.slots.length * 2);
});

test("statistics and history together give one value", () => {
  const rows = [9, 10].map((h) => ({ start: at(h), end: at(h + 1), mean: 10, min: 5, max: 15, change: 2 }));
  const power = { rows, points: [{ t: at(11), v: 40 }], rawStart: at(11) };
  assert.equal(measure(power, at(9), 3 * HOUR, at(20)), 20);
  assert.equal(measure(power, at(9), HOUR / 2, at(20)), 10);
  assert.equal(measure({ ...power, aggregate: "max" }, at(9), 3 * HOUR, at(20)), 40);
  const meter = { rows, points: [{ t: at(11), v: 100 }, { t: at(11, 30), v: 103 }], rawStart: at(11), counter: "total_increasing" };
  assert.equal(measure(meter, at(9), 3 * HOUR, at(20)), 7);
  assert.equal(measure(meter, at(20), HOUR, at(20)), null);
});

const reader = (answers, log = []) => ({
  states: { "sensor.a": { attributes: { state_class: "measurement" } } },
  connection: {
    sendMessagePromise: async (message) => {
      log.push(message);
      const answer = answers[message.type];
      if (answer === "fail") throw new Error("failed");
      return { [(message.entity_ids ?? message.statistic_ids)[0]]: answer ?? [] };
    },
  },
});

test("a long period reads statistics for the older part, and the history without them", async () => {
  const now = at(12);
  const STATISTICS = "recorder/statistics_during_period";
  const read = async (answers, options) => {
    const log = [];
    const past = await fetchPast(reader(answers, log), "sensor.a", { start: at(-24 * 20), end: now, now, ...options });
    return { past, asked: log.map(({ type, start_time }) => [type, Date.parse(start_time)]) };
  };
  const long = await read({ [STATISTICS]: [{ start: at(-480), end: at(-479), mean: 1 }] });
  assert.deepEqual(long.asked, [[STATISTICS, at(-480)], ["history/history_during_period", at(-48)]]);
  assert.equal(long.past.rawStart, at(-48));
  assert.deepEqual((await read({})).asked.at(-1), ["history/history_during_period", at(-480)], "no statistics");
  assert.equal((await read({}, { start: at(-24) })).asked.length, 1);
  assert.equal((await read({}, { aggregate: "count" })).asked.length, 1, "statistics do not count samples");
  assert.equal((await read({ [STATISTICS]: "fail" })).past, null);
});

test("the scale of a chart starts at zero, except for lines far from zero", () => {
  assert.deepEqual(chartAxis([0, 296]), { min: 0, max: 300, values: [300, 200, 100, 0], digits: 0 });
  assert.equal(chartAxis([19.2, 21.4]).min, 19);
  assert.equal(chartAxis([19.2, 21.4], { bars: true }).min, 0);
  assert.ok(chartAxis([-4, 8]).min <= -4);
  assert.ok(chartAxis([-21, -18]).max < 0, "a freezer");
  assert.deepEqual([chartAxis([5, 8], { min: 2, max: 12 }).min, chartAxis([5, 8], { min: 2, max: 12 }).max], [2, 12]);
  assert.deepEqual([chartAxis([5, 8], { min: 9, max: 3 }).min, chartAxis([5, 8], { min: 9, max: 3 }).max], [3, 9], "limits in the wrong order");
  assert.deepEqual(chartAxis([0, 5], { max: 7 }).values, [5, 2.5, 0], "round values with a limit of the user");
});

test("a scale always has different values, and holds all values", () => {
  for (const values of [[], [0, 0], [null], [21, 21], [21, 21.04], [-3, -3], [0.0004, 0.0009], [1e6, 1e6 + 1], [230.1, 230.4]]) {
    for (const bars of [false, true]) {
      const axis = chartAxis(values, { bars });
      assert.ok(axis.max > axis.min);
      assert.equal(new Set(axis.values.map((value) => value.toFixed(axis.digits))).size, axis.values.length, `${values}`);
      for (const value of values) if (value != null) assert.ok(value >= axis.min - 1e-9 && value <= axis.max + 1e-9, `${values}`);
    }
  }
  assert.ok(chartAxis([21, 21.04]).max - chartAxis([21, 21.04]).min > 0.3, "noise stays a flat line");
});

test("stacked bars have one sum above and one below zero", () => {
  assert.deepEqual(stackEnds([{ values: [3, 4, null] }, { values: [5, -2, -1] }]), [7, 0, 5, -3]);
});

test("units convert only when they measure the same thing", () => {
  assert.equal(converter("MW", "kW")(2), 2000);
  assert.equal(converter("mA", "A")(500), 0.5);
  assert.equal(converter("°F", "°C")(68), 20);
  for (const [from, to] of [["W", "Wh"], ["°C", "W"], ["%", ""], ["€/kWh", "€/Wh"]]) assert.equal(converter(from, to), null, `${from} ${to}`);
});

test("a chart reads its sensors from `entities`, and else from `entity`", () => {
  assert.deepEqual(chartEntities({ entities: ["sensor.a", { entity: "sensor.b", name: "B" }, {}] }), [{ entity: "sensor.a" }, { entity: "sensor.b", name: "B" }]);
  assert.deepEqual(chartEntities({ entity: "sensor.a" }), [{ entity: "sensor.a" }]);
});

test("a smooth line stays between its points", () => {
  const numbers = smoothLine([[0, 50], [10, 0], [20, 0], [30, 80]]).match(/-?\d+\.\d+/g).map(Number);
  assert.ok(numbers.filter((_, i) => i % 2).every((y) => y >= 0 && y <= 80));
});

test("the colors follow the type, the unit and the name of the entity", () => {
  const state = (entity_id, attributes) => ({ entity_id, attributes });
  const set = (config, ...rest) => colorSet(config, state(...rest));
  assert.equal(set({ variant: "ring" }, "sensor.a", { device_class: "battery" }), "battery");
  assert.equal(set({ variant: "ring" }, "sensor.telefoon_batterij", { unit_of_measurement: "%" }), "battery");
  assert.equal(set({ variant: "ring" }, "sensor.battery_power", { unit_of_measurement: "W" }), "one");
  assert.equal(set({ variant: "ring" }, "sensor.accurate", { unit_of_measurement: "%" }), "one");
  assert.equal(set({ variant: "upright" }, "sensor.room", { unit_of_measurement: "°C" }), "temperature");
  assert.equal(set({ variant: "ring" }, "sensor.room", { unit_of_measurement: "°C" }), "one");
  assert.equal(set({ variant: "ring", ramp: [{ color: "red" }] }, "sensor.a", { device_class: "battery" }), "own");
  assert.equal(set({ variant: "percent", accent: "red" }, "sensor.a", { device_class: "battery" }), "one", "a color of the user wins");
  assert.equal(set({ variant: "percent", ramp: [{ color: "red" }] }, "sensor.a", { device_class: "battery" }), "battery");
  assert.equal(set({ variant: "ring", colors: "one" }, "sensor.a", { device_class: "battery" }), "one");
});

test("a timeline shows the chosen states, and stops at now", () => {
  const rows = [[6, "off"], [8, "washing"], [9, "spinning"], [10, "washing"], [11, "off"]].map(([h, s]) => ({ t: at(h), s }));
  const period = { start: at(0), end: at(24), now: at(12) };
  const active = timelineRuns(rows, {}, period);
  assert.deepEqual([active.runs.length, active.time], [1, 3 * HOUR], "each state that is not quiet");
  const chosen = timelineRuns(rows, { states: [{ state: "spinning", color: "red" }] }, period);
  assert.deepEqual(chosen.runs, [{ from: at(9), to: at(10), state: "spinning", color: "red" }]);
  assert.equal(timelineRuns([{ t: at(-5), s: "on" }], {}, period).time, 12 * HOUR);
  assert.equal(timelineRuns([{ t: at(3), s: "unavailable" }], {}, period).time, 0);
});

test("the parts of a whole are never below zero and never no number", () => {
  const { amounts, sum, share } = partsOf([{ id: "a", value: 6, minus: 1 }, { id: "b", value: 3, minus: 4 }, { id: "c", value: null }, { id: "d", value: 5 }], ["a", "b"]);
  assert.deepEqual([amounts, sum, share], [[5, 0, null, 5], 10, 50]);
  assert.deepEqual(partsOf([{ id: "a", value: 0 }], ["a"]), { amounts: [0], sum: 0, share: null });
  assert.equal(partsOf([{ id: "a", value: 3, minus: null }]).amounts[0], null);
  const arcs = ringArcs([5, 0, null, 15]);
  assert.deepEqual(arcs.map((arc) => arc.index), [0, 3]);
  assert.ok(Math.abs(arcs.reduce((all, arc) => all + arc.length, 0) - 90) < 1e-9);
  assert.equal(ringArcs([4, 0])[0].length, 100);
  assert.deepEqual(ringArcs([0, null]), []);
});

test("`weekbars` has a bar for each day of a period of whole days", () => {
  const bars = (config) => lookSlots({ variant: "weekbars", ...config }, lookPeriod({ variant: "weekbars", ...config }, at(12)), 1).map((slot) => slot.length / HOUR);
  assert.deepEqual(bars({ from: "2 days", whole: true }), bars({ days: 3 }));
  assert.deepEqual(bars({ from: "4 days", whole: true }), [24, 24, 24, 24, 24]);
  assert.equal(bars({ from: "2 days", whole: true, bar: "12 hours" }).length, 6);
  assert.ok(bars({ from: "12 hours" }).length > 1);
});

test("the old statistics are read once per day, and again for another period", async () => {
  const old = new Map();
  const log = [];
  const hass = reader({ "recorder/statistics_during_period": [{ start: at(-300), end: at(-299), mean: 1 }] }, log);
  const read = (now, days) => fetchPast(hass, "sensor.a", { start: now - days * 24 * HOUR, end: now, now, old });
  await read(at(12), 20);
  const past = await read(at(12, 5), 20);
  const asked = () => log.filter(({ type }) => type.startsWith("recorder")).length;
  assert.deepEqual([asked(), past.rows.length, log.length], [1, 1, 3]);
  await read(at(12, 10), 30);
  assert.equal(asked(), 2);
  await read(at(36), 30);
  assert.equal(asked(), 3, "the next day");
});

test("only a meter with the state class `total` reads the attributes", async () => {
  for (const [counter, full] of [["total", true], ["total_increasing", false], [false, false]]) {
    const log = [];
    const history = [{ lu: at(1) / 1000, s: "5", a: { last_reset: "a" } }];
    const past = await fetchPast(reader({ "history/history_during_period": history }, log), "sensor.a", { start: at(0), end: at(12), now: at(12), counter });
    assert.deepEqual([log[0].no_attributes, log[0].minimal_response, past.points[0].reset], full ? [false, false, "a"] : [true, true, undefined]);
  }
});

test("a new state does not calculate the older bars again", () => {
  let reads = 0;
  const points = Array.from({ length: 2000 }, (_, i) => ({ t: at(0) + i * 20_000, get v() { reads++; return i; } }));
  const data = () => chartData([{ points }], { ...columns, bar: "10 minutes" }, { now: at(11, 10) });
  const first = data().slots;
  reads = 0;
  points.push({ t: at(11, 8), v: 5000 });
  const next = data().slots;
  assert.ok(reads < 100, `${reads} readings`);
  assert.deepEqual(next.slice(0, 60), first.slice(0, 60));
});

test("the first three colors of the parts differ in lightness", () => {
  const roles = PART_COLORS.slice(0, 3).map((color) => /--md-sys-color-([\w-]+)/.exec(color)[1]);
  // The tone of each role in the color system of M3, in a light and in a dark theme.
  const TONE = { primary: [40, 80], secondary: [40, 80], tertiary: [40, 80], "inverse-primary": [80, 40], outline: [50, 60] };
  for (const theme of [0, 1]) {
    const tones = roles.map((role) => TONE[role][theme]).sort((a, b) => a - b);
    assert.ok(tones.every((tone, i) => !i || tone - tones[i - 1] >= 10), tones.join(" "));
  }
  assert.equal(new Set(PART_COLORS).size, 6);
});

/* ---- the cards ---- */

const watt = (state, more) => [String(state), { unit_of_measurement: "W", device_class: "power", state_class: "measurement", ...more }];
const open = (config, home, past = {}) => {
  const card = openCard("glance-tile", config, home);
  card.hass.connection = {
    sendMessagePromise: async ({ entity_ids: [id] }) => {
      if (past[id] === "fail") throw new Error("failed");
      return { [id]: (past[id] ?? []).map(([hoursAgo, s]) => ({ lu: (Date.now() - hoursAgo * HOUR) / 1000, s: String(s) })) };
    },
  };
  return card;
};
const loaded = async (card) => {
  card._loadHistory();
  await new Promise((done) => setTimeout(done, 5));
  return card.drawn();
};
const legend = (drawn) => findAll(find(drawn, ".legend"), "span").map(text);
const PANELS = [{ entity: "sensor.east", name: "East" }, { entity: "sensor.west", name: "West" }];

test("a sensor that is gone does not take the other sensors with it", async () => {
  const card = open({ variant: "lines", entities: [...PANELS, { entity: "sensor.gone", name: "Gone" }] }, { "sensor.east": watt(100), "sensor.west": ["0.2", { unit_of_measurement: "kW" }] }, { "sensor.east": [[3, 50]], "sensor.west": "fail" });
  const drawn = await loaded(card);
  assert.deepEqual(legend(drawn), ["East 100 W", "West 200 W", "Gone Entity not found"]);
  assert.equal(card._hist[0].points.length, 1);
  assert.ok(findAll(drawn, ".line").length >= 1);
});

test("a failed request keeps the earlier history of that sensor", async () => {
  const past = { "sensor.east": [[3, 50]], "sensor.west": [[3, 60]] };
  const card = open({ variant: "lines", entities: PANELS }, { "sensor.east": watt(100), "sensor.west": watt(5) }, past);
  await loaded(card);
  past["sensor.east"] = "fail";
  past["sensor.west"] = [[3, 60], [2, 70]];
  card._loadHistory(true);
  await new Promise((done) => setTimeout(done, 5));
  assert.deepEqual(card._hist.map(({ points }) => points.length), [1, 2]);
  card.setConfig({ ...card.config, variant: "timeline" });
  card._loadHistory();
  assert.equal(card._hist, undefined, "the history of another look");
});

test("stacked bars show the total of now, and a tapped bar shows its own", async () => {
  const card = open({ variant: "columns", stacked: true, from: "3 hours", bar: "1 hour", entities: PANELS }, { "sensor.east": watt(100), "sensor.west": watt(50) }, { "sensor.east": [[9, 30]], "sensor.west": [[9, 20]] });
  const drawn = await loaded(card);
  assert.equal(text(find(drawn, ".chart-total")), "150 W");
  card._pickedHour = card._chartData.slots[0].t;
  assert.equal(text(find(card.drawn(), ".chart-total")), "50 W");
});

test("one bar of a chart is in the tab order, and the future has no buttons", async () => {
  const card = open({ variant: "columns", entities: PANELS }, { "sensor.east": watt(1), "sensor.west": watt(1) });
  const drawn = await loaded(card);
  const buttons = findAll(drawn, "button");
  assert.equal(buttons.filter((button) => button.attrs.tabindex === "0").length, 1);
  assert.equal(buttons.length + findAll(drawn, ".slot").length, card._chartData.slots.length);
  assert.ok(buttons.length <= new Date().getHours() + 1);
});

test("a timeline shows how long each entity was on", async () => {
  const card = open({ variant: "timeline", from: "4 hours", entities: [{ entity: "switch.fan", name: "Fan" }, { entity: "switch.gone", name: "Gone" }] }, { "switch.fan": "off" }, { "switch.fan": [[9, "off"], [3, "on"], [1.5, "off"]] });
  const drawn = await loaded(card);
  assert.deepEqual(findAll(drawn, ".lane").map(text), ["Fan 1 h 30", "Gone Entity not found"]);
  assert.equal(findAll(findAll(drawn, ".strip")[0], "i").length, 1);
  card.setConfig({ ...card.config, labels: "beside" });
  assert.equal(findAll(card.drawn(), "b").length, 0);
});

test("a tap on a name opens its own entity", async () => {
  for (const [variant, part] of [["ring", ".part-names"], ["lines", ".legend"]]) {
    const card = open({ variant, entities: PANELS }, { "sensor.east": watt(3), "sensor.west": watt(5) }, { "sensor.east": [[3, 3]], "sensor.west": [[3, 5]] });
    const opened = [];
    card._handleAction = ({ action, entity }) => opened.push(action, entity);
    const west = findAll(find(await loaded(card), part), "span")[1];
    click(west, card);
    assert.deepEqual(opened, ["more-info", "sensor.west"], variant);
    card.setConfig({ ...card.config, tap_action: { action: "navigate", navigation_path: "/a" } });
    assert.equal(findAll(find(card.drawn(), part), "span")[1].on.click?.name, undefined, "the tap is for the tile");
  }
});

test("a tap on a measured amount or a battery opens that entity", async () => {
  const forecast = Array.from({ length: 24 }, (_, i) => ({ datetime: new Date(new Date().setHours(i, 0, 0, 0)).toISOString(), value: 1 }));
  const home = { "sensor.f": ["14.2", { unit_of_measurement: "kWh", forecast }], "sensor.a": KWH(104), "sensor.t": "20", "sensor.battery": ["80", { unit_of_measurement: "%" }] };
  const own = async (config) => {
    const card = open(config, home, { "sensor.a": [[24, 100], [0.01, 104]] });
    const opened = [];
    card._handleAction = ({ entity }) => opened.push(entity);
    click(find(await loaded(card), ".opens"), card);
    return opened[0];
  };
  assert.equal(await own({ variant: "forecast", entity: "sensor.f", actual_entity: "sensor.a" }), "sensor.a");
  assert.equal(await own({ variant: "plain", entity: "sensor.t", battery_entity: "sensor.battery" }), "sensor.battery");
});

test("a strip with more than one color names its colors", async () => {
  const draw = (states) => loaded(open({ variant: "timeline", from: "4 hours", entities: [{ entity: "sensor.washer", name: "Washer", states }] }, { "sensor.washer": "off" }, { "sensor.washer": [[9, "off"]] }));
  const keys = async (states) => findAll(find(await draw(states), ".strip-keys"), "em").map(text);
  assert.deepEqual(await keys([{ state: "washing" }, { state: "rinsing" }, { state: "spinning", color: "red" }]), ["washing", "rinsing", "spinning"]);
  assert.deepEqual(await keys([{ state: "washing", color: "red" }, { state: "rinsing", color: "red" }, "spinning"]), ["washing, rinsing", "spinning"]);
  assert.equal(find(await draw(["washing"]), ".strip-keys"), undefined);
});

const ENERGY = (state) => [String(state), { unit_of_measurement: "kWh", device_class: "energy" }];
const PARTS = [{ entity: "sensor.solar", name: "Solar", minus: "sensor.returned" }, { entity: "sensor.grid", name: "Grid" }];

test("a ring shows the parts of a whole with a share, the total or nothing in the middle", () => {
  const home = { "sensor.solar": ENERGY(8), "sensor.returned": ["2000", { unit_of_measurement: "Wh" }], "sensor.grid": ENERGY(2) };
  const draw = (config, more) => open({ entities: PARTS, name: "Energy", variant: "ring", ...config }, { ...home, ...more }).drawn();
  const share = draw({ share_of: ["sensor.solar"], center_label: "Own energy" });
  assert.equal(text(find(share, ".part-center")), "75% Own energy");
  assert.equal(text(find(share, ".chart-total")), "8 kWh");
  assert.deepEqual(findAll(find(share, ".part-names"), "span").map(text), ["Solar 6 kWh", "Grid 2 kWh"]);
  assert.equal(text(find(draw({}), ".part-center")), "8 kWh");
  assert.equal(text(find(draw({ center: "none" }), ".part-center")), "");
  assert.equal(find(draw({ show_names: false }), ".part-names"), undefined);
  const track = draw({ variant: "bar", share_of: ["sensor.solar"], center_label: "own energy" });
  assert.equal(text(find(track, ".chart-total")), "75% own energy");
  assert.equal(findAll(find(track, ".part-track"), "i").length, 2);
});

test("a part that is not known or measures something else does not count", () => {
  const draw = (grid, solar = ENERGY(8)) => open({ entities: [{ entity: "sensor.solar", name: "Solar" }, PARTS[1]], variant: "ring", share_of: ["sensor.solar"] }, { "sensor.solar": solar, "sensor.grid": grid }).drawn();
  const names = (drawn) => findAll(find(drawn, ".part-names"), "span").map(text);
  const gone = draw(ENERGY("unavailable"));
  assert.deepEqual([names(gone)[1], text(find(gone, ".chart-total"))], ["Grid Unavailable", "8 kWh"]);
  assert.equal(text(find(draw(["21", { unit_of_measurement: "°C" }]), ".chart-total")), "8 kWh");
  const empty = draw(ENERGY(0), ENERGY(0));
  assert.equal(text(find(empty, ".part-center")), "-");
  assert.ok(!/NaN|Infinity/.test(text(empty)));
  assert.equal(findAll(empty, ".ring-arc").length, 0);
});

test("a ring with one entity stays a gauge", () => {
  const drawn = open({ variant: "ring", entities: [{ entity: "sensor.a" }] }, { "sensor.a": ["40", { unit_of_measurement: "%" }] }).drawn();
  assert.ok(find(drawn, ".ring") && !find(drawn, ".part-ring"));
});

test("an older look gives the card the settings of its new look", () => {
  assert.deepEqual(currentLook({ variant: "sparkline", entity: "sensor.a" }), { show_delta: false, variant: "spark", fill: false, entity: "sensor.a" });
  const card = open({ variant: "battery", entity: "sensor.b", max: 20 }, { "sensor.b": ["12", { unit_of_measurement: "%", device_class: "battery" }] });
  const drawn = card.drawn();
  assert.match(find(drawn, ".thermo").children[0].attrs.style, /height:12%/);
  assert.match(text(find(drawn, ".state")), /Battery/i);
});

const KWH = (state, more) => [String(state), { unit_of_measurement: "kWh", device_class: "energy", state_class: "total_increasing", ...more }];
const atNoon = (t, h = 14, m = 30) => t.mock.timers.enable({ apis: ["Date"], now: at(h, m) });
const xs = (path) => [...path.matchAll(/[MLC ](\d+\.\d+) \d+\.\d+/g)].map((match) => Number(match[1]));

test("a meter shows no amount while Home Assistant gives no history", async () => {
  const home = { "sensor.a": KWH(812.4), "sensor.b": KWH(400) };
  const past = { "sensor.a": "fail", "sensor.b": "fail" };
  const entities = [{ entity: "sensor.a", name: "A" }, { entity: "sensor.b", name: "B" }];
  const ring = await loaded(open({ variant: "ring", entities }, home, past));
  assert.deepEqual(findAll(find(ring, ".part-names"), "span").map(text), ["A -", "B -"]);
  assert.match(text(find(ring, ".part-center")), /^-/);
  const bars = await loaded(open({ variant: "columns", entities }, home, past));
  assert.deepEqual([legend(bars), findAll(bars, "em").filter((bar) => /height/.test(bar.attrs.style)).length], [["A -", "B -"], 0]);
  const slow = open({ variant: "ring", entities }, home);
  slow._firstLoad.late = true;
  assert.match(text(find(slow.drawn(), ".part-center")), /^-/, "no answer after two seconds");
});

test("a meter that is off now keeps what it counted", async (t) => {
  atNoon(t);
  const home = { "sensor.a": KWH("unavailable"), "sensor.b": KWH(52) };
  const past = { "sensor.a": [[6, 100], [3, 104], [1, "unavailable"]], "sensor.b": [[6, 50], [1, 52]] };
  const entities = [{ entity: "sensor.a", name: "A" }, { entity: "sensor.b", name: "B" }];
  const draw = (variant, history = past) => loaded(open({ variant, from: "0 days", whole: true, entities }, home, history));
  assert.deepEqual(findAll(find(await draw("ring"), ".part-names"), "span").map(text), ["A 4 kWh", "B 2 kWh"]);
  for (const variant of ["columns", "weekbars"]) assert.deepEqual(legend(await draw(variant)), ["A 4 kWh", "B 2 kWh"], variant);
  const asleep = await draw("ring", { ...past, "sensor.a": [[30, 100], [20, "unavailable"]] });
  assert.deepEqual(findAll(find(asleep, ".part-names"), "span").map(text), ["A 0 kWh", "B 2 kWh"], "off since yesterday");
  const woke = await draw("ring", { "sensor.a": [[30, 100], [20, "unavailable"], [3, 101], [2, 103]], "sensor.b": past["sensor.b"] });
  assert.equal(text(findAll(find(woke, ".part-names"), "span")[0]), "A 3 kWh", "what it counted before its first state of today");
  const never = await draw("ring", { ...past, "sensor.a": [[20, "unavailable"]] });
  assert.equal(text(findAll(find(never, ".part-names"), "span")[0]), "A Unavailable");
});

test("a forecast of a meter without history shows only what it expects", async () => {
  const forecast = Array.from({ length: 24 }, (_, i) => ({ datetime: new Date(new Date().setHours(i, 0, 0, 0)).toISOString(), value: 1 }));
  const home = { "sensor.f": ["14.2", { unit_of_measurement: "kWh", forecast }], "sensor.a": KWH(812.4) };
  const card = open({ variant: "forecast", entity: "sensor.f", actual_entity: "sensor.a" }, home, { "sensor.a": "fail" });
  card.hass.states["sensor.a"].last_changed = new Date().toISOString();
  const drawn = await loaded(card);
  assert.ok(!text(find(drawn, ".row-head")).includes("/"));
});

test("a small line stops at now, and its period can be minutes", async (t) => {
  atNoon(t);
  const home = { "sensor.a": watt(100), "sensor.b": watt(40) };
  const past = { "sensor.a": [[20, 50], [5, 60], [0.2, 80]], "sensor.b": [[20, 10], [3, 40]] };
  const line = async (config) => findAll(await loaded(open({ variant: "spark", ...config }, home, past)), config.entities ? ".line" : ".spark-stroke").map((path) => Math.max(...xs(path.attrs.d)));
  const today = { from: "0 days", whole: true };
  const [one] = await line({ entity: "sensor.a", ...today });
  assert.ok(one > 200 && one < 215, `${one} of 340`);
  for (const x of await line({ entities: ["sensor.a", "sensor.b"], ...today })) assert.ok(x > 58 && x < 64, `${x} of 100`);
  for (const from of ["20 minutes", "45 minutes"]) assert.deepEqual(await line({ entity: "sensor.a", from }), [340], from);
  const card = open({ variant: "spark", entity: "sensor.a", from: "90 minutes", caption: "{hours} h" }, home, past);
  assert.equal(card._histHours, 1.5);
  assert.match(text(await loaded(card)), /1\.5 h/);
});

test("each bar of a week has its own last day", async (t) => {
  atNoon(t);
  const card = open({ variant: "columns", entity: "sensor.a", from: "1 month", whole: true }, { "sensor.a": KWH(500) }, { "sensor.a": [[900, 100], [1, 500]] });
  const names = findAll(await loaded(card), "button").map((button) => button.attrs["aria-label"].split(":")[0]);
  assert.deepEqual(names.slice(0, 2), ["May 1 - May 3", "May 4 - May 10"]);
});

test("the bar of today has the full color, also with days after it", async (t) => {
  atNoon(t);
  const past = { "sensor.a": [[100, 0], [30, 20], [2, 30]], "sensor.b": [[100, 0], [30, 10], [2, 20]] };
  const drawn = await loaded(open({ variant: "weekbars", entities: ["sensor.a", "sensor.b"], from: "0 weeks", whole: true }, { "sensor.a": KWH(30), "sensor.b": KWH(20) }, past));
  const full = findAll(find(drawn, ".weekbars"), "span").map((bar) => findAll(bar, "i").some((part) => part.attrs.style && !part.attrs.style.includes("32%")));
  assert.deepEqual(full, [false, false, true, false, false, false, false]);
});

test("the strip of a timeline names its states", async (t) => {
  atNoon(t);
  const card = open({ variant: "timeline", entity: "sensor.a" }, { "sensor.a": "idle" }, { "sensor.a": [[5, "washing"], [3, "spinning"], [2, "idle"]] });
  card.hass.formatEntityState = (state, value = state.state) => `<${value}>`;
  assert.equal(find(await loaded(card), ".strip").attrs["aria-label"], "sensor.a, 3 h, <washing> 2 h, <spinning> 1 h");
});

test("a caption with several sensors has no placeholders left", async () => {
  const entities = ["sensor.a", "sensor.b"];
  const home = { "sensor.a": KWH(12), "sensor.b": KWH(3) };
  const past = { "sensor.a": [[2000, 2], [1, 12]], "sensor.b": [[2000, 1], [1, 3]] };
  for (const config of [{ variant: "spark" }, { variant: "weekbars", summary_period: "current_month" }]) {
    const caption = "{value} {unit} {hours} {days}" + (config.summary_period ? " {buckets} {summary_delta} {summary_delta_signed} {summary_delta_pct}" : "");
    const line = text(find(await loaded(open({ ...config, entities, caption }, home, past)), ".gauge-caption"));
    assert.match(line, /^12 kWh/);
    assert.doesNotMatch(line, /[{}]/);
  }
});

test("`accent` does not color one sensor of a list", () => {
  const colors = (entities) => open({ variant: "lines", accent: "red", entities }, { "sensor.a": watt(1), "sensor.b": watt(2) })._sensors().map((sensor) => sensor.color);
  assert.deepEqual(colors(["sensor.a"]), ["red"]);
  assert.ok(!colors(["sensor.a", "sensor.b"]).includes("red"));
});

test("an older battery is a percentage, and a temperature in kelvin has no scale of its own", () => {
  const draw = (config, unit, state) => open({ entity: "sensor.a", ...config }, { "sensor.a": [state, { unit_of_measurement: unit, device_class: config.variant }] }).drawn();
  assert.equal(text(find(draw({ variant: "battery", unit: "pct" }, "%", "77.6"), ".big")), "78 %");
  assert.equal(text(find(draw({ variant: "battery" }, "pct", "77.6"), ".big")), "78 %");
  assert.match(find(find(draw({ variant: "temperature", unit: "deg" }, "°C", "20"), ".thermo"), "i").attrs.style, /height:50%/);
  const kelvin = draw({ variant: "temperature" }, "K", "293.2");
  assert.match(text(find(kelvin, ".big")), /293\.2 K/);
  assert.equal(find(kelvin, ".thermo"), undefined);
  const scaled = draw({ variant: "temperature", min: 273, max: 313 }, "K", "293");
  assert.match(find(find(scaled, ".thermo"), "i").attrs.style, /height:50%;background:var\(--md-sys-color-primary/);
});

test("a long number with an icon in the corner gets a smaller size", () => {
  const chars = (state) => Number(/--chars:([\d.]+)/.exec(find(open({ variant: "energy", entity: "sensor.a" }, { "sensor.a": KWH(state) }).drawn(), ".fit").attrs.style)[1]);
  assert.deepEqual([chars(1095.3), chars(5)], [7, 1]);
});

test("`power` and the ladder that replaces it draw the same", async () => {
  const { powerAsLadder } = await import("../src/cards/glance-tile/looks.js");
  for (const [state, unit] of [["2.5", "kW"], ["1234", "W"]]) {
    for (const limits of [{}, { max: 5000 }, { min: 500, max: 4000 }]) {
      const home = { "sensor.a": [state, { unit_of_measurement: unit, device_class: "power" }] };
      const power = { variant: "power", entity: "sensor.a", bars: 8, ...limits };
      const draw = (config) => {
        const drawn = open(config, home).drawn();
        return [text(drawn), findAll(drawn, ".lit").length];
      };
      assert.deepEqual(draw(powerAsLadder(power, { attributes: { unit_of_measurement: unit } })), draw(power), `${state} ${unit} ${JSON.stringify(limits)}`);
    }
  }
});

test("a forecast follows `last_reset` of the meter with the real value", async (t) => {
  atNoon(t, 2, 30);
  const forecast = Array.from({ length: 24 }, (_, i) => ({ datetime: new Date(at(i)).toISOString(), value: 1 }));
  const meter = (state, last_reset) => KWH(state, { state_class: "total", last_reset });
  const card = open({ variant: "forecast", entity: "sensor.f", actual_entity: "sensor.a" }, { "sensor.f": ["14", { unit_of_measurement: "kWh", forecast }], "sensor.a": meter(1.3, "today") });
  card.hass.states["sensor.a"].last_changed = new Date(at(1, 50)).toISOString();
  const rows = [[at(-1, 48), 18.2, "yesterday"], [at(0, 5), 0.3, "today"], [at(0, 50), 0.8, "today"]];
  card.hass.connection.sendMessagePromise = async ({ no_attributes }) => ({ "sensor.a": rows.map(([time, s, last_reset]) => ({ lu: time / 1000, s: String(s), ...(!no_attributes && { a: { last_reset } }) })) });
  assert.match(text(find(await loaded(card), ".row-head")), /1\.3 \/ 14/);
});
