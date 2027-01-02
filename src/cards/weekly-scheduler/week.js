/**
 * Periods as the screen shows them, in minutes. A period that runs past midnight is one
 * period here: its `to` is more than 1440. A schedule helper stores it as two blocks, one up to
 * 24:00 and one from 00:00 on the next day. No Lit and no hass, so the unit tests can use it.
 */
import { DAYS, clone, minutes } from "./model.js";
import { hhmm, sortedBlocks } from "./view-model.js";

export const DAY = 1440;
export const STEP = 15;

const nextDay = (day) => (day + 1) % 7;
const same = (a, b) => JSON.stringify(a || {}) === JSON.stringify(b || {});

/** Whether `b`, the first block of a day, continues `a`, the last block of the day before. */
const continues = (a, b) =>
  !!a && !!b && minutes(a.to) === DAY && minutes(b.from) === 0 && minutes(b.to) < minutes(a.from) && same(a.data, b.data);

/**
 * The periods that a day shows. Each has:
 * - `day`: the day on which it starts
 * - `tail`: it started on the day before
 * - `over`: it ends on the next day
 * - `top` and `bottom`: the part that is on this day
 */
export function periodsOf(week, day, wrap = true) {
  const blocks = sortedBlocks(week, day);
  const before = wrap ? sortedBlocks(week, (day + 6) % 7).at(-1) : null;
  const after = wrap ? sortedBlocks(week, nextDay(day))[0] : null;
  return blocks.map((block, i) => {
    const top = minutes(block.from), bottom = minutes(block.to), { data } = block;
    if (i === 0 && continues(before, block)) return { day: (day + 6) % 7, from: minutes(before.from), to: DAY + bottom, top, bottom, tail: true, data };
    if (i === blocks.length - 1 && continues(block, after)) return { day, from: top, to: DAY + minutes(after.to), top, bottom, over: true, data };
    return { day, from: top, to: bottom, top, bottom, data };
  });
}

/** The same times and settings. */
export const samePeriod = (a, b) => !!a && !!b && a.from === b.from && a.to === b.to && same(a.data, b.data);

/** The days on which this period starts, always with its own day. */
export const daysOfPeriod = (week, period) =>
  DAYS.flatMap((_, day) => (day === period.day || periodsOf(week, day).some((p) => !p.tail && samePeriod(p, period)) ? [day] : []));

/** The stored blocks of a period that starts on `day`. */
function pieces({ from, to, data }, day) {
  const block = (a, b) => ({ from: `${hhmm(a)}:00`, to: `${hhmm(b)}:00`, data: clone(data || {}) });
  return to > DAY
    ? [{ day, block: block(from, DAY) }, { day: nextDay(day), block: block(0, to - DAY) }]
    : [{ day, block: block(from, to) }];
}

const copyOf = (week) => Object.fromEntries(DAYS.map((d) => [d, clone(week?.[d] || [])]));

/** The week without `period` on the given days. A day without it stays as it is. */
export function removePeriod(week, period, days) {
  const next = copyOf(week);
  for (const day of days) {
    for (const piece of pieces(period, day)) {
      const key = DAYS[piece.day];
      next[key] = next[key].filter((b) => !(b.from.slice(0, 5) === piece.block.from.slice(0, 5) && b.to.slice(0, 5) === piece.block.to.slice(0, 5) && same(b.data, period.data)));
    }
  }
  return next;
}

/**
 * Puts `next` on the given days, in place of `old` when there is one. Returns `{ week }`, or
 * `{ conflict }` with the period that is in the way and the day on which the new one starts.
 */
export function putPeriod(week, old, next, days) {
  const result = old ? removePeriod(week, old, days) : copyOf(week);
  for (const day of [...days].sort((a, b) => a - b)) {
    for (const piece of pieces(next, day)) {
      const from = minutes(piece.block.from), to = minutes(piece.block.to);
      const other = periodsOf(result, piece.day).find((p) => from < p.bottom && to > p.top);
      if (other) return { conflict: { day, other, next: piece.day !== day } };
    }
    for (const piece of pieces(next, day)) {
      const list = result[DAYS[piece.day]];
      list.push(piece.block);
      list.sort((a, b) => minutes(a.from) - minutes(b.from));
    }
  }
  return { week: result };
}

/** How to solve a conflict: another start, another end, or both. null when only another day helps. */
export function wayOut({ from, to }, { other, next }) {
  // `other` on the time line of the new period.
  const shift = next ? DAY : 0;
  const top = other.top + shift, bottom = other.bottom + shift;
  if (top > from) return { to: top };
  if (bottom < to) return { from: bottom };
  return null;
}

/** The periods that start on `source`, in place of those that start on each of the other days. */
export function copyDay(week, source, destinations) {
  const own = periodsOf(week, source).filter((p) => !p.tail);
  let result = copyOf(week);
  const days = destinations.filter((day) => day !== source);
  for (const day of days) for (const p of periodsOf(result, day)) if (!p.tail) result = removePeriod(result, p, [day]);
  for (const day of days) {
    for (const p of own) {
      for (const piece of pieces(p, day)) {
        // What a longer period of another day already takes stays with that period.
        const from = Math.max(minutes(piece.block.from), ...periodsOf(result, piece.day).filter((o) => o.top <= minutes(piece.block.from) && o.bottom > minutes(piece.block.from)).map((o) => o.bottom));
        const to = Math.min(minutes(piece.block.to), ...periodsOf(result, piece.day).filter((o) => o.top >= from).map((o) => o.top));
        if (to <= from) continue;
        const list = result[DAYS[piece.day]];
        list.push({ ...piece.block, from: `${hhmm(from)}:00`, to: `${hhmm(to)}:00` });
        list.sort((a, b) => minutes(a.from) - minutes(b.from));
      }
    }
  }
  return result;
}

/** The free time around the periods: before the first one, between two, and after the last one. */
export function freeTime(periods) {
  const ends = [0, ...periods.map((p) => p.bottom)], starts = [...periods.map((p) => p.top), DAY];
  return ends.map((from, i) => ({ from, to: starts[i] }));
}

/** A new period of at most two hours in the free time `gap`, at the half hour of `at`. */
export function newPeriod(gap, at) {
  // Without a position, the new period starts at 07:00 if that time is free, so not at midnight.
  const wanted = at ?? (gap.from <= 420 && gap.to > 420 ? 420 : gap.from);
  const from = Math.max(gap.from, Math.min(Math.floor(wanted / 30) * 30, gap.to - STEP));
  return { from, to: Math.min(from + 120, gap.to) };
}

/**
 * What runs now, and the next period, counted in minutes from the start of today.
 * `next` can be up to a week away. Both are null for an empty week.
 */
export function nowAndNext(week, today, at) {
  const all = [];
  for (let offset = -1; offset <= 7; offset++) {
    for (const p of periodsOf(week, (today + offset + 7) % 7)) if (!p.tail) all.push({ ...p, start: p.from + offset * DAY, end: p.to + offset * DAY });
  }
  const current = all.find((p) => p.start <= at && at < p.end) ?? null;
  const next = all.find((p) => p.start > at && p !== current) ?? null;
  const last = all.filter((p) => p.end <= at).at(-1) ?? all.at(-1) ?? null;
  return { current, next, last };
}

/** The period that ends before the free time at `at` on `day`, up to a week back. */
export function periodBefore(week, day, at) {
  for (let back = 0; back <= 7; back++) {
    const found = periodsOf(week, (day - back + 7) % 7).filter((p) => back || p.bottom <= at).at(-1);
    if (found) return found;
  }
  return null;
}
