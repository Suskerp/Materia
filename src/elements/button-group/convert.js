/* Changes that the editor of a button group makes (no Lit, no DOM). */

const MEDIA = ["transport", "toolbar"];

export const isMediaGroup = (group) => MEDIA.includes(group);

/** The button as a split button (`split`), or as a normal button. `options`: the menu to start with. */
export function toKind(button, split, options = []) {
  const { type, options: own, ...rest } = button;
  return split ? { type: "split", ...rest, options: own?.length ? own : options } : rest;
}

/**
 * The config with another kind of group. A media group has a player and its
 * own kind of buttons, which the other groups cannot use.
 */
export function toGroup(config, group) {
  if (!isMediaGroup(config.group)) return { ...config, group };
  const { entity, buttons, size, align, ...rest } = config;
  return { ...rest, group };
}

/** The color that the active option has now: the name of a preset, or "custom". */
export const colorInUse = (config) =>
  config?.preset === "custom" || (config?.color_active && config?.color_on_active) ? "custom" : config?.preset || "secondary";

/** The config with another color. It removes own colors, because they have priority over a preset. */
export function withPreset(config, preset, own = {}) {
  const { color_active, color_on_active, ...rest } = config;
  return preset === "custom" ? { ...config, ...own, preset } : { ...rest, preset };
}
