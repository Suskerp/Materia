/**
 * Carries out a group's week with the Scheduler integration. The schedule
 * helper stays the one place the week is kept; Scheduler only gets entries
 * made from it, found again by their tag, so they can always be rebuilt.
 */
import { DAYS, minutes } from "./model.js";
import { hhmm, sortedBlocks } from "./view-model.js";
import { domainOf, periodActions, cleanSettings } from "./targets.js";
import { toSchedulerActions } from "../schedule/scheduler-model.js";

export const WEEK_TAG = "materia_week_";
export const weekTag = (schedule) => WEEK_TAG + String(schedule).replace(/^schedule\./, "");
export const hasScheduler = (hass) => !!(hass?.services?.scheduler?.add && hass.services.scheduler.edit && hass.services.scheduler.remove);

/** One device's settings as Scheduler actions; none for "leave as is". */
export function settingsCalls(entity, settings) {
  if (!settings || !Object.keys(settings).length) return [];
  const { state, action, ...data } = settings;
  const call = (service, service_data = {}) => ({ entity_id: entity, service, ...(Object.keys(service_data).length ? { service_data } : {}) });
  if (action) return action.action === "toggle" ? [call("homeassistant.toggle")] : toSchedulerActions(action);
  const domain = domainOf({ entity });
  if (domain === "climate") return [call(data.temperature != null || data.target_temp_low != null ? "climate.set_temperature" : "climate.set_hvac_mode", data)];
  if (domain === "humidifier") return [
    call(`humidifier.turn_${state || "on"}`),
    ...(data.humidity != null ? [call("humidifier.set_humidity", { humidity: data.humidity })] : []),
    ...(data.mode ? [call("humidifier.set_mode", { mode: data.mode })] : []),
  ];
  if (domain === "number" || domain === "input_number") return [call(`${domain}.set_value`, data)];
  if (domain === "select" || domain === "input_select") return [call(`${domain}.select_option`, data)];
  return [call(`${domain}.turn_${state || "on"}`, data)];
}

/**
 * The week as Scheduler entries: one per set of days that do the same.
 * A period runs from its start to its end, so an edit during it applies at
 * once. What happens at the end is a moment of its own (no stop), so an edit
 * between periods does not repeat it; neither are buttons, scenes and scripts.
 */
export function weekEntries(week, members, hass) {
  const days = DAYS.map((_, day) => sortedBlocks(week, day));
  const slots = DAYS.map(() => []);
  days.forEach((blocks, day) => blocks.forEach((block, i) => {
    const actions = periodActions(block, members, hass);
    const calls = (phase) => actions.flatMap((a, m) => settingsCalls(a.entity, cleanSettings(members[m], a[phase])));
    const from = minutes(block.from), to = minutes(block.to);
    const start = calls("start"), end = calls("end");
    const momentary = actions.some((a) => a.start?.action);
    if (start.length) slots[day].push({ start: `${hhmm(from)}:00`, ...(momentary ? {} : { stop: `${hhmm(to % 1440)}:00` }), actions: start });
    const next = to === 1440 ? days[(day + 1) % 7][0] : blocks[i + 1];
    // A period that follows directly sets every device itself.
    if (end.length && !(next && minutes(next.from) === to % 1440)) slots[to === 1440 ? (day + 1) % 7 : day].push({ start: `${hhmm(to % 1440)}:00`, actions: end });
  }));
  const byContent = new Map();
  slots.forEach((list, day) => {
    if (!list.length) return;
    list.sort((a, b) => a.start.localeCompare(b.start));
    const key = JSON.stringify(list);
    if (!byContent.has(key)) byContent.set(key, { weekdays: [], timeslots: list });
    byContent.get(key).weekdays.push(DAYS[day].slice(0, 3));
  });
  return [...byContent.values()].map((e) => (e.weekdays.length === 7 ? { ...e, weekdays: ["daily"] } : e));
}

/** An entry in comparable form, whether Scheduler or the card wrote it. */
const signature = (entry) => JSON.stringify((entry.timeslots || []).map((s) => [s.start, s.stop || null,
  (s.actions || []).map((a) => [a.service, a.entity_id || null, Object.entries(a.service_data || {}).sort(([x], [y]) => x.localeCompare(y))])]));
const sameDays = (a, b) => [...a].sort().join() === [...b].sort().join();

/** The fewest service calls that turn the existing entries into the wanted ones. */
export function entryChanges(existing, wanted, { tag, name }) {
  const left = [...existing], calls = [], open = [];
  const take = (match) => { const i = left.findIndex(match); return i < 0 ? null : left.splice(i, 1)[0]; };
  const rest = wanted.filter((w) => !take((e) => sameDays(e.weekdays, w.weekdays) && signature(e) === signature(w)));
  const edit = (e, w) => calls.push(["edit", { entity_id: e.entity_id, weekdays: w.weekdays, timeslots: w.timeslots }]);
  for (const w of rest) {
    const same = take((e) => sameDays(e.weekdays, w.weekdays));
    if (same) edit(same, w); else open.push(w);
  }
  for (const w of open) {
    const spare = left.shift();
    if (spare) edit(spare, w);
    else calls.push(["add", { ...w, repeat_type: "repeat", name, tags: [tag] }]);
  }
  // Removed first, so no two entries ever act on the same day.
  return [...left.map((e) => ["remove", { entity_id: e.entity_id }]), ...calls];
}

/** Make Scheduler match the week; `active` false takes the group's entries away. */
export async function syncScheduler(hass, { schedule, name, week, members, active }) {
  if (!hasScheduler(hass)) return;
  const tag = weekTag(schedule);
  const list = await hass.callWS({ type: "scheduler" });
  const existing = (Array.isArray(list) ? list : []).filter((e) => (e.tags || []).includes(tag));
  for (const [service, data] of entryChanges(existing, active ? weekEntries(week, members, hass) : [], { tag, name })) {
    await hass.callService("scheduler", service, data);
  }
}
