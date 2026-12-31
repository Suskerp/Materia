/**
 * The colour a value has on a `ramp`: a list of { below, color }. The first step
 * with a `below` equal to or above the value counts. A step without `below`
 * matches every value. Past the last step its colour stays.
 *
 * @param value in the unit of `below`: a percentage of the scale, or the reading
 * @returns the step, or null when there is no ramp
 */
export function rampStep(ramp, value) {
  if (!Array.isArray(ramp) || !ramp.length || !Number.isFinite(value)) return null;
  const limit = (step) => {
    const v = step?.below;
    if (v == null || v === "" || !Number.isFinite(Number(v))) return Infinity;
    return Number(v);
  };
  return ramp.find((step) => value <= limit(step)) ?? ramp[ramp.length - 1];
}

/** Steps in the order they are read: lowest limit first, the open one last. */
export const sortRamp = (ramp) => {
  const at = (s) => (s?.below == null || s.below === "" ? Infinity : Number(s.below));
  return [...ramp].sort((a, b) => (at(a) === at(b) ? 0 : at(a) - at(b)));
};

/** The colors to save. The first color that the user adds becomes the complete list `start`. */
export const rampToSave = (steps, added, start) => (steps.length === 1 && steps[0] === added ? start : steps);
