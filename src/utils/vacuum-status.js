/**
 * The robot-vacuum hero's reading of a vacuum, for other cards.
 *
 * materia-vacuum-hero is where a vacuum gets understood: it finds the dock's
 * entities, decides what counts as working, turns error codes into what to do,
 * and spots worn consumables. Other cards (a navigation row's state line, the
 * attention card) must say the same thing, so instead of a second copy of
 * that logic they ask a detached hero. It is never connected, so it never
 * renders; only its getters run, against the hass it is handed.
 */
const heroes = new Map();
const byConfig = new WeakMap();

/** Options of the vacuum card that other cards accept too. The texts and colors stay on that card. */
const SETTINGS = [
  "brand", "idle_states", "no_progress_states", "eta_min_progress",
  "status_entity", "progress_entity", "battery_entity", "room_entity", "cleaning_time_entity", "cleaning_area_entity",
  "error_entity", "dock_error_entity", "water_shortage_entity", "clean_water_entity", "dirty_water_entity",
  "mop_drying_entity", "last_clean_entity", "consumable_entities", "consumable_hours", "consumable_percent",
];

/** Builds the config of the hero from the config of another card. It keeps the entity and the vacuum options. */
export function vacuumConfig(config) {
  const own = { entity: config.entity, brand: "roborock" };
  for (const key of SETTINGS) if (config[key] != null && config[key] !== "") own[key] = config[key];
  return own;
}

/** `config`: the config of the card, or the item of the attention card. */
function heroFor(hass, config) {
  if (!config?.entity || !customElements.get("materia-vacuum-hero")) return null;
  let el = byConfig.get(config);
  if (!el) {
    const own = vacuumConfig(config);
    // Cards with the same options share one hero.
    const key = JSON.stringify(own);
    el = heroes.get(key);
    if (!el) {
      el = document.createElement("materia-vacuum-hero");
      el.setConfig(own);
      heroes.set(key, el);
    }
    byConfig.set(config, el);
  }
  el.hass = hass;
  return el;
}

/**
 * Everything a card needs to talk about a vacuum the way the hero does:
 * { working, title, secondary, battery, error } (error = the hero's top error
 * alert text, or null), or null when the vacuum or the hero is missing.
 */
export function vacuumReading(hass, config) {
  const st = hass?.states?.[config?.entity];
  const el = heroFor(hass, config);
  if (!st || !el) return null;
  try {
    const { title, secondary } = el._statusLines(st);
    const error = el._alerts.find((a) => a.severity === "error")?.text ?? null;
    return { working: el._working, title, secondary, battery: el._numOf(el._caps.battery), error };
  } catch (_) {
    return null;
  }
}

/** "Cleaning · Kitchen - 12 min left", "Docked · Last cleaned 3 h ago", or null.
 *  An error replaces the sub-line, as it takes over the hero. */
export function vacuumStatusLine(hass, config) {
  const r = vacuumReading(hass, config);
  if (!r) return null;
  return [r.title, r.error ?? r.secondary].filter(Boolean).join(" · ") || null;
}

/**
 * The hero's built-in alerts (vacuum and dock errors, water, worn parts),
 * worst first: [{ icon, text, severity: "error" | "warning", entity, reset }].
 * The hero's own appended alerts are not included: they live in that card's
 * config, not on the machine.
 */
export function vacuumAlerts(hass, config) {
  const el = heroFor(hass, config);
  if (!el || !hass?.states?.[config?.entity]) return [];
  try {
    return el._alerts.filter((a) => a.severity === "error" || a.severity === "warning");
  } catch (_) {
    return [];
  }
}
