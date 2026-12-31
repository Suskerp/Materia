import { conditionsMet } from "../../utils/conditions.js";
import { writeWhen } from "./when.js";

/** Most urgent first. */
export const LEVELS = ["urgent", "warning", "info"];

/** The hero's alert severities, in the attention card's levels. */
export const levelOfSeverity = (sev) => (sev === "error" ? "urgent" : sev === "warning" ? "warning" : "info");

const rank = (level) => {
  const i = LEVELS.indexOf(level);
  return i < 0 ? LEVELS.indexOf("warning") : i;
};

/** The conditions of a rule. Without its own, a rule shows while its entity is on, as the editor says. */
export const ruleConditions = (item) => (item.conditions?.length ? item.conditions : writeWhen(item.entity, "on"));

/**
 * What needs attention right now, most urgent first (config order within a
 * level). `items` mixes two kinds:
 *  - a rule: shown while all its `conditions` (HA's card-condition schema)
 *    hold. It clears itself when they stop holding, so nothing is ticked off.
 *  - { type: "vacuum", entity, brand, … }: the robot-vacuum hero's own alerts
 *    for that machine, read through `vacuumAlerts(item)`.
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
      vacuumAlerts(item)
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
        // The device's own "critical" flag outranks the item's level.
        level: b.critical ? "urgent" : LEVELS.includes(item.level) ? item.level : "warning",
        name: b.name,
        secondary: b.secondary,
        battery: b.value,
        critical: b.critical,
        icon: b.critical ? "mdi:battery-alert-variant-outline" : item.icon || "mdi:battery-low",
        entity: b.entity,
        later: item.later,
        later_hours: item.later_hours,
        later_key: `battery:${b.entity}`,
      })));
      return;
    }
    const conditions = ruleConditions(item);
    if (!conditionsMet(conditions, hass)) return;
    if (heldFor(item, hass, now) === false) return;
    out.push({ ...item, conditions, key: `r${index}`, index, level: LEVELS.includes(item.level) ? item.level : "warning" });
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

/** Phones, tablets and wall panels: the companion app, a browser registered
 *  with Browser Mod, Fully Kiosk, and a Kiosk Satellite tablet (an ESPHome
 *  device, so known by its manufacturer). */
const SCREEN_PLATFORMS = ["mobile_app", "browser_mod", "fully_kiosk"];
const isScreen = (hass, id) => {
  const entry = hass.entities?.[id];
  return SCREEN_PLATFORMS.includes(entry?.platform) || /kiosk/i.test(hass.devices?.[entry?.device_id]?.manufacturer ?? "");
};

/** Every battery entity Home Assistant shows: sensors (a %) and binary sensors
 *  (on = low). Phones, tablets and wall panels are left out: they run low
 *  every day or sit on a charger, and their owner already knows. Picked by
 *  hand (`all` off), they are still watched. */
export function batteryEntities(hass) {
  return Object.keys(hass?.states ?? {})
    .filter((id) => isBattery(id, hass.states[id]) && !hass.entities?.[id]?.hidden && !isScreen(hass, id))
    .sort();
}

/** The device's name, else the entity's without its trailing "battery". */
function batteryName(hass, id) {
  const device = hass.devices?.[hass.entities?.[id]?.device_id];
  return device?.name_by_user || device?.name
    || String(hass.states[id]?.attributes?.friendly_name ?? id).replace(/\s*(battery|batterij)\b.*$/i, "");
}

/**
 * The low batteries of a `type: battery` item, most pressing first:
 * [{ entity, name, value, critical }] with `value` the % (null when the
 * device only has a low flag).
 * `all` (the default) watches every battery but `exclude`; switched off, only
 * `entities`. One entry per device:
 *  - with a %: low under `below` % (20), and CRITICAL while its own low flag
 *    (a battery binary sensor, as a door lock's "battery critical") is on,
 *    whatever the % says;
 *  - with only a flag: low while it is on.
 * `for_minutes` works as on a rule, per battery.
 * `custom`: [{ entity, name, secondary }] replaces the name and the detail
 * line of one battery; "{value}" in the detail stands for its "12 %".
 */
export function lowBatteries(item, hass, now = Date.now()) {
  const watched = item.all === false
    ? (item.entities ?? []).filter((id) => hass?.states?.[id])
    : batteryEntities(hass).filter((id) => !(item.exclude ?? []).includes(id));
  const below = Number.isFinite(Number(item.below)) && item.below !== "" && item.below != null ? Number(item.below) : 20;
  const held = (id) => heldFor({ for_minutes: item.for_minutes, entity: id }, hass, now) !== false;
  const devices = new Map();
  for (const id of watched) {
    const key = hass.entities?.[id]?.device_id ?? id;
    const d = devices.get(key) ?? { percent: null, value: null, flag: null, ids: [] };
    d.ids.push(id);
    const st = hass.states[id];
    if (id.startsWith("binary_sensor.")) {
      if (st.state === "on" && held(id)) d.flag ??= id;
    } else if (d.percent == null && st.state !== "" && Number.isFinite(Number(st.state))) {
      d.percent = id;
      d.value = Number(st.state);
    }
    devices.set(key, d);
  }
  const out = [];
  for (const d of devices.values()) {
    const critical = d.percent != null && d.flag != null;
    const low = d.percent != null ? d.value < below && held(d.percent) : d.flag != null;
    if (!critical && !low) continue;
    const entity = d.percent ?? d.flag;
    // Your own words for this battery, set on any of its entities.
    const own = (Array.isArray(item.custom) ? item.custom : []).find((c) => d.ids.includes(c?.entity)) ?? {};
    out.push({ entity, name: own.name || batteryName(hass, entity), secondary: own.secondary || "", value: d.value, critical });
  }
  return out.sort((a, b) => b.critical - a.critical || (a.value ?? -1) - (b.value ?? -1));
}
