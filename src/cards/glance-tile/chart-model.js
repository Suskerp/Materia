/**
 * The arithmetic behind the looks of the glance tile that read a period: the charts, the timeline
 * and the parts. Free of the DOM, so that tests can use a fixed clock.
 */
import { bucketSpans, fetchNumericHistory, fetchStatistics, resample } from "../../utils/history.js";
import { periodOf, slotsOf, startOf } from "../../utils/period.js";
import { actualInHour } from "./model.js";

const HOUR = 3_600_000;
const DAY = 24 * HOUR;

/** The looks with a list of sensors and axes. */
export const isChart = (variant) => variant === "lines" || variant === "columns";
/** The looks that show a period of one or more entities. */
export const isGraph = (variant) => isChart(variant) || ["timeline", "spark", "weekbars"].includes(variant);
/** The looks that show the parts of a whole when they have more than one entity. */
export const isParts = (config) => ["ring", "bar"].includes(config?.variant) && Array.isArray(config.entities) && chartEntities(config).length > 1;
/** The looks that use the list `entities`. */
export const usesList = (variant) => isGraph(variant) || variant === "ring" || variant === "bar";

/** The colors of the sensors in a chart, in the order of the list. */
const role = (name) => `var(--md-sys-color-${name})`;
export const CHART_COLORS = ["primary", "tertiary", "secondary", "outline"].map(role);

/** The colors of the parts of a whole. The first three differ in lightness, in a light and in a dark
 *  theme, so they also differ for people who do not see the difference in color. */
export const PART_COLORS = [...["primary", "inverse-primary", "outline", "tertiary"].map(role), "var(--md-sys-cust-color-scale-green, #5E9E50)", "var(--md-sys-cust-color-scale-orange, #D9713C)"];

/** The sensors of a chart: `entities`, or the entity of the tile. */
export function chartEntities(config) {
  const list = Array.isArray(config?.entities) && config.entities.length ? config.entities : [{ entity: config?.entity }];
  return list.map((item) => (typeof item === "string" ? { entity: item } : item)).filter((item) => item?.entity);
}

/* ---- older looks ---- */

const OLD = {
  battery: ({ min, max, ramp, precision, ...config }) => ({ colors: "battery", ...config, variant: "upright" }),
  temperature: ({ ramp, precision, ...config }) => ({ colors: "temperature", ...config, variant: "upright" }),
  energy: (config) => ({ corner_icon: "mdi:lightning-bolt", ...config, variant: "plain" }),
  sparkline: (config) => ({ show_delta: false, ...config, variant: "spark", fill: false }),
  events: ({ icon, ...config }) => ({
    color: "var(--md-sys-color-primary-container)",
    color_on: "var(--md-sys-color-on-primary-container)",
    ...config,
    variant: "weekbars",
    show_icon: false,
    show_value: false,
    color_today_only: false,
  }),
};

/** A config with an older look, as the look that draws the same. */
export const currentLook = (config) => OLD[config?.variant]?.(config) ?? config;

/* ---- colors ---- */

const WORDS = {
  battery: /(^|[^a-z])(battery|batterij|accu)([^a-z]|$)/i,
  temperature: /(temperature|temperatuur)/i,
};

/** The ways to write the unit of a percentage. */
export const isPercent = (unit) => /^(%|pct|percent)$/i.test(unit ?? "");

/** What the entity measures, from its type, its unit and its name: "battery", "temperature" or null. */
export function measuredKind(stateObj, name = "") {
  const { device_class: kind, unit_of_measurement: unit, friendly_name: own } = stateObj?.attributes ?? {};
  if (kind === "battery" || kind === "temperature") return kind;
  if (kind) return null;
  if (unit === "°C" || unit === "°F") return "temperature";
  const text = `${stateObj?.entity_id ?? ""} ${own ?? ""} ${name}`.replaceAll("_", " ");
  if (isPercent(unit) && WORDS.battery.test(text)) return "battery";
  return !unit && WORDS.temperature.test(text) ? "temperature" : null;
}

/** The set of colors: "one", "battery", "temperature" or "own". A tile for a room has its color
 *  by temperature only as an upright bar: the other looks show more than rooms. */
export function colorSet(config, stateObj) {
  if (["one", "battery", "temperature", "own"].includes(config.colors)) return config.colors;
  if (config.accent) return "one";
  // The glass has the battery colors for a battery, and one color for all else.
  if (config.variant === "percent") return measuredKind(stateObj, config.name) === "battery" ? "battery" : "one";
  if (config.ramp?.length) return "own";
  const kind = measuredKind(stateObj, config.name);
  return kind === "battery" || (kind && config.variant === "upright") ? kind : "one";
}

