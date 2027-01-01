/**
 * The arithmetic behind the glance tile's `zones` and `forecast` variants,
 * free of the DOM so it can be tested against a fixed clock.
 */

import { indexAfter } from "../../utils/history.js";

const HOUR = 3600 * 1000;

const num = (v) => {
  if (v == null || v === "" || typeof v === "boolean") return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
};

/**
 * A range cut into consecutive zones. Each zone runs from the end of the one
 * before it up to its own boundary: `entity` when set, else the number `to`,
 * else the end of the range.
 *
 * A boundary that cannot be read (its entity is gone or unknown) does not cut:
 * its stretch joins the next zone, and its mark carries `at: null`. Guessing a
 * place for a limit would state one that nobody set.
 *
 * @param read (entityId) => number | null
 * @returns {{ segments: {from,to,fill,zone}[], marks: {label,at,zone}[] }}
 *   `fill` is the filled share of the segment, 0..1.
 */
export function layoutZones(zones, { min, max, value }, read = () => null) {
  const segments = [];
  const marks = [];
  let from = min;
  for (const zone of Array.isArray(zones) ? zones : []) {
    if (!zone || typeof zone !== "object") continue;
    const bounded = zone.entity || num(zone.to) != null;
    const raw = zone.entity ? num(read(zone.entity)) : num(zone.to);
    if (zone.label) marks.push({ label: zone.label, at: bounded ? raw : max, zone });
    if (bounded && raw == null) continue;
    // Never backwards and never past the range: a limit set below the one
    // before it leaves an empty zone, not a negative one.
    const to = Math.min(max, Math.max(from, bounded ? raw : max));
    if (to > from) segments.push({ from, to, zone });
    from = to;
  }
  // What the zones leave over is still part of the range.
  if (from < max) segments.push({ from, to: max, zone: {} });
  for (const s of segments) {
    s.fill = value == null ? 0 : Math.min(1, Math.max(0, (value - s.from) / (s.to - s.from)));
  }
  return { segments, marks };
}

const TIME_KEYS = ["period_start", "start", "start_time", "datetime", "time", "from", "hour"];
const VALUE_KEYS = ["pv_estimate", "value", "price", "total", "estimate", "power", "energy"];

const readTime = (raw) => {
  if (raw instanceof Date) return raw.getTime();
  if (typeof raw === "number") return raw < 1e12 ? raw * 1000 : raw;
  if (typeof raw !== "string") return null;
  const t = Date.parse(raw);
  return Number.isFinite(t) ? t : null;
};

/** A forecast attribute as `[{ t, v }]`, oldest first: a list of objects that
 *  each hold a time and a number. Anything else is an empty list. */
export function readForecast(list, valueKey) {
  if (!Array.isArray(list)) return [];
  const out = [];
  for (const row of list) {
    if (!row || typeof row !== "object") continue;
    const timeKey = TIME_KEYS.find((k) => readTime(row[k]) != null);
    const key = valueKey || VALUE_KEYS.find((k) => num(row[k]) != null);
    const v = key ? num(row[key]) : null;
    if (timeKey && v != null) out.push({ t: readTime(row[timeKey]), v });
  }
  return out.sort((a, b) => a.t - b.t);
}

/** The attribute that holds the forecast: the one asked for, else the
 *  shortest-named one that reads as a forecast (a per-roof copy of the same
 *  list carries a longer name than the total). */
export function findForecast(attributes, { attribute, valueKey } = {}) {
  if (attribute) return readForecast(attributes?.[attribute], valueKey);
  const names = Object.keys(attributes || {}).sort((a, b) => a.length - b.length || a.localeCompare(b));
  for (const name of names) {
    const points = readForecast(attributes[name], valueKey);
    if (points.length) return points;
  }
  return [];
}

const localDay = (t) => new Date(t).setHours(0, 0, 0, 0);
const localHour = (t) => new Date(t).setMinutes(0, 0, 0);

/** One day of a forecast, one point per hour (shorter steps are averaged):
 *  today when the list holds today, else its first day. */
