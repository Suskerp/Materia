/**
 * The period that a chart shows, and its bars. All edges follow the local clock, so a day with a
 * change to or from summer time has 23 or 25 hours.
 */

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

export const UNITS = ["minute", "hour", "day", "week", "month"];
const LENGTH = { minute: MINUTE, hour: HOUR, day: DAY, week: 7 * DAY, month: 30.4375 * DAY };
/** More bars than this cannot be read, and they make a dashboard slow. */
const MOST_BARS = 200;

/** "36 hours" as `{ count: 36, unit: "hour" }`. Null: not a length of time. */
export function readSpan(text) {
  const match = /^\s*(\d+(?:\.\d+)?)?\s*(minute|hour|day|week|month)s?\s*$/i.exec(String(text ?? ""));
  return match && { count: Number(match[1] ?? 1), unit: match[2].toLowerCase() };
}

export const writeSpan = ({ count, unit }) => `${count} ${unit}${count === 1 ? "" : "s"}`;

/** The length of a span in ms. A month is an average month. */
export const spanLength = ({ count, unit }) => count * LENGTH[unit];

/** `t` moved by a number of units. 31 March minus a month is the last day of February. */
function shift(t, count, unit) {
  if (unit === "minute" || unit === "hour" || !Number.isInteger(count)) return t + count * LENGTH[unit];
  const at = new Date(t);
  if (unit !== "month") at.setDate(at.getDate() + count * (unit === "week" ? 7 : 1));
  else {
    const day = at.getDate();
    at.setDate(1);
    at.setMonth(at.getMonth() + count);
    at.setDate(Math.min(day, new Date(at.getFullYear(), at.getMonth() + 1, 0).getDate()));
  }
  return at.getTime();
}

/** The start of the minute, hour, day, week or month of `t`. A week starts on Monday. */
export function startOf(t, unit) {
  const at = new Date(t);
  // Without setMinutes: on the night with two hours 2:00, that goes to the first one.
  if (unit === "minute" || unit === "hour") return t - (unit === "hour" ? at.getMinutes() * MINUTE : 0) - at.getSeconds() * 1000 - at.getMilliseconds();
  if (unit === "week") at.setDate(at.getDate() - ((at.getDay() + 6) % 7));
  if (unit === "month") at.setDate(1);
  at.setHours(0, 0, 0, 0);
  return at.getTime();
}

/** The start of a later or earlier day, week or month. In a country that changes the clock at midnight,
 *  the day of the change starts at 1:00, and the next one still at 0:00. */
const shiftDays = (start, count, unit) => startOf(shift(start, count, unit), "day");

/** The same bar in its largest unit: 60 minutes is 1 hour. */
function simple({ count, unit }) {
  const size = { minute: 60, hour: 24 }[unit];
  return size && count % size === 0 ? simple({ count: count / size, unit: unit === "minute" ? "hour" : "day" }) : { count, unit };
}

/** The first edge at or before `t`. */
function edgeBefore(t, { count, unit }) {
  const at = new Date(t);
  const minutes = at.getHours() * 60 + at.getMinutes();
  if (unit === "minute") return startOf(t, "minute") - (minutes % count) * MINUTE;
  if (unit !== "hour" || count === 1 || count > 24) return startOf(t, unit);
  at.setHours(Math.floor(at.getHours() / count) * count, 0, 0, 0);
  return at.getTime();
}

/** The first edge after `t`. */
function edgeAfter(t, { count, unit }) {
  const before = edgeBefore(t, { count, unit });
  if (!["minute", "hour"].includes(unit)) return shiftDays(before, count, unit);
  if (unit !== "hour" || count === 1 || count > 24) return shift(before, count, unit);
  const at = new Date(t);
  at.setHours(Math.min(24, (Math.floor(at.getHours() / count) + 1) * count), 0, 0, 0);
  return at.getTime();
}

const STEPS = [
  ...[5, 10, 15, 30].map((count) => ({ count, unit: "minute" })),
  ...[1, 3, 6].map((count) => ({ count, unit: "hour" })),
  ...["day", "week", "month"].map((unit) => ({ count: 1, unit })),
];

/** The bar that fits the length of the period. `sensors`: the number of bars beside each other. */
export function automaticBar(length, sensors = 1) {
  const most = ({ count, unit }) => {
    if (unit === "day") return sensors > 2 ? 16 : 31;
    return sensors > 2 ? 12 : sensors > 1 || (unit === "hour" && count > 1) ? 24 : 36;
  };
  // A day of 25 hours also has a bar for each hour.
  const fits = (bar) => length / spanLength(bar) <= most(bar) * 1.05;
  return STEPS.find(fits) ?? STEPS.at(-1);
}

/**
 * The period of a config.
 * - `from`: how long ago it starts, such as "36 hours".
 * - `until`: how long ago it ends. Without it, the period ends now.
 * - `whole`: complete days, weeks or months. "0 days" is then today, and the period ends at the
 *   end of the day of `until`.
 *
 * @returns {{ start, end, whole, from, until, past, today, yesterday }} `end` is not in the period.
 *   `past`: it ended before now.
 */
export function periodOf(config, { now = Date.now(), from: usual = "0 days", whole: usually = true } = {}) {
  const own = readSpan(config?.from);
  const from = own ?? readSpan(usual);
  const until = readSpan(config?.until) ?? { count: 0, unit: from.unit };
  const whole = own ? config.whole === true : usually;
  let start;
  let end;
  if (whole) {
    const parts = [from, until].map(({ count, unit }) => {
      const t = startOf(shift(now, -Math.floor(count), unit), unit);
      return { t, next: ["minute", "hour"].includes(unit) ? shift(t, 1, unit) : shiftDays(t, 1, unit) };
    });
    start = Math.min(...parts.map((part) => part.t));
    end = Math.max(...parts.map((part) => part.next));
  } else {
    const edges = [from, until].map(({ count, unit }) => shift(now, -count, unit));
    start = Math.min(...edges);
    end = Math.max(...edges);
    // Nothing between both ends: then one unit.
    if (start === end) start = shift(end, -1, from.unit);
  }
  const midnight = startOf(now, "day");
  const oneDay = whole && end === shiftDays(start, 1, "day");
  return { start, end, whole, from, until, past: end < now || (whole && end === now), today: oneDay && start === midnight, yesterday: oneDay && end === midnight };
}

/** The bars of a period, as `{ t, length }`. The last bar of a period until now holds now. */
export function slotsOf({ start, end, whole }, { bar, sensors = 1 } = {}) {
  const wanted = readSpan(bar);
  const length = end - start;
  const own = wanted?.count > 0 && length / spanLength(wanted) <= MOST_BARS;
  const size = own ? simple(wanted) : automaticBar(length, sensors);
  let t = start;
  // In "24 hours", the hour in which the period starts is not complete, so it has no bar.
  if (!whole && edgeBefore(start, size) < start && edgeAfter(start, size) < end) t = edgeAfter(start, size);
  else if (!whole) t = edgeBefore(start, size);
  const slots = [];
  while (t < end && slots.length <= MOST_BARS * 2) {
    const next = edgeAfter(t, size);
    slots.push({ t, length: next - t });
    t = next;
  }
  return slots;
}