/* ---- the period ---- */

/** The period that the look shows. The older options `hours` and `days` still work. */
export function lookPeriod(config, now = Date.now()) {
  const number = (value, usual, most) => Math.max(1, Math.min(most, Math.round(Number(value) || usual)));
  if (config.variant === "spark") return periodOf(config, { now, from: `${number(config.hours, 24, 2160)} hours`, whole: false });
  if (config.variant === "weekbars") return periodOf(config, { now, from: `${number(config.days, 3, 90) - 1} days` });
  return periodOf(config, { now });
}

/** The time of one bar that the look always has for this period. Undefined: it depends on the length
 *  of the period. `weekbars` has a bar for each day when its period is a number of whole days. */
export const usualBar = (config, period) => (config.variant === "weekbars" && period.whole && period.from.unit === "day" ? "1 day" : undefined);

/** The bars of a look. Lines have no bars beside each other. */
export const lookSlots = (config, period, sensors) =>
  slotsOf(period, {
    bar: config.bar ?? usualBar(config, period),
    sensors: config.variant === "lines" || config.stacked ? 1 : sensors,
  });

/* ---- units ---- */

const PREFIX = { m: 1e-3, "": 1, k: 1e3, M: 1e6, G: 1e9, T: 1e12 };
const readUnit = (unit) => {
  const match = /^([mkMGT]?)(W|Wh|VA|VAh|var|varh|A|V|Hz|B|B\/s|bit\/s|Pa)$/.exec(unit ?? "");
  return match && { size: PREFIX[match[1]], stem: match[2] };
};

/** Changes a value from one unit to another. Null: the units do not measure the same thing. */
export function converter(from, to) {
  if ((from ?? "") === (to ?? "")) return (value) => value;
  if (from === "°F" && to === "°C") return (value) => ((value - 32) * 5) / 9;
  if (from === "°C" && to === "°F") return (value) => (value * 9) / 5 + 32;
  const [a, b] = [readUnit(from), readUnit(to)];
  return a && b && a.stem === b.stem ? (value) => (value * a.size) / b.size : null;
}

/* ---- the past ---- */

/** The days of history that a look reads in detail. Before that, statistics have a value per hour. */
const DETAIL = 2 * DAY;

/** `aggregate` that the long-term statistics can answer. */
const inStatistics = (counter, aggregate) => (counter ? aggregate === "delta" : ["mean", "min", "max"].includes(aggregate));

/**
 * The past of one sensor, `{ points, rows, rawStart }`. `rows`: statistics for the time before
 * `rawStart`. Null: a failed request.
 * `old`: a Map in which the function keeps the statistics, for the next call. Statistics of some days
 * ago do not change.
 */
export async function fetchPast(hass, id, { start, end, counter = false, aggregate = counter ? "delta" : "mean", detail = false, now = Date.now(), old = new Map() }) {
  const to = Math.min(end, now);
  const raw = async (from) => (from < to ? fetchNumericHistory(hass, id, (to - from) / HOUR, to, { resets: counter === "total" }) : []);
  const rawStart = startOf(now - DETAIL, "day");
  const kept = hass.states[id]?.attributes?.state_class && !detail && inStatistics(counter, aggregate);
  if (!kept || start >= rawStart - DAY) {
    const points = await raw(start);
    return points && { points, rows: [], rawStart: null };
  }
  // More than three months: a value per day is enough for bars of a day.
  const period = to - start > 92 * DAY ? "day" : "hour";
  // Complete days, so the question is the same during the whole day.
  const first = startOf(start, "day");
  const last = Math.min(rawStart, startOf(startOf(to - 1, "day") + 1.5 * DAY, "day"));
  const key = [first, last, period].join("|");
  const known = old.get(id);
  const [all, points] = await Promise.all([known?.key === key ? known.rows : fetchStatistics(hass, id, { start: first, end: last, period }), raw(rawStart)]);
  if (all) old.set(id, { key, rows: all });
  if (!all || !points) return null;
  const rows = all.filter((part) => part.end > start && part.start < to);
  if (rows.length) return { points, rows, rawStart };
  const whole = await raw(start);
  return whole && { points: whole, rows: [], rawStart: null };
}

