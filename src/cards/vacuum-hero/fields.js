import { NO_PROGRESS, profileFor } from "./profiles.js";

/** The editor fields for a vacuum. Each card shows the fields that its text can use. */

export const BRAND_FIELD = {
  name: "brand",
  label: "e_brand_profil",
  selector: { select: { mode: "dropdown", options: [
    { value: "roborock", label: "Roborock" },
    { value: "ecovacs", label: "Ecovacs" },
    { value: "generic", label: "e_generi_other" },
  ] } },
};

/** For the other cards: use the options of the vacuum card of the same vacuum. */
export const USE_CARD_FIELD = { name: "use_vacuum_card", label: "e_vh_use_card", helper: "e_vh_use_card_help", selector: { boolean: {} } };

const ENTITIES = [
  { name: "status_entity", label: "e_status_work_mode", selector: { entity: {} } },
  { name: "progress_entity", label: "e_cleani_progre", selector: { entity: {} } },
  { name: "battery_entity", label: "e_battery", selector: { entity: {} } },
  { name: "room_entity", label: "e_curren_room", selector: { entity: {} } },
  { name: "cleaning_time_entity", label: "e_elapse_cleani_time", selector: { entity: {} } },
  { name: "error_entity", label: "vh_vacuum_error", selector: { entity: {} } },
  { name: "dock_error_entity", label: "vh_dock_error", selector: { entity: {} } },
  { name: "mop_drying_entity", label: "e_mop_drying", selector: { entity: {} } },
  { name: "last_clean_entity", label: "e_last_clean_finish", selector: { entity: {} } },
  { name: "cleaning_area_entity", label: "e_vh_cleaning_area", selector: { entity: {} } },
  { name: "water_shortage_entity", label: "e_vh_water_shortage", selector: { entity: {} } },
  { name: "clean_water_entity", label: "e_vh_clean_water", selector: { entity: {} } },
  { name: "dirty_water_entity", label: "e_vh_dirty_water", selector: { entity: {} } },
  { name: "consumable_entities", label: "e_vh_consumables", selector: { entity: { domain: "sensor", multiple: true } } },
];

const LIMITS = [
  { name: "consumable_hours", label: "ed_vh_warn_hours", placeholder: "1", selector: { number: { min: 0, max: 200, mode: "box", unit_of_measurement: "h" } } },
  { name: "consumable_percent", label: "ed_vh_warn_percent", placeholder: "5", selector: { number: { min: 0, max: 100, mode: "box", unit_of_measurement: "%" } } },
];

const states = (options) => ({ select: { multiple: true, custom_value: true, options } });
const IDLE_STATES = { name: "idle_states", label: "e_vh_idle_states", helper: "e_vh_idle_states_help", selector: states(profileFor("ecovacs").idle_states) };
const NO_PROGRESS_STATES = { name: "no_progress_states", label: "e_vh_no_progress", helper: "e_vh_no_progress_help", selector: states(NO_PROGRESS) };
const ETA = { name: "eta_min_progress", label: "e_vh_eta_min", selector: { number: { min: 0, max: 100, mode: "box", unit_of_measurement: "%" } } };

/** Entities that the status line does not read. Only the vacuum card or the alerts for tanks and worn parts read them. */
const NOT_IN_STATUS = ["cleaning_area_entity", "clean_water_entity", "dirty_water_entity", "consumable_entities"];
const IN_ALERTS = ["error_entity", "dock_error_entity", "water_shortage_entity", "clean_water_entity", "dirty_water_entity", "consumable_entities"];

const statusEntities = ENTITIES.filter((field) => !NOT_IN_STATUS.includes(field.name));

/** Section "Entity overrides". `status`: only what the status line of another card reads. */
export const vacuumEntitySection = ({ status = false } = {}) => ({
  title: "e_entity_overri",
  icon: "mdi:link-variant",
  ...(status ? { expanded: false } : {}),
  fields: status ? statusEntities : ENTITIES,
});

/** Section "States of the vacuum". */
export const vacuumStateSection = ({ status = false } = {}) => ({
  title: "e_vh_states",
  icon: "mdi:state-machine",
  fields: status ? [IDLE_STATES, ETA] : [IDLE_STATES, NO_PROGRESS_STATES, ETA],
});

export const VACUUM_LIMIT_FIELDS = LIMITS;

/** The fields for the alerts of a vacuum. */
export const VACUUM_ALERT_FIELDS = [...ENTITIES.filter((field) => IN_ALERTS.includes(field.name)), ...LIMITS];

/** The values that the card uses when the config does not set these options. */
export const vacuumDefaults = (config) => ({
  brand: "roborock",
  idle_states: profileFor(config?.brand ?? "roborock").idle_states,
  no_progress_states: NO_PROGRESS,
  eta_min_progress: 5,
});

/** An empty list of states selects the states of the brand. */
export const vacuumValue = (name, value) =>
  (name === "idle_states" || name === "no_progress_states") && Array.isArray(value) && !value.length ? undefined : value;
