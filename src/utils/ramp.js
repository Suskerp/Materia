/**
 * The colour a value has on a `ramp`: a list of { below, color }, `below` in
 * percent of the range. The first step the value fits under counts; a step
 * without `below` takes everything. Past the last step its colour stays.
 *
 * @param frac the value's share of the range, 0..1
 * @returns the step, or null when there is no ramp
 */
export function rampStep(ramp, frac) {
  if (!Array.isArray(ramp) || !ramp.length || !Number.isFinite(frac)) return null;
  const limit = (step) => {
    const v = step?.below;
    if (v == null || v === "" || !Number.isFinite(Number(v))) return Infinity;
    return Number(v);
  };
  return ramp.find((step) => frac * 100 <= limit(step)) ?? ramp[ramp.length - 1];
}

/** Steps in the order they are read: lowest limit first, the open one last. */
export const sortRamp = (ramp) => {
  const at = (s) => (s?.below == null || s.below === "" ? Infinity : Number(s.below));
  return [...ramp].sort((a, b) => (at(a) === at(b) ? 0 : at(a) - at(b)));
};
