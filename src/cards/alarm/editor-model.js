import { MODES, offeredModes, sensorClass } from "./model.js";

/* The values of the alarm editor (no Lit, no DOM: node-testable). */

/** The short name of a mode: `armed_home` is `home`. */
const modeKey = (mode) => String(mode).replace(/^armed_/, "").replace("custom_bypass", "custom");

const keysOf = (config) => (Array.isArray(config?.modes) ? config.modes : []).map(modeKey).filter((key) => MODES.some((mode) => mode.key === key));

export const hasOwnModes = (config) => keysOf(config).length > 0;

/** One mode for the list, with its name and icon from the config. */
export function modeItem(config, mode) {
  const name = config?.[`label_${mode}`];
  const icon = config?.[`icon_${mode}`];
  return { mode, ...(name != null && { name }), ...(icon != null && { icon }) };
}

/** The modes with a button on the card, in the order of the card. */
export function modeItems(config, stateObj) {
  const keys = hasOwnModes(config) ? keysOf(config) : offeredModes(Number(stateObj?.attributes?.supported_features ?? 0)).map((mode) => mode.key);
  return keys.map((mode) => modeItem(config, mode));
}

/** The modes without a button yet. */
export const freeModes = (config, stateObj) => {
  const used = modeItems(config, stateObj).map((item) => item.mode);
  return MODES.map((mode) => mode.key).filter((key) => !used.includes(key));
};

/** The config after a change of the list. Another order or another mode writes `modes`. */
export function withModeItems(config, items, stateObj) {
  const next = { ...config };
  const keys = items.map((item) => item.mode);
  const before = modeItems(config, stateObj).map((item) => item.mode);
  if (keys.join() !== before.join()) next.modes = keys;
  for (const { mode, name, icon } of items) {
    for (const [option, value] of [[`label_${mode}`, name], [`icon_${mode}`, icon]]) {
      if (value) next[option] = value;
      else delete next[option];
    }
  }
  return next;
}

/** The choice for `safety` or `transient` of a zone: "auto" without the option. */
export const zoneChoice = (value) => (value === true ? "yes" : value === false ? "no" : "auto");

/** The zone after a choice. "auto" removes the option, so the sensor decides again. */
export function withZoneChoice(zone, option, choice) {
  const { [option]: _old, ...rest } = zone;
  return choice === "auto" ? rest : { ...rest, [option]: choice === "yes" };
}

/** The key of the text below the choice for a 24-hour zone. */
export function safetyNote(zone, stateObj) {
  if (typeof zone.safety === "boolean") return zone.safety ? "ed_al_day_yes" : "ed_al_blocks";
  if (typeof zone.transient === "boolean") return "ed_al_day_motion";
  const kind = sensorClass(stateObj?.attributes);
  return kind ? (kind.safety ? "ed_al_now_yes" : "ed_al_now_no") : "ed_al_day_unknown";
}

/** The key of the text below the choice for a movement detector. */
export function movementNote(zone, stateObj, flapDetect = true) {
  if (typeof zone.transient === "boolean") return zone.transient ? "ed_al_never_blocks" : "ed_al_blocks";
  const kind = sensorClass(stateObj?.attributes);
  if (kind) return kind.transient ? "ed_al_now_yes" : "ed_al_now_no";
  return flapDetect ? "ed_al_motion_unknown" : "ed_al_blocks";
}
