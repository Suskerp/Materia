/** The state that counts as active for each kind of entity, when the config has no `active_state`. Other kinds: "on". */
export const DOMAIN_ACTIVE = {
  cover: "open",
  lock: ["locked", "locking"],
  vacuum: "cleaning",
  climate: "heat",
  media_player: "playing",
  alarm_control_panel: "armed_away",
};
