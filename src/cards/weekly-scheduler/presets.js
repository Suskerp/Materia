/**
 * Presets: a pattern to copy into a group's week. One either keeps its
 * periods in the card's own config (the same every day) or points at a
 * schedule helper. Pure, so card and editor share it.
 */
import { DAYS, clock, clone, minutes, presetDayBlocks } from "./model.js";
import { hhmm } from "./view-model.js";

/** What a plan refers to a preset by: its helper, or its name. */
export const presetKey = (preset) => preset?.schedule || preset?.name || "";

/** A period of a preset as a schedule block. An end at 00:00 is midnight. */
export function periodBlock(period) {
  const to = clock(period.to) === "00:00" ? 1440 : minutes(period.to);
  return {
    from: `${hhmm(minutes(period.from))}:00`, to: `${hhmm(to)}:00`,
    data: period.actions ? { materia_actions: JSON.stringify(period.actions) } : period.temperature != null ? { temperature: Number(period.temperature) } : {},
  };
}

/** A schedule block as a period of a preset. */
export function blockPeriod(block) {
  const { materia_actions, temperature } = block.data || {};
  return { from: clock(block.from), to: clock(block.to), ...(materia_actions ? { actions: JSON.parse(materia_actions) } : temperature != null ? { temperature } : {}) };
}

/** The week of a preset kept in the card; null for one in a helper. */
export function presetWeek(preset) {
  if (!Array.isArray(preset?.periods)) return null;
  const day = preset.periods
    .filter((p) => p && minutes(p.from) < (clock(p.to) === "00:00" ? 1440 : minutes(p.to)))
    .map(periodBlock).sort((a, b) => minutes(a.from) - minutes(b.from));
  return Object.fromEntries(DAYS.map((d) => [d, clone(day)]));
}

/** A helper's preset moved into the card: the periods of its chosen day. */
export function presetFromWeek(preset, week) {
  const { schedule, source_day, ...rest } = preset;
  return { ...rest, periods: presetDayBlocks(week, source_day).map(blockPeriod) };
}

/** The preset a plan's entry means: one of the group's, or a bare helper. */
export function planPreset(group, entry) {
  const key = entry?.source || entry?.preset;
  if (!key) return null;
  return (group?.presets || []).find((p) => presetKey(p) === key) || (entry.source ? { schedule: entry.source, source_day: entry.source_day } : null);
}

export const planEntry = (schedule, preset) => (preset.schedule
  ? { schedule, source: preset.schedule, ...(preset.source_day ? { source_day: preset.source_day } : {}) }
  : { schedule, preset: preset.name });

/** Keep plans pointing at a preset that was renamed or moved into the card. */
export function relinkPlans(plans, before, after) {
  if (!plans?.length || before.length !== after.length) return plans;
  let next = plans;
  after.forEach((group, i) => {
    const old = before[i].presets || [], now = group.presets || [];
    if (before[i].schedule !== group.schedule || old.length !== now.length) return;
    const oldKeys = old.map(presetKey), newKeys = now.map(presetKey);
    now.forEach((preset, p) => {
      // Only a changed key, not a changed order.
      if (oldKeys[p] === newKeys[p] || newKeys.includes(oldKeys[p]) || oldKeys.includes(newKeys[p])) return;
      next = next.map((plan) => ({ ...plan, groups: (plan.groups || []).map((e) => (e.schedule === group.schedule && (e.source || e.preset || "") === oldKeys[p] ? planEntry(group.schedule, preset) : e)) }));
    });
  });
  return next;
}