const COMBINE = {
  delta: (parts) => parts.reduce((sum, { v }) => sum + v, 0),
  mean: (parts) => parts.reduce((sum, { v, time }) => sum + v * time, 0) / parts.reduce((sum, { time }) => sum + time, 0),
  min: (parts) => Math.min(...parts.map(({ v }) => v)),
  max: (parts) => Math.max(...parts.map(({ v }) => v)),
};
COMBINE.sum = COMBINE.count = COMBINE.delta;

/** The value of a sensor in a part of the time, or null. `counter`: see `actualInHour`. */
export function measure({ points = [], rows = [], rawStart = null, counter = false, aggregate = counter ? "delta" : "mean" }, t, length, now) {
  if (t >= now) return null;
  const end = Math.min(t + length, now);
  const parts = [];
  for (const known of rows) {
    const time = Math.min(known.end, end, rawStart) - Math.max(known.start, t);
    if (time <= 0) continue;
    const v = aggregate === "delta" ? (known.change == null ? null : (known.change * time) / (known.end - known.start)) : known[aggregate];
    if (v != null) parts.push({ v, time });
  }
  const from = Math.max(t, rawStart ?? t);
  if (from < end) {
    const direct = aggregate === "mean" || (counter && aggregate === "delta");
    const v = direct
      ? actualInHour(points, from, { counter: aggregate === "delta" && counter, now, length: end - from })
      : bucketSpans(points, [{ start: from, end }], aggregate)[0]?.v;
    if (v != null) parts.push({ v, time: end - from });
  }
  return parts.length ? COMBINE[aggregate](parts) : null;
}

const finished = new WeakMap();

/** The same as `measure`. It keeps the values of the bars before the last point, because a new state
 *  cannot change them. */
function measureOnce(sensor, t, length, now) {
  const { points = [], counter, aggregate } = sensor;
  if (!points.length || t + length > points.at(-1).t) return measure(sensor, t, length, now);
  if (!finished.has(points)) finished.set(points, new Map());
  const known = finished.get(points);
  const key = `${t}|${length}|${counter}|${aggregate}`;
  if (!known.has(key)) known.set(key, measure(sensor, t, length, now));
  return known.get(key);
}

/** The past as one list of points, for a small line. */
export const asPoints = ({ points, rows = [] }) =>
  rows.length ? [...rows.map(({ start, end, mean, state }) => (mean == null ? { t: end, v: state } : { t: start, v: mean })), ...points] : points;

/** The points of a small line over the whole period. A point after now has no value, so the line stops. */
export function sparkPoints(series, period, count, now = Date.now()) {
  const points = resample(series, count, (period.end - period.start) / HOUR, period.end);
  const half = (period.end - period.start) / points.length / 2;
  return points.map((point) => (point.t - half > now ? { ...point, v: null } : point));
}

/* ---- charts ---- */

/** Start of the time that a chart reads. A chart of today also looks at yesterday. */
export const readFrom = (config, period) => (isChart(config.variant) && period.today ? startOf(period.start - HOUR, "day") : period.start);

/**
 * The columns of a chart with one or more sensors.
 * A chart of today leaves out the empty bars at both ends, such as the night of solar panels. The
 * bars that had a value yesterday stay, so the chart keeps its width during the day. Until the
 * hour of the first value of yesterday, the chart shows yesterday.
 *
 * @param sensors one `{ points, rows, rawStart, counter, convert }` for each sensor
 * @returns {{ slots: {t,length,values}[], stops: {t,length,values,x}[], lines: {x,v}[][], yesterday: boolean }}
 *   `lines`: the points of each line, with `x` from 0 to 1. A meter has one point for each bar,
 *   without the bar that is not complete. Another sensor has two. Only for the look `lines`.
 */
