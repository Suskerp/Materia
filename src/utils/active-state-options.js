import { DOMAIN_ACTIVE_STATE } from "./active-state.js";

const ON_OFF = ["on", "off"];

/** All states of a type of entity, for a list to choose from. */
const DOMAIN_STATES = {
  ...Object.fromEntries(["automation", "binary_sensor", "fan", "group", "humidifier", "input_boolean", "light", "remote", "script", "siren", "switch"].map((domain) => [domain, ON_OFF])),
  alarm_control_panel: ["disarmed", "armed_home", "armed_away", "armed_night", "armed_vacation", "arming", "pending", "triggered"],
  cover: ["open", "opening", "closing", "closed"],
  lock: ["locked", "locking", "unlocking", "unlocked", "jammed"],
  media_player: ["playing", "paused", "buffering", "idle", "on", "standby", "off"],
  person: ["home", "not_home"],
  timer: ["active", "paused", "idle"],
  vacuum: ["cleaning", "returning", "paused", "idle", "docked", "error"],
  valve: ["open", "opening", "closing", "closed"],
};

const listOf = (states) => (Array.isArray(states) ? states : String(states ?? "").split(",").map((state) => state.trim()).filter(Boolean));
const same = (a, b) => String(a).toLowerCase() === String(b).toLowerCase();

/**
 * The states that the user can choose from: those of the entity, and those in
 * the config. Null when Home Assistant does not say which states there are.
 */
export function activeStateOptions(stateObj, configured) {
  const domain = String(stateObj?.entity_id || "").split(".")[0];
  const { options, hvac_modes } = stateObj?.attributes ?? {};
  const known = Array.isArray(options) ? options : Array.isArray(hvac_modes) ? hvac_modes : DOMAIN_STATES[domain];
  if (!known) return null;
  return [...known, ...listOf(configured).filter((state) => !known.some((option) => same(option, state)))];
}

/** The states that count as active now, written as in `options`. */
export function chosenStates(stateObj, configured, options) {
  const domain = String(stateObj?.entity_id || "").split(".")[0];
  const states = configured != null && configured !== "" ? listOf(configured) : listOf(DOMAIN_ACTIVE_STATE[domain] ?? "on");
  return options ? options.filter((option) => states.some((state) => same(option, state))) : states;
}
