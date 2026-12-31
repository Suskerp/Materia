import { currentDashboard, dashboardConfig, onDashboardSaved } from "./dashboard-config.js";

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
let byConfig = new WeakMap();

/** Options of the vacuum card that other cards accept too. The texts and colors stay on that card. */
const SETTINGS = [
  "brand", "idle_states", "no_progress_states", "eta_min_progress",
  "status_entity", "progress_entity", "battery_entity", "room_entity", "cleaning_time_entity", "cleaning_area_entity",
  "error_entity", "dock_error_entity", "water_shortage_entity", "clean_water_entity", "dirty_water_entity",
  "mop_drying_entity", "last_clean_entity", "consumable_entities", "consumable_hours", "consumable_percent",
];

const optionsOf = (config) => Object.fromEntries(SETTINGS.filter((key) => config?.[key] != null && config[key] !== "").map((key) => [key, config[key]]));

/** The options of each vacuum card in a dashboard config, by entity. The first card of a vacuum counts. */
export function vacuumCards(dashboard) {
  const found = {};
  const walk = (node) => {
    if (!node || typeof node !== "object") return;
    if (node.type === "custom:materia-vacuum-hero" && node.entity) found[node.entity] ??= optionsOf(node);
    for (const value of Object.values(node)) walk(value);
  };
  walk(dashboard);
  return found;
}

/** Builds the config of the hero from the config of another card. `shared`: the
 *  options of the vacuum card, or null when there is none. */
export function vacuumConfig(config, shared = null) {
  const options = shared && config.use_vacuum_card !== false ? shared : optionsOf(config);
  return { entity: config.entity, brand: "roborock", ...options };
}

/** True when the card has vacuum options of its own. The brand does not count:
 *  the editor of the attention card wrote it to each item. */
const hasOwnOptions = (config) => Object.keys(optionsOf(config)).some((key) => key !== "brand");

const usesVacuumCard = (config) => config.use_vacuum_card ?? !hasOwnOptions(config);

/* The browser keeps the last known options. So a card shows the correct state
   immediately after a reload. */
const STORE = "materia_vacuum_cards";
const known = new Map(); // dashboard -> options by entity
const loading = new Set();
const waiting = new Set(); // the elements that use the options

function stored() {
  try {
    return JSON.parse(localStorage.getItem(STORE)) ?? {};
  } catch (_) {
    return {};
  }
}

function load(hass, dashboard) {
  if (loading.has(dashboard) || !hass?.connection) return;
  loading.add(dashboard);
  dashboardConfig(hass, dashboard).then((config) => {
    // Without an answer the last known options stay.
    if (!config) return;
    const before = JSON.stringify(known.get(dashboard) ?? {});
    const options = vacuumCards(config);
    const first = !known.has(dashboard);
    known.set(dashboard, options);
    if (!first && JSON.stringify(options) === before) return;
    try {
      localStorage.setItem(STORE, JSON.stringify({ ...stored(), [dashboard ?? ""]: options }));
    } catch (_) {
      // Without storage, the options load again after a reload.
    }
    byConfig = new WeakMap();
    for (const element of waiting) {
      if (element.isConnected) element.requestUpdate();
      else waiting.delete(element);
    }
  });
}

// A card that is on the screen asks for the options again in its next update.
onDashboardSaved(() => {
  loading.clear();
  for (const element of waiting) {
    if (element.isConnected) element.requestUpdate();
    else waiting.delete(element);
  }
});

/**
 * The options of the vacuum card for this vacuum on the same dashboard. Null
 * when there is no such card, undefined while this is not known. `element`
 * updates when the options change.
 */
export function vacuumCardOptions(hass, entity, element) {
  const dashboard = currentDashboard();
  if (element) waiting.add(element);
  load(hass, dashboard);
  if (!known.has(dashboard)) {
    const last = stored()[dashboard ?? ""];
    if (!last) return undefined;
    known.set(dashboard, last);
  }
  return known.get(dashboard)[entity] ?? null;
}

/** For an editor: true when the card uses the options of a vacuum card. */
export const followsVacuumCard = (config, hass, element) =>
  config.use_vacuum_card ?? (usesVacuumCard(config) && vacuumCardOptions(hass, config.entity, element) !== null);

/** `config`: the config of the card, or the item of the attention card. */
function heroFor(hass, config, element) {
  if (!config?.entity || !customElements.get("materia-vacuum-hero")) return null;
  const shared = usesVacuumCard(config) ? vacuumCardOptions(hass, config.entity, element) : null;
  let el = byConfig.get(config);
  if (!el) {
    const own = vacuumConfig(config, shared);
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
export function vacuumReading(hass, config, element) {
  const st = hass?.states?.[config?.entity];
  const el = heroFor(hass, config, element);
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
export function vacuumStatusLine(hass, config, element) {
  const r = vacuumReading(hass, config, element);
  if (!r) return null;
  return [r.title, r.error ?? r.secondary].filter(Boolean).join(" · ") || null;
}

/**
 * The hero's built-in alerts (vacuum and dock errors, water, worn parts),
 * worst first: [{ icon, text, severity: "error" | "warning", entity, reset }].
 * The hero's own appended alerts are not included: they live in that card's
 * config, not on the machine.
 */
export function vacuumAlerts(hass, config, element) {
  const el = heroFor(hass, config, element);
  if (!el || !hass?.states?.[config?.entity]) return [];
  try {
    return el._alerts.filter((a) => a.severity === "error" || a.severity === "warning");
  } catch (_) {
    return [];
  }
}
