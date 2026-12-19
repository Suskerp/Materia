/**
 * One reading from one or several sensors.
 *
 * A house with a single thermostat has no "the" room temperature: the living
 * room and the bathroom each have a sensor, and neither speaks for the home.
 * A card that takes a current-temperature (or humidity) sensor therefore takes
 * a list as well, and shows their average.
 *
 * The plain mean, not the median: with two sensors they are the same number,
 * and with more the mean is what people expect "the temperature at home" to
 * be. A sensor that is unavailable or not a number is left out instead of
 * dragging the result to zero.
 */

/** A config value that may be one entity id or a list of them, as a list. */
export const sensorIds = (value) => (Array.isArray(value) ? value : value ? [value] : []).filter(Boolean);

/** The average of the sensors' states, to one decimal; null when none has a number. */
export function sensorAverage(hass, value) {
  const readings = sensorIds(value)
    .map((id) => hass?.states?.[id]?.state)
    .filter((s) => s != null && s !== "" && Number.isFinite(Number(s)))
    .map(Number);
  if (!readings.length) return null;
  return Math.round((readings.reduce((a, b) => a + b, 0) / readings.length) * 10) / 10;
}
