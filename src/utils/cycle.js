/**
 * Cycle button: one button that steps through a list of options. Each tap
 * moves to the next option; the option's action only runs once the choice has
 * stayed put for a moment, so tapping past an option never sends it.
 *
 *   cycle: [{ label, icon, value, tap_action }, ...]
 *   cycle_attribute: current_tilt_position   # where the entity holds `value`; default the state
 *   cycle_delay: 1500                        # ms the choice must stay put
 */

export const CYCLE_DELAY = 1500;

/** The options of a cycle button; fewer than two is not a cycle. */
export function cycleOptions(config) {
  const list = Array.isArray(config?.cycle) ? config.cycle.filter((o) => o && typeof o === "object") : [];
  return list.length >= 2 ? list : [];
}

/** How long a choice must stay put before its action runs. */
export function cycleDelay(config) {
  const n = Number(config?.cycle_delay);
  return Number.isFinite(n) && n >= 0 ? n : CYCLE_DELAY;
}

/**
 * Which option the entity is on now: the one whose `value` equals the state
 * (or `attribute`), else the numerically nearest, else the first.
 */
export function cycleCurrentIndex(options, stateObj, attribute) {
  if (!options.length || !stateObj) return 0;
  const raw = attribute ? stateObj.attributes?.[attribute] : stateObj.state;
  if (raw == null) return 0;
  const exact = options.findIndex((o) => o.value != null && String(o.value) === String(raw));
  if (exact >= 0) return exact;
  const now = Number(raw);
  if (!Number.isFinite(now)) return 0;
  let best = 0;
  let bestGap = Infinity;
  options.forEach((o, i) => {
    const v = Number(o.value);
    if (o.value == null || o.value === "" || !Number.isFinite(v)) return;
    const gap = Math.abs(v - now);
    if (gap < bestGap) {
      bestGap = gap;
      best = i;
    }
  });
  return best;
}

/**
 * Whether the entity says which option it is on. A blind that reports no tilt
 * can't, and then the button keeps showing the last choice made on it.
 */
export function cycleReadable(stateObj, attribute) {
  if (!stateObj) return false;
  const raw = attribute ? stateObj.attributes?.[attribute] : stateObj.state;
  return raw != null && raw !== "unknown" && raw !== "unavailable";
}

/** The option a tap moves to: the one after the shown one, wrapping round. */
export function cycleNextIndex(options, shown) {
  return options.length ? (shown + 1) % options.length : 0;
}
