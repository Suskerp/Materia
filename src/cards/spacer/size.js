/** Height when none is set, or the value is not a number. */
export const DEFAULT_HEIGHT = 24;

/** The configured height as whole, non-negative pixels. */
export function spacerHeight(value) {
  if (value == null || value === "") return DEFAULT_HEIGHT;
  const n = Number(value);
  return Number.isFinite(n) ? Math.max(0, Math.round(n)) : DEFAULT_HEIGHT;
}

/**
 * What the spacer itself must measure so the empty space totals `height`.
 * `surrounding` is the space the slot already adds around it (padding, gap).
 */
export function ownHeight(height, surrounding = 0) {
  return Math.max(0, height - surrounding);
}
