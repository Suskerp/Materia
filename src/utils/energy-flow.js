/** Below this a source or the car does nothing: meters never read exactly 0. */
const IDLE = 10;
/** The text leaves out a source that gives less than this share of the total. */
const SHARE = 0.1;

/** The power of a sensor in W, or null without a reading. */
function watts(hass, id) {
  const st = hass?.states?.[id];
  const n = st && st.state.trim() !== "" ? Number(st.state) : NaN;
  if (!Number.isFinite(n)) return null;
  return n * ({ kW: 1000, MW: 1e6 }[st.attributes?.unit_of_measurement] ?? 1);
}

/**
 * What powers the home, for the energy variant of materia-card.
 *
 * The grid is positive when the home takes power from it. A home with two
 * sensors names the second one in `grid_export_entity`. The battery is positive
 * while it gives power. Only the grid is needed.
 *
 * @returns {{ grid: number, sources: string[], car: boolean } | null}
 *   `sources` holds "solar", "battery" and "grid", in that order. Null without
 *   a reading of the grid.
 */
export function energyFlow(hass, config) {
  let grid = watts(hass, config.grid_entity);
  if (grid === null) return null;
  if (config.grid_export_entity) {
    const out = watts(hass, config.grid_export_entity);
    if (out === null) return null;
    grid -= out;
  }
  const given = {
    solar: watts(hass, config.solar_entity) ?? 0,
    battery: watts(hass, config.battery_entity) ?? 0,
    grid,
  };
  const total = Object.values(given).reduce((sum, w) => sum + Math.max(0, w), 0);
  return {
    grid: Math.round(grid),
    sources: Object.keys(given).filter((k) => given[k] >= IDLE && given[k] >= total * SHARE),
    car: (watts(hass, config.car_entity) ?? 0) >= IDLE,
  };
}
