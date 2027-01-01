/** The calculations for the slider of the climate panel (no Lit, no DOM: node-testable). */

/** The value on the nearest step, between the ends. The second rounding removes
 *  float noise, such as 17.900000000000002. */
export const onStep = (value, { min, max, step }) =>
  Math.round(Math.min(max, Math.max(min, Math.round(value / step) * step)) * 100) / 100;

/** The place of a value on the track, in % from the left. */
export const placeOf = (value, { min, max }) =>
  max > min ? Math.min(100, Math.max(0, ((value - min) / (max - min)) * 100)) : 0;

const MOST_DOTS = 30;

/** The places of the dots. There is a dot per step, but at least one unit apart.
 *  With more than MOST_DOTS dots, the distance is larger. */
export function dotPlaces({ min, max, step }) {
  if (!(max > min)) return [];
  const multiple = (size) => size >= step && Math.abs(size / step - Math.round(size / step)) < 1e-6;
  const size = [1, 2, 5, 10, 20, 50, 100].find((one) => multiple(one) && (max - min) / one <= MOST_DOTS)
    ?? Math.max(step, (max - min) / MOST_DOTS);
  const places = [];
  for (let value = Math.ceil(min / size - 1e-6) * size; value <= max + 1e-6; value += size) places.push(placeOf(value, { min, max }));
  return places;
}

/** The parts of the track: [from, to, active]. An end without a handle is null. */
export const trackParts = (places) =>
  places.length === 2
    ? [[null, places[0], false], [places[0], places[1], true], [places[1], null, false]]
    : places.length ? [[null, places[0], true], [places[0], null, false]] : [[null, null, false]];