export function chartData(sensors, config, { now = Date.now() } = {}) {
  const period = lookPeriod(config, now);
  const read = (sensor, t, length) => {
    const value = measureOnce(sensor, t, length, now);
    return value == null ? null : (sensor.convert ?? ((v) => v))(value);
  };
  const columns = (shown) => lookSlots(config, shown, sensors.length).map(({ t, length }) => ({ t, length, values: sensors.map((sensor) => read(sensor, t, length)) }));
  const used = (slot) => slot.values.some((value) => value);
  let slots = columns(period);
  let yesterday = period.yesterday;
  if (isChart(config.variant) && period.today) {
    const clock = ({ t }) => new Date(t).getHours() * 60 + new Date(t).getMinutes();
    const past = columns({ ...period, start: startOf(period.start - HOUR, "day"), end: period.start });
    const busy = new Set(past.filter(used).map(clock));
    const first = past.find(used);
    yesterday = !!first && !slots.some(used) && clock({ t: now }) < clock(first);
    const hit = (slot) => busy.has(clock(slot)) || (!yesterday && used(slot));
    if (yesterday) slots = past;
    const from = slots.findIndex(hit);
    if (from >= 0) slots = slots.slice(from, slots.findLastIndex(hit) + 1);
  }
  const lines = config.variant !== "lines" ? [] : sensors.map((sensor, i) =>
    slots.flatMap(({ t, length, values }, n) =>
      sensor.counter
        ? [{ x: (n + 0.5) / slots.length, v: t + length > now ? null : values[i] }]
        : [0, 1].map((half) => ({ x: (n + 0.25 + half / 2) / slots.length, v: read(sensor, t + (half * length) / 2, length / 2) }))
    )
  );
  return { slots, stops: lines.length ? lineStops(slots, lines, sensors) : slots, lines, yesterday, period };
}

/** The moments that a graph with lines can show, `{ t, length, values, x }[]`. One for each point of
 *  the lines, or one for each bar with a meter or with long bars. */
function lineStops(slots, lines, sensors) {
  const whole = sensors.some((sensor) => sensor.counter) || slots.some((slot) => slot.length > DAY / 2);
  if (whole) return slots.map((slot, n) => ({ ...slot, x: (n + 0.5) / slots.length }));
  return slots.flatMap(({ t, length }, n) =>
    [0, 1].map((half) => ({ t: t + (half * length) / 2, length: length / 2, x: lines[0][2 * n + half].x, values: lines.map((line) => line[2 * n + half].v) }))
  );
}

/** The sums above and below zero of each bar with the parts on each other. */
export const stackEnds = (slots) =>
  slots.flatMap(({ values }) => [1, -1].map((sign) => values.reduce((sum, value) => (value * sign > 0 ? sum + value : sum), 0)));

const NICE = [1, 2, 2.5, 5, 10];

/**
 * The scale of a chart. It starts at zero, except for lines far from zero, such as the temperature
 * in a room. `min` and `max` are the limits of the user.
 * @returns {{ min, max, values, digits }} `values`: round numbers between both ends, highest first
 */
export function chartAxis(values, { bars = false, min = null, max = null } = {}) {
  const known = values.filter((value) => value != null);
  if (!known.length) known.push(0);
  if (min != null && max != null && min > max) [min, max] = [max, min];
  if (min === max) min = max = null;
  const low = Math.min(...known);
  const high = Math.max(...known);
  let from = Math.min(0, low);
  let to = Math.max(0, high);
  if (!bars && low > 0 && low > high / 2) from = low;
  if (!bars && high < 0 && high < low / 2) to = high;
  // A line that hardly moves stays a flat line.
  const least = Math.max(Math.abs(low), Math.abs(high)) * 0.02 || 1;
  if (to - from < least) {
    const middle = (from + to) / 2;
    [from, to] = [middle - least / 2, middle + least / 2];
    if (low === 0 && high === 0) [from, to] = [0, 1];
  }
  from = min ?? from;
  to = max ?? to;
  if (to <= from) {
    if (max == null) to = from + least;
    else from = to - least;
  }
  const size = (to - from) / 3;
  const power = Math.floor(Math.log10(size));
  const step = NICE.find((n) => n * 10 ** power >= size * (1 - 1e-9)) * 10 ** power;
  if (min == null) from = Math.floor(from / step + 1e-9) * step;
  if (max == null) to = Math.ceil(to / step - 1e-9) * step;
  const [first, last] = [Math.ceil(from / step - 1e-9), Math.floor(to / step + 1e-9)];
  const ticks = Array.from({ length: last - first + 1 }, (_, i) => (last - i) * step);
  const digits = [0, 1, 2, 3, 4, 5].find((n) => ticks.every((value) => Math.abs(value - Number(value.toFixed(n))) < step / 100)) ?? 6;
  return { min: from, max: to, values: ticks.map((value) => Number(value.toFixed(digits)) || 0), digits };
}

