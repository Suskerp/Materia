/* Pure helpers for materia-time-input (no Lit, no DOM): node-testable. */

/** input_datetime state ("YYYY-MM-DD HH:MM:SS", "YYYY-MM-DD" or "HH:MM:SS") → native input value. */
export function inputValue(state, kind) {
  const date = state.match(/^(\d{4}-\d{2}-\d{2})/)?.[1];
  const time = state.match(/(?:^|\s)(\d{2}:\d{2})(?::\d{2})?$/)?.[1];
  if (kind === "datetime") return date && time ? `${date}T${time}` : "";
  if (kind === "date") return date || "";
  return time || "";
}

/** Native input value → input_datetime.set_datetime data, or null when incomplete. */
export function serviceData(value, kind) {
  if (kind === "datetime") {
    const m = /^(\d{4}-\d{2}-\d{2})T(\d{2}:\d{2})/.exec(value || "");
    return m ? { datetime: `${m[1]} ${m[2]}:00` } : null;
  }
  if (kind === "date") return /^\d{4}-\d{2}-\d{2}$/.test(value || "") ? { date: value } : null;
  return /^\d{2}:\d{2}$/.test(value || "") ? { time: `${value}:00` } : null;
}

/** What "clear" writes: an input_datetime can't be empty, so a fixed moment far in the past. */
export const CLEARED_DATETIME = "2000-01-01 00:00:00";

/** Native input value → a compact "dd/mm HH:MM" (or "dd/mm" for a date); the
 *  year (two digits) is added only when it isn't `thisYear`. "" when there's no date. */
export function shortValue(value, kind, thisYear) {
  const m = /^(\d{4})-(\d{2})-(\d{2})(?:T(\d{2}:\d{2}))?/.exec(value || "");
  if (!m || kind === "time") return "";
  const date = `${m[3]}/${m[2]}${Number(m[1]) === thisYear ? "" : `/${m[1].slice(2)}`}`;
  return kind === "datetime" && m[4] ? `${date} ${m[4]}` : date;
}