export function forecastHours(points, now = Date.now()) {
  if (!points?.length) return [];
  const today = localDay(now);
  const day = points.some((p) => localDay(p.t) === today) ? today : localDay(points[0].t);
  const hours = new Map();
  for (const p of points) {
    if (localDay(p.t) !== day) continue;
    const t = localHour(p.t);
    if (!hours.has(t)) hours.set(t, []);
    hours.get(t).push(p.v);
  }
  return [...hours].sort((a, b) => a[0] - b[0]).map(([t, vs]) => ({ t, v: vs.reduce((a, b) => a + b, 0) / vs.length }));
}

const meters = new WeakMap();

/** The readings of a meter as one count that starts at the first reading. It continues when the
 *  meter starts again.
 *  - `total_increasing`: a reading below 90% of the last one is a new start, as in Home Assistant.
 *    A smaller drop is an error of the meter, and does not count.
 *  - `total`: the meter can also go down. Only another `last_reset` is a new start, as in the
 *    statistics of Home Assistant.
 *  The function reads each point once, also when the series gets new points at its end. */
function counted(series, kind) {
  let known = meters.get(series);
  if (known?.kind !== kind) meters.set(series, (known = { kind, points: [], read: 0, last: null, sum: 0, reset: undefined }));
  for (; known.read < series.length; known.read++) {
    const { t, v, reset } = series[known.read];
    if (v == null) continue;
    const { last } = known;
    const again = reset !== undefined && reset !== known.reset;
    if (again) known.reset = reset;
    if (last != null) {
      if (kind === "total") known.sum += again ? v : v - last;
      else if (v >= last) known.sum += v - last;
      else if (v < last * 0.9) known.sum += v;
      else continue;
    }
    known.last = v;
    known.points.push({ t, v: known.sum });
  }
  return known.points;
}

/** What really happened in the hour that starts at `t`, or null when it is not
 *  known. `counter`: how far a meter moved in the hour, with the `state_class` of the meter or
 *  true for one that only goes up. Otherwise the average
 *  over the elapsed part of the hour, each value weighted by how long it held.
 *  `length`: another time than an hour. */
export function actualInHour(series, t, { counter, energy, now = Date.now(), length = HOUR }) {
  if (t >= now || !series?.length) return null;
  const end = Math.min(t + length, now);
  const first = indexAfter(series, t);
  let held = series[first - 1]?.v ?? null;
  const steps = series.slice(first, indexAfter(series, end));
  if (counter) {
    if (held == null && steps.every((p) => p.v == null)) return null;
    const count = counted(series, counter === "total" ? counter : "total_increasing");
    const to = count[indexAfter(count, end) - 1];
    const from = count[indexAfter(count, t) - 1] ?? count[0];
    return to ? to.v - from.v : null;
  }
  let at = t;
  let area = 0;
  let span = 0;
  for (const p of [...steps, { t: end, v: null }]) {
    if (held != null) {
      area += held * (p.t - at);
      span += p.t - at;
    }
    held = p.v;
    at = p.t;
  }
  // An amount grows through the hour; only a finished hour equals its average.
  return span > 0 ? area / (energy ? HOUR : span) : null;
}

/** The hours to draw, each with `v` (expected) and `actual` (null when there is
 *  none). Empty hours at both ends, a solar forecast's night, are left out. */
export function forecastBars(points, { series = null, counter = false, energy = false, factor = 1, now = Date.now() } = {}) {
  // A meter of the class `total` without `last_reset` does not tell when it starts again. A
  // forecast expects no negative hours, so a large drop is a new start there.
  const meter = counter === "total" && !series?.some((p) => p.reset !== undefined) ? "total_increasing" : counter;
  const bars = forecastHours(points, now).map(({ t, v }) => {
    const actual = series ? actualInHour(series, t, { counter: meter, energy, now }) : null;
    return { t, v, actual: actual == null ? null : actual * factor, current: now >= t && now < t + HOUR };
  });
  const used = (b) => b.v !== 0 || (b.actual ?? 0) !== 0;
  const first = bars.findIndex(used);
  if (first < 0) return bars;
  let last = bars.length - 1;
  while (!used(bars[last])) last--;
  return bars.slice(first, last + 1);
}

/** The dew point in °C (Magnus), or null. */
function dewPoint(celsius, humidity) {
  if (celsius == null || !(humidity > 0)) return null;
  const a = Math.log(Math.min(100, humidity) / 100) + (17.625 * celsius) / (243.04 + celsius);
  return (243.04 * a) / (17.625 - a);
}

