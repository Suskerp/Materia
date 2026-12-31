/* The modes and the kinds of zones of the alarm card, for the card and its
   visual editor (no Lit, no DOM: node-testable). */

/** AlarmControlPanelEntityFeature, from HA core
 *  (homeassistant/components/alarm_control_panel/const.py). These bits give
 *  the modes that an alarm offers. An alarm that reports 3 offers home and
 *  away. An alarm that reports 63 offers all modes. */
export const MODES = [
  { key: "home", feature: 1, state: "armed_home", service: "alarm_arm_home", icon: "m3o:home", hero: "m3o:shield-person" },
  { key: "away", feature: 2, state: "armed_away", service: "alarm_arm_away", icon: "m3of:directions-walk", hero: "m3o:shield-lock" },
  { key: "night", feature: 4, state: "armed_night", service: "alarm_arm_night", icon: "m3o:bedtime", hero: "m3o:shield-moon" },
  { key: "vacation", feature: 32, state: "armed_vacation", service: "alarm_arm_vacation", icon: "m3o:beach-access", hero: "m3o:shield-lock" },
  { key: "custom", feature: 16, state: "armed_custom_bypass", service: "alarm_arm_custom_bypass", icon: "m3of:tune", hero: "m3o:shield-lock" },
];

/** Where the zone number is in an entity ID, such as sensor.panel_zone4state. */
export const ZONE_PATTERN = "zone(\\d+)state$";

export const TRIGGERED_ICON = "m3of:crisis-alert";

/** The modes that the alarm supports. An alarm that reports none offers home
 *  and away, unless `configured` says that the config has its own modes. */
export function offeredModes(features, configured = false) {
  const offered = MODES.filter((mode) => (features & mode.feature) !== 0);
  return offered.length || configured ? offered : MODES.filter((mode) => mode.key === "home" || mode.key === "away");
}

/* WHICH ZONES CAN BLOCK AN ARM, from Home Assistant's own
   BinarySensorDeviceClass enum (homeassistant/components/binary_sensor/const.py)
   — an enumerated platform constant, not a list anybody has to maintain here.

   The distinction is not cosmetic and not really about layout. A door contact
   that reads open is a PERSISTENT obstruction: someone has to close it or skip
   it. A PIR that reads open is you, walking to the keypad, and it will clear on
   its own. Panels know this — interior and follower zones are ignored during
   the exit delay, which is the whole reason an exit delay exists — so a motion
   zone that is "Not Ready" is not a reason to warn anyone about arming, and
   listing it under "Not ready" was wrong before it was ever noisy. */
const TRANSIENT_CLASSES = new Set([
  "motion", "occupancy", "presence", "vibration", "sound", "moving", "running", "light",
]);
const BLOCKING_CLASSES = new Set([
  "door", "window", "opening", "garage_door", "lock", "tamper",
]);

/* 24-HOUR ZONES. Smoke, heat, gas, water: these block arming, and unlike every
   other blocking zone they must be UNREACHABLE by any heuristic that could
   demote them. A faulty smoke detector that starts chattering is the exact
   input that would make flap detection call it a movement sensor and quietly
   stop it counting — which is the one misclassification on this card that
   could matter to somebody. Kept as its own set, checked before anything else,
   so the guarantee is structural rather than a comment asking future code to
   be careful. Same BinarySensorDeviceClass enum as above. */
const SAFETY_CLASSES = new Set(["smoke", "gas", "heat", "moisture", "carbon_monoxide", "co", "safety", "problem"]);

/* THIRD RUNG: THE INTEGRATION'S OWN ICON.
   Some panel integrations expose zones as `sensor` entities, which have no
   device_class to read, but do give them an `icon` that separates them cleanly:
   mdi:motion-sensor for motion detectors, mdi:fire for smoke and heat.

   Matched on mdi STEMS, not on the exact strings one panel happens to
   emit: mdi has a semantic naming scheme, so door / door-sliding /
   door-closed all mean door, and matching the stem means a firmware update
   that switches to an icon VARIANT cannot silently reclassify a zone. The
   lists are deliberately short — anything ambiguous is better left to fall
   through to the behavioural fallback than guessed at here. */
const SAFETY_ICON_STEMS = ["fire", "smoke", "heat", "gas", "water", "flood", "molecule-co"];
const TRANSIENT_ICON_STEMS = ["motion", "walk", "presence", "occupancy", "radar"];
const BLOCKING_ICON_STEMS = [
  "door", "window", "garage", "gate", "lock", "shield", "bell",
  "wardrobe", "cupboard", "curtain", "shutter", "blind",
];

/** The kind of a zone as its sensor describes it, or null when the sensor does
 *  not say it. Device class first, then the icon of the entity. The icon in the
 *  config of a zone does not count: that is only its look. */
export function sensorClass(attributes) {
  const kinds = [
    [SAFETY_CLASSES, SAFETY_ICON_STEMS, { transient: false, safety: true }],
    [TRANSIENT_CLASSES, TRANSIENT_ICON_STEMS, { transient: true, safety: false }],
    [BLOCKING_CLASSES, BLOCKING_ICON_STEMS, { transient: false, safety: false }],
  ];
  const byClass = kinds.find(([classes]) => classes.has(attributes?.device_class));
  if (byClass) return { ...byClass[2], by: "device_class" };
  const icon = String(attributes?.icon ?? "").toLowerCase();
  const byIcon = kinds.find(([, stems]) => stems.some((stem) => icon.includes(stem)));
  return byIcon ? { ...byIcon[2], by: "icon" } : null;
}

/** The entities that `zone_filter` finds: the start of an entity ID, or a
 *  pattern. The dot in an entity ID does not make it a pattern. */
export function zoneTest(filter) {
  const text = String(filter);
  const start = (id) => id.startsWith(text);
  if (/^\w+\.?\w*$/.test(text)) return start;
  try {
    const pattern = new RegExp(text, "i");
    return (id) => pattern.test(id);
  } catch {
    return start;
  }
}
