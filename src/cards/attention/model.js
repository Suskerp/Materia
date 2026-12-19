import { conditionsMet } from "../../utils/conditions.js";

/** Most urgent first. */
export const LEVELS = ["urgent", "warning", "info"];

/** The hero's alert severities, in the attention card's levels. */
export const levelOfSeverity = (sev) => (sev === "error" ? "urgent" : sev === "warning" ? "warning" : "info");

const rank = (level) => {
  const i = LEVELS.indexOf(level);
  return i < 0 ? LEVELS.indexOf("warning") : i;
};

/**
 * What needs attention right now, most urgent first (config order within a
 * level). `items` mixes two kinds:
 *  - a rule: shown while all its `conditions` (HA's card-condition schema)
 *    hold. It clears itself when they stop holding, so nothing is ticked off.
 *  - { type: "vacuum", entity, brand }: the robot-vacuum hero's own alerts
 *    for that machine, read through `vacuumAlerts(entity, brand)`.
 *  - { type: "battery", all, entities, exclude, below }: one entry per low
 *    battery (see `lowBatteries`).
 * Each entry is { key, level, name, secondary, icon, entity, action,
 * action_label, tap_action, reset } with `index` pointing at its rule.
 *
 * `for_minutes` on a rule: it only shows once its entity has been in its
 * current state that long (the entity's own last_changed, so no helper:
 * "the fridge door has been open for 3 minutes").
 */
export function activeItems(items, hass, vacuumAlerts = () => [], now = Date.now()) {
  const out = [];
  (Array.isArray(items) ? items : []).forEach((item, index) => {
    if (!item || typeof item !== "object") return;
    if (item.type === "vacuum") {
      // `errors_only`: just the red alerts; worn parts and tanks stay on the vacuum's own page.
      vacuumAlerts(item.entity, item.brand)
        .filter((a) => !item.errors_only || a.severity === "error")
        .forEach((a, j) => {
        out.push({
          key: `v${index}-${j}`,
          index,
          level: levelOfSeverity(a.severity),
          name: a.text,
          // Which machine, and how pressing ("Qrevo Pro · due now").
          secondary: [hass?.states?.[item.entity]?.attributes?.friendly_name, a.detail].filter(Boolean).join(" · "),
          icon: a.icon,
          entity: a.entity,
          tap_action: { action: "more-info", entity: item.entity },
          reset: a.reset,
          later: item.later,
          later_hours: item.later_hours,
        });
      });
      return;
    }
    if (item.type === "battery") {
      out.push(...lowBatteries(item, hass, now).map((b) => ({
        key: `b${index}-${b.entity}`,
        index,
        level: LEVELS.includes(item.level) ? item.level : "warning",
        name: b.name,
        battery: b.value,
        icon: item.icon || "mdi:battery-low",
        entity: b.entity,
        later: item.later,
        later_hours: item.later_hours,
        later_key: `battery:${b.entity}`,
      })));
      return;
    }
    if (!conditionsMet(item.conditions, hass)) return;
    if (heldFor(item, hass, now) === false) return;
    out.push({ ...item, key: `r${index}`, index, level: LEVELS.includes(item.level) ? item.level : "warning" });
  });
  return out
    .map((x, order) => ({ x, order }))
    .sort((a, b) => rank(a.x.level) - rank(b.x.level) || a.order - b.order)
    .map(({ x }) => x);
}

/** null without `for_minutes`; else whether its entity has held its state that long. */
export function heldFor(item, hass, now = Date.now()) {
  const min = Number(item?.for_minutes);
  if (!(min > 0) || !item.entity) return null;
  const since = Date.parse(hass?.states?.[item.entity]?.last_changed ?? "");
  return Number.isFinite(since) && now - since >= min * 60000;
}

/**
 * The rules of the attention card named `id` anywhere in a dashboard config
 * (views, sections, nested stacks and swipe cards), or null.
 */
export function findRules(config, id) {
  const seen = new Set();
  const walk = (node) => {
    if (!node || typeof node !== "object" || seen.has(node)) return null;
    seen.add(node);
    if (node.type === "custom:materia-attention" && node.id === id && Array.isArray(node.items)) return node.items;
    for (const v of Array.isArray(node) ? node : Object.values(node)) {
      const found = walk(v);
      if (found) return found;
    }
    return null;
  };
  return id ? walk(config) : null;
}

const isBattery = (id, st) =>
  (id.startsWith("sensor.") || id.startsWith("binary_sensor.")) && st?.attributes?.device_class === "battery";

/** Every battery entity Home Assistant shows: sensors (a %) and binary sensors (on = low). */
export function batteryEntities(hass) {
  return Object.keys(hass?.states ?? {})
    .filter((id) => isBattery(id, hass.states[id]) && !hass.entities?.[id]?.hidden)
    .sort();
}

/** The device's name, else the entity's without its trailing "battery". */
function batteryName(hass, id) {
  const device = hass.devices?.[hass.entities?.[id]?.device_id];
  return device?.name_by_user || device?.name
    || String(hass.states[id]?.attributes?.friendly_name ?? id).replace(/\s*(battery|batterij)(\s+level)?$/i, "");
}

/**
 * The low batteries of a `type: battery` item, emptiest first:
 * [{ entity, name, value }] with `value` the % (null for a binary sensor).
 * `all` (the default) watches every battery but `exclude`; switched off, only
 * `entities`. A sensor is low under `below` % (20), a binary sensor when on.
 * One entry per device: a device with both kinds is judged by its % alone.
 * `for_minutes` works as on a rule, per battery.
 */
export function lowBatteries(item, hass, now = Date.now()) {
  const watched = item.all === false
    ? (item.entities ?? []).filter((id) => hass?.states?.[id])
    : batteryEntities(hass).filter((id) => !(item.exclude ?? []).includes(id));
  const below = Number.isFinite(Number(item.below)) && item.below !== "" && item.below != null ? Number(item.below) : 20;
  const deviceOf = (id) => hass.entities?.[id]?.device_id ?? id;
  const percent = (id) => (id.startsWith("sensor.") && hass.states[id].state !== "" ? Number(hass.states[id].state) : NaN);
  // A device that reports a % is judged by it alone, not by its low flag too.
  const hasPercent = new Set(watched.filter((id) => Number.isFinite(percent(id))).map(deviceOf));
  const byDevice = new Map();
  for (const id of watched) {
    const binary = id.startsWith("binary_sensor.");
    const value = binary ? null : percent(id);
    if (binary ? hass.states[id].state !== "on" || hasPercent.has(deviceOf(id)) : !(value < below)) continue;
    if (heldFor({ for_minutes: item.for_minutes, entity: id }, hass, now) === false) continue;
    if (!byDevice.has(deviceOf(id))) byDevice.set(deviceOf(id), { entity: id, name: batteryName(hass, id), value });
  }
  return [...byDevice.values()].sort((a, b) => (a.value ?? -1) - (b.value ?? -1));
}
