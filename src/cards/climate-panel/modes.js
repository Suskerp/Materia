import { t, resolveLanguage } from "../../utils/i18n.js";

/** Names and icons of the modes on the climate panel (no Lit, no DOM: node-testable). */

const CLIMATE_ICONS = {
  off: "m3o:power-settings-new",
  heat: "m3o:mode-heat",
  cool: "mdi:snowflake",
  heat_cool: "mdi:sun-snowflake-variant",
  auto: "mdi:thermostat-auto",
};

const HUMIDIFIER_ICONS = {
  auto: "mdi:autorenew",
  laundry: "mdi:tumble-dryer",
  sleep: "mdi:weather-night",
  night: "mdi:weather-night",
  normal: "mdi:water-percent",
  boost: "mdi:weather-windy",
  continuous: "mdi:infinity",
  eco: "mdi:leaf",
  away: "mdi:home-export-outline",
  home: "mdi:home",
  comfort: "mdi:sofa-outline",
  baby: "mdi:baby-face-outline",
};

const SIZES = ["xs", "s", "m", "l"];

/** The size of the mode buttons: size M, and size S below a small dial. More than
 *  three names stand below their icons, and need the height of size M. */
export const modeSize = ({ mode_size, dial_size }, count) => (SIZES.includes(mode_size) ? mode_size : dial_size === "small" && count <= 3 ? "s" : "m");

/** More options than this, with Off, become a menu. */
const MOST_BUTTONS = 4;

/** True when the modes are in a menu. */
export const modesInMenu = ({ mode_layout }, count) => mode_layout === "menu" || (mode_layout !== "buttons" && count > MOST_BUTTONS);

/** The bit of ClimateEntityFeature for the action climate.turn_on. */
const TURN_ON = 128;

/** The mode for "on again": the last one that the card saw. Null: the device chooses, with turn_on. */
export function lastMode(stateObj, seen, modes) {
  if (modes.includes(seen)) return seen;
  return stateObj?.attributes?.supported_features & TURN_ON ? null : modes[0] ?? null;
}

const normalized = (mode) => String(mode).toLowerCase().replace(/[^a-z0-9]+/g, "_");

/** The modes of a thermostat that have a button. */
export const CLIMATE_MODES = Object.keys(CLIMATE_ICONS);

export const climateModeIcon = (mode) => CLIMATE_ICONS[mode];

/** The name of a thermostat mode, in the language of Home Assistant. */
export const climateModeLabel = (hass, stateObj, mode) => hass?.formatEntityState?.(stateObj, mode) ?? humidifierModeLabel(hass, mode);

/** A mode that Materia does not know keeps the name that the device gives. */
export function humidifierModeLabel(hass, mode) {
  const key = `humidifier_mode_${normalized(mode)}`;
  const translated = t(key, hass);
  if (translated !== key) return translated;
  const words = String(mode).replace(/[_-]+/g, " ").trim();
  return words.charAt(0).toUpperCase() + words.slice(1);
}

/** One icon per mode, never the same one twice. A mode without an icon of its
 *  own, or with an icon that is taken, gets a letter of its name. */
export function humidifierModeIcons(modes) {
  const used = new Set();
  return modes.map((mode) => {
    const key = normalized(mode);
    const letters = [...key.replace(/[^a-z]/g, "")].map((letter) => `mdi:alpha-${letter}-circle-outline`);
    const icon = [HUMIDIFIER_ICONS[key], ...letters].find((name) => name && !used.has(name)) ?? "mdi:water-percent";
    used.add(icon);
    return icon;
  });
}

/** What the device does now, and only when it says so itself. Null: not known. */
export function reportedAction(stateObj) {
  const { hvac_action, action } = stateObj?.attributes ?? {};
  const reported = hvac_action ?? action;
  if (!reported || ["unavailable", "unknown"].includes(stateObj.state)) return null;
  if (stateObj.state === "off") return "off";
  return reported === "off" ? "idle" : String(reported);
}

/** The word for that, for example "Heating". Empty for a word that Materia does not know. */
export function actionWord(hass, action) {
  const key = `cp_action_${action}`;
  const word = action ? t(key, hass) : "";
  return word === key ? "" : word;
}

/** What a row with only switches says by itself: the names of the switches that
 *  are on. Empty when the row holds another card for settings too. */
export function switchesInfo(hass, cards) {
  if (!cards?.length || cards.some((card) => card?.type !== "custom:materia-switch" || !card.entity)) return "";
  const known = cards
    .map(({ entity, name }) => ({ name, state: hass?.states?.[entity] }))
    .filter(({ state }) => state && !["unavailable", "unknown"].includes(state.state));
  if (!known.length) return t("unavailable", hass);
  const on = known.filter(({ state }) => state.state === "on");
  if (!on.length) return t("cp_all_off", hass);
  if (on.length === cards.length) return t("cp_all_on", hass);
  const names = on.map(({ name, state }) => name ?? state.attributes?.friendly_name ?? state.entity_id);
  return t("cp_on", hass, { names: new Intl.ListFormat(resolveLanguage(hass), { type: "conjunction" }).format(names) });
}
