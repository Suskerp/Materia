/** `state_colors` as a list. It can also be a map: `{ state: color }` or `{ state: { color, color_on } }`. */
export const stateColorList = (colors) =>
  Array.isArray(colors)
    ? colors
    : Object.entries(colors ?? {}).map(([state, value]) => (typeof value === "string" ? { state, color: value } : { state, ...value }));
