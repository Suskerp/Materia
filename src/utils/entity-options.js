/** The choices of a select, input_select or water_heater, and how to pick one.
 *  Shared by materia-menu and the button rows of materia-climate-panel. */
const ICONS = {
  eco: "mdi:leaf",
  performance: "mdi:speedometer",
  electric: "mdi:lightning-bolt",
  gas: "mdi:fire",
  heat_pump: "mdi:heat-pump-outline",
  high_demand: "mdi:water-plus",
  off: "mdi:power",
};

const capitalize = (s) => s.charAt(0).toUpperCase() + s.slice(1);

const isSelect = (domain) => domain === "input_select" || domain === "select";

/** Configured options win over what the entity offers. */
export function entityOptions(entityId, stateObj, configured) {
  if (configured?.length) return configured;
  const domain = entityId?.split(".")[0];
  if (isSelect(domain)) return (stateObj?.attributes?.options ?? []).map((value) => ({ label: capitalize(value), value }));
  if (domain === "water_heater")
    return (stateObj?.attributes?.operation_list ?? []).map((value) => ({ label: capitalize(value), value, icon: ICONS[value] }));
  return [];
}

/** More than this no longer reads as one row of buttons on a phone. */
export const MAX_BUTTONS = 3;

/** The service call that picks `value`, or null for an entity without choices. */
export function selectCall(entityId, value) {
  const domain = entityId?.split(".")[0];
  if (isSelect(domain)) return [domain, "select_option", { entity_id: entityId, option: value }];
  if (domain === "water_heater") return [domain, "set_operation_mode", { entity_id: entityId, operation_mode: value }];
  return null;
}
