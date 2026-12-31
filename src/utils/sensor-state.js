/** The state object of a sensor that replaces a weather value. Null when the sensor has no value: the card then uses the weather entity. */
export function sensorWithValue(hass, id) {
  const stateObj = id ? hass?.states?.[id] : null;
  return stateObj && !["unavailable", "unknown", ""].includes(stateObj.state) ? stateObj : null;
}