/** A temperature in another unit. Any other unit stays as it is. */
export function inUnit(value, from, to) {
  if (value == null || from === to) return value;
  if (from === "°F" && to === "°C") return ((value - 32) * 5) / 9;
  if (from === "°C" && to === "°F") return (value * 9) / 5 + 32;
  return value;
}

const TEMPERATURES = ["temperature", "apparent_temperature", "dew_point", "templow"];
const UNIT_OF = { precipitation: "precipitation_unit", wind_speed: "wind_speed_unit", wind_gust_speed: "wind_speed_unit", pressure: "pressure_unit" };
const PERCENT = ["humidity", "precipitation_probability", "cloud_coverage"];

/** The unit of a field of the forecast, from the weather entity. */
export function weatherUnit(key, attributes = {}) {
  if (TEMPERATURES.includes(key)) return attributes.temperature_unit ?? "°C";
  return PERCENT.includes(key) ? "%" : attributes[UNIT_OF[key]] ?? "";
}

/** One field of an hour of the forecast. Few weather services give the dew point, so it is
 *  calculated from the temperature and the humidity. */
function weatherValue(hour, key, unit) {
  const value = num(hour[key]);
  if (value != null || key !== "dew_point") return value;
  return inUnit(dewPoint(inUnit(num(hour.temperature), unit, "°C"), num(hour.humidity)), "°C", unit);
}

/**
 * The bars of an hourly weather forecast, from the hour of now. With `compare`, the value of a
 * sensor, a bar is that value minus the forecast, not below zero.
 * `best`: the hour that gets the full color. That is the highest hour with `compare`, and else
 * the first hour. Null: no hour is better than zero.
 */
export function weatherBars(list, { key = "temperature", unit, compare, compareUnit = unit, hours = 24, now = Date.now() } = {}) {
  const start = localHour(now);
  const bars = [];
  for (const hour of Array.isArray(list) ? list : []) {
    const t = readTime(hour?.datetime);
    if (t == null || t < start || t >= start + hours * HOUR) continue;
    const value = inUnit(weatherValue(hour, key, unit), unit, compareUnit);
    if (value != null) bars.push({ t, v: compare === undefined ? value : Math.max(0, compare - value) });
  }
  bars.sort((a, b) => a.t - b.t);
  if (compare === undefined) return { bars, best: bars[0] ?? null };
  const best = bars.reduce((top, bar) => (bar.v > (top?.v ?? 0) ? bar : top), null);
  return { bars, best };
}

/** Round values for a vertical axis from zero to just past `top`: two or three
 *  steps, highest first. `digits` is what every value needs to look alike. */
export function valueAxis(top) {
  if (!(top > 0)) return null;
  const power = Math.floor(Math.log10(top / 3));
  const nice = [1, 2, 2.5, 5, 10].find((n) => n * 10 ** power >= (top / 3) * (1 - 1e-9));
  const step = nice * 10 ** power;
  const count = Math.ceil(top / step - 1e-9);
  return {
    max: count * step,
    values: Array.from({ length: count + 1 }, (_, i) => (count - i) * step),
    digits: Math.max(0, (nice === 2.5 ? 1 : nice === 10 ? -1 : 0) - power),
  };
}

/** Factor from one unit to another that differs only by "k": W to kW. */
export function unitFactor(from, to) {
  if (!from || !to || from === to) return 1;
  const stem = (u) => u.replace(/^k/, "").replace(/h$/, "");
  if (stem(from) !== stem(to)) return 1;
  const kilo = (u) => (u.startsWith("k") ? 1000 : 1);
  return kilo(from) / kilo(to);
}

/** The states that count as on when the config names none. */
export const ACTIVE_STATES = ["on", "open", "running", "playing", "heat", "heating", "home", "true", "active"];

/** The extra values of the tile: `metrics`, or the older options `metric_1_entity` and so on. */
export function configuredMetrics(config) {
  if (Array.isArray(config?.metrics)) return config.metrics;
  return [1, 2, 3]
    .map((i) => ({
      entity: config?.[`metric_${i}_entity`],
      label: config?.[`metric_${i}_label`],
      value: config?.[`metric_${i}_value`],
      unit: config?.[`metric_${i}_unit`],
      tap_action: config?.[`metric_${i}_tap_action`],
    }))
    .filter((m) => m.entity || m.label || m.value);
}
