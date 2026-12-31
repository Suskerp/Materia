/** The state that counts as active for each kind of entity, when the config has no `active_state`. */
export const DOMAIN_ACTIVE = {
  light: "on",
  switch: "on",
  fan: "on",
  input_boolean: "on",
  vacuum: "cleaning",
  lock: ["locked", "locking"],
  cover: "open",
  climate: "heat",
  media_player: "playing",
};
