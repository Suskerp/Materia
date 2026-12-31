/** The highest value of the slider in the editor (no Lit, no DOM): a number or an entity. */

const KEYS = { number: ["max"], entity: ["max_entity", "max_entity_factor"] };
const other = (source) => (source === "number" ? "entity" : "number");

/** The source that the card uses. Without one in the config: null. A number has priority over an entity. */
export const highestSource = (config) => (config?.max != null ? "number" : config?.max_entity ? "entity" : null);

/**
 * The config with the chosen source. It removes the options of the other source.
 * `kept` holds the removed options, so the same source can restore them.
 */
export function withHighestSource(config, source, kept = {}) {
  const next = { ...config };
  const removed = {};
  for (const key of KEYS[other(source)]) {
    if (next[key] !== undefined) removed[key] = next[key];
    delete next[key];
  }
  for (const key of KEYS[source]) {
    if (next[key] === undefined && kept[key] !== undefined) next[key] = kept[key];
  }
  return { config: next, kept: { ...kept, ...removed } };
}