/** A smooth SVG line through `points`, [[x, y]]. It does not go past the points. */
export function smoothLine(points) {
  const at = (n) => n.toFixed(2);
  let d = `M${at(points[0][0])} ${at(points[0][1])}`;
  if (points.length === 1) return `${d}h0.01`;
  for (let i = 0; i < points.length - 1; i++) {
    const [a, b, c, e] = [points[i - 1] ?? points[i], points[i], points[i + 1], points[i + 2] ?? points[i + 1]];
    const inside = (y) => Math.min(Math.max(y, Math.min(b[1], c[1])), Math.max(b[1], c[1]));
    d += `C${at(b[0] + (c[0] - a[0]) / 6)} ${at(inside(b[1] + (c[1] - a[1]) / 6))} ${at(c[0] - (e[0] - b[0]) / 6)} ${at(inside(c[1] - (e[1] - b[1]) / 6))} ${at(c[0])} ${at(c[1])}`;
  }
  return d;
}

/* ---- timeline ---- */

/** The states in which nothing happens. All other states show on a timeline without `states`. */
const QUIET = ["", "off", "idle", "closed", "standby", "docked", "not_home", "stopped", "finished", "ready", "none", "false", "0", "clear", "disarmed", "locked", "below_horizon"];
const UNKNOWN = ["unavailable", "unknown"];

/** The states of an item that the timeline shows, with a color for each. Null: each state in which something happens. */
export function shownStates(item) {
  const list = (Array.isArray(item.states) ? item.states : []).map((one) => (typeof one === "string" ? { state: one } : one)).filter((one) => one?.state);
  return list.length ? list.map((one, i) => ({ state: String(one.state), color: one.color || (i === 0 && item.color) || CHART_COLORS[i % CHART_COLORS.length] })) : null;
}

/** The colors of a strip with the states of each, `[{ color, states }]`. Empty for a strip with one color. */
export function stripColors(item) {
  const keys = [];
  for (const { state, color } of shownStates(item) ?? []) {
    const key = keys.find((one) => one.color === color);
    if (key) key.states.push(state);
    else keys.push({ color, states: [state] });
  }
  return keys.length > 1 ? keys : [];
}

/**
 * The parts of the strip of one entity, `{ runs: [{ from, to, state, color }], time, times }`.
 * - `time`: the total time in ms
 * - `times`: the time in ms of each state
 * @param rows `[{ t, s }]`, oldest first
 */
export function timelineRuns(rows, item, { start, end, now = Date.now() }) {
  const states = shownStates(item);
  const stop = Math.min(end, now);
  const runs = [];
  const times = {};
  rows.forEach(({ t, s }, i) => {
    const low = s.toLowerCase();
    const shown = states ? states.find((one) => one.state.toLowerCase() === low) : !QUIET.includes(low) && !UNKNOWN.includes(low) && { color: item.color || CHART_COLORS[0] };
    const [from, to] = [Math.max(start, t), Math.min(stop, rows[i + 1]?.t ?? stop)];
    if (!shown || to <= from) return;
    times[s] = (times[s] ?? 0) + to - from;
    const last = runs.at(-1);
    if (last && last.to === from && last.color === shown.color) last.to = to;
    else runs.push({ from, to, state: s, color: shown.color });
  });
  return { runs, times, time: runs.reduce((sum, run) => sum + run.to - run.from, 0) };
}

/* ---- parts ---- */

/**
 * The parts of a ring or a track.
 * @param items `[{ id, value, minus }]`. `value` null: not known, or another quantity. `minus`
 *   undefined: nothing to subtract.
 * @param shareOf the entities of which the share is asked
 * @returns {{ amounts, sum, share }} `share` in percent. Null when the sum is zero.
 */
export function partsOf(items, shareOf = []) {
  const amounts = items.map(({ value, minus }) => (value == null || minus === null ? null : Math.max(0, value - (minus ?? 0))));
  const sum = amounts.reduce((total, value) => total + (value ?? 0), 0);
  const chosen = items.reduce((total, { id }, i) => total + (shareOf.includes(id) ? amounts[i] ?? 0 : 0), 0);
  return { amounts, sum, share: sum > 0 ? Math.round((chosen / sum) * 100) : null };
}

/** The arcs of a ring in percent of its circle, `[{ at, length, index }]`, with a gap between them. */
export function ringArcs(amounts, gap = 5) {
  const drawn = amounts.map((value, index) => ({ value, index })).filter(({ value }) => value > 0);
  const sum = drawn.reduce((total, { value }) => total + value, 0);
  if (drawn.length === 1) return [{ at: 0, length: 100, index: drawn[0].index }];
  const room = 100 - drawn.length * gap;
  let at = gap / 2;
  return drawn.map(({ value, index }) => {
    const length = Math.max(0.1, (value / sum) * room);
    const arc = { at, length, index };
    at += length + gap;
    return arc;
  });
}
