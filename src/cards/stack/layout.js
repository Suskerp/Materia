/** The arrangement of the cards (no Lit, no DOM). */

/** The number of cards beside each other in a column. */
export const columnsOf = (config) => Math.max(1, Math.round(Number(config?.columns)) || 1);

/** `row`, or `grid` for a column with more than one card beside each other, or `column`. */
export const arrangementOf = (config) => (config?.direction === "row" ? "row" : columnsOf(config) > 1 ? "grid" : "column");

/** The config with another arrangement, without the options that only the old one reads.
 *  `kept`: the values of these options from an earlier choice. */
export function withArrangement({ columns, grow, ...config }, arrangement, kept = {}) {
  const next = { ...config, direction: arrangement === "row" ? "row" : "column" };
  if (arrangement === "grid") next.columns = kept.columns ?? 2;
  if (arrangement === "column" && (grow ?? kept.grow) !== undefined) next.grow = grow ?? kept.grow;
  return next;
}

/** The place of the card that fills the height, after a change of the list. */
export function followGrow(grow, old, cards) {
  const at = cards.indexOf(old[grow]);
  if (at >= 0) return at;
  return cards.length === old.length ? grow : undefined;
}
