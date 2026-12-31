/** The list of values below the weather, for the visual editor (no Lit, no DOM). */

import { DEFAULT_PRIORITY, VALUE_ICONS } from "./defaults.js";

export const VALUE_TYPES = Object.keys(VALUE_ICONS);

/** A value is a string or an object with a `type`. */
export const typeOf = (entry) => (typeof entry === "string" ? entry : entry?.type);

const typesOf = (entries) => [...new Set(entries.map(typeOf))];
const isCondition = (entry) => typeOf(entry) === "condition";
const metricsOf = (config) => (Array.isArray(config?.metrics) ? config.metrics : ["minmax"]);

/** The values in the order that the card uses when two levels are the same. */
export function listValues(config) {
  const entries = metricsOf(config).filter((entry) => !isCondition(entry));
  if (!config?.sort_by_severity) return entries;
  const priority = config.priority ?? DEFAULT_PRIORITY;
  // This editor saved both lists in the same order. Two sensors then keep their own place.
  if (String(priority) === String(typesOf(entries))) return entries;
  const rank = (entry) => (priority.includes(typeOf(entry)) ? priority.indexOf(typeOf(entry)) : priority.length);
  return [...entries].sort((a, b) => rank(a) - rank(b));
}

/** The config with this list and this order. The card does not show `condition`, but it stays in the config. */
export function withValues(config, entries, worstFirst = !!config.sort_by_severity) {
  const seen = new Set();
  const list = entries.filter((entry) => {
    const type = typeOf(entry);
    if (type !== "sensor" && seen.has(type)) return false;
    seen.add(type);
    return true;
  });
  const next = { ...config, metrics: [...metricsOf(config).filter(isCondition), ...list] };
  if (worstFirst) Object.assign(next, { sort_by_severity: true, priority: typesOf(list) });
  else {
    delete next.sort_by_severity;
    delete next.priority;
  }
  return next;
}

/** The types to choose from: each type once, except a sensor. */
export function freeTypes(entries, own) {
  const used = entries.map(typeOf);
  const free = VALUE_TYPES.filter((type) => type === "sensor" || type === own || !used.includes(type));
  return own && !free.includes(own) ? [own, ...free] : free;
}

const isEmpty = (value) => value == null || value === "" || (Array.isArray(value) && !value.length);

/** The data for the form of one value. */
export function valueForm(entry, config) {
  const own = typeof entry === "string" ? { type: entry } : { ...entry };
  if (own.type === "pollen") own.entities ??= config?.pollen_entities;
  if (own.type === "aqi") own.entity ??= config?.aqi_entity;
  return own;
}

/**
 * The value after a change in its form: { entry, set }. `set` holds the options
 * of the card that change too: the sensors for pollen and air quality.
 */
export function valueFromForm(entry, form, config) {
  const own = typeof entry === "string" ? { type: entry } : entry;
  if (form.type !== own.type) return { entry: form.type, set: {} };
  const next = { ...own, ...form };
  const set = {};
  for (const [type, key, option] of [["pollen", "entities", "pollen_entities"], ["aqi", "entity", "aqi_entity"]]) {
    if (own.type !== type || own[key] != null) continue;
    if (String(next[key] ?? "") !== String(config?.[option] ?? "")) set[option] = isEmpty(next[key]) ? undefined : next[key];
    delete next[key];
  }
  for (const key of Object.keys(next)) if (isEmpty(next[key])) delete next[key];
  return { entry: Object.keys(next).length === 1 ? next.type : next, set };
}
