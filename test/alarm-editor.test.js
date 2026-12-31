import test from "node:test";
import assert from "node:assert/strict";
import { offeredModes, sensorClass } from "../src/cards/alarm/model.js";
import { freeModes, hasOwnModes, modeItems, movementNote, safetyNote, withModeItems, withZoneChoice, zoneChoice } from "../src/cards/alarm/editor-model.js";
import { secondsChange, secondsData } from "../src/utils/seconds-field.js";

const sensor = (attributes) => ({ state: "off", attributes });
const smoke = sensor({ device_class: "smoke" });
const alarm = { state: "disarmed", attributes: { supported_features: 7 } };

test("Automatic removes the option of a zone, so the sensor decides again", () => {
  const zone = { entity: "binary_sensor.a", name: "A", safety: false };
  assert.equal(zoneChoice(zone.safety), "no");
  const auto = withZoneChoice(zone, "safety", "auto");
  assert.deepEqual(auto, { entity: "binary_sensor.a", name: "A" });
  assert.equal(zoneChoice(auto.safety), "auto");
  assert.deepEqual(withZoneChoice(auto, "safety", "yes").safety, true);
  assert.deepEqual(withZoneChoice(auto, "transient", "no").transient, false);
  assert.equal(zone.safety, false);
});

test("the text below a choice says what the card does with the zone", () => {
  assert.equal(safetyNote({}, smoke), "ed_al_now_yes");
  assert.equal(safetyNote({ safety: false }, smoke), "ed_al_blocks");
  assert.equal(safetyNote({ transient: false }, smoke), "ed_al_day_motion");
  assert.equal(safetyNote({}, sensor({ icon: "mdi:door" })), "ed_al_now_no");
  assert.equal(safetyNote({}, sensor({})), "ed_al_day_unknown");
  assert.equal(safetyNote({}, undefined), "ed_al_day_unknown");
  assert.equal(movementNote({}, sensor({ device_class: "motion" })), "ed_al_now_yes");
  assert.equal(movementNote({}, smoke), "ed_al_now_no");
  assert.equal(movementNote({}, sensor({})), "ed_al_motion_unknown");
  assert.equal(movementNote({}, sensor({}), false), "ed_al_blocks");
  assert.equal(movementNote({ transient: true }, smoke), "ed_al_never_blocks");
});

test("the device class of a sensor counts before its icon", () => {
  for (const device_class of ["smoke", "gas", "heat", "moisture", "co"]) assert.equal(sensorClass({ device_class, icon: "mdi:door" }).safety, true, device_class);
  assert.deepEqual(sensorClass({ device_class: "motion", icon: "mdi:fire" }), { transient: true, safety: false, by: "device_class" });
  assert.deepEqual(sensorClass({ icon: "mdi:fire" }), { transient: false, safety: true, by: "icon" });
  assert.deepEqual(sensorClass({ device_class: "battery", icon: "mdi:motion-sensor" }), { transient: true, safety: false, by: "icon" });
  assert.equal(sensorClass({ device_class: "battery" }), null);
  assert.equal(sensorClass(undefined), null);
});

test("the modes come from the alarm until the config has its own", () => {
  assert.deepEqual(modeItems({}, alarm).map((item) => item.mode), ["home", "away", "night"]);
  assert.deepEqual(modeItems({}, undefined).map((item) => item.mode), ["home", "away"]);
  assert.deepEqual(offeredModes(0, true), []);
  const own = { modes: ["armed_night", "custom_bypass"], label_night: "Sleep" };
  assert.ok(hasOwnModes(own) && !hasOwnModes({ modes: [] }));
  assert.deepEqual(modeItems(own, alarm), [{ mode: "night", name: "Sleep" }, { mode: "custom" }]);
  assert.deepEqual(freeModes(own, alarm), ["home", "away", "vacation"]);
});

test("a new name of a mode does not write the list of modes", () => {
  const own = { modes: ["armed_night", "armed_home"] };
  const items = modeItems(own, alarm);
  assert.deepEqual(withModeItems(own, [{ ...items[0], name: "Sleep" }, items[1]], alarm), { ...own, label_night: "Sleep" });
  assert.deepEqual(withModeItems({ icon_home: "mdi:home" }, modeItems({}, alarm), alarm), {});
  assert.deepEqual(withModeItems(own, [items[1], items[0]], alarm).modes, ["home", "night"]);
});

test("a field in seconds keeps the option in ms", () => {
  assert.deepEqual(secondsData({ hint_ms: 2500 }, { hint_ms: 2000, wait_ms: 20000, exit_ms: undefined }), { "hint_ms:s": 2.5, "wait_ms:s": 20 });
  assert.deepEqual(secondsChange("hint_ms:s", 2.5), ["hint_ms", 2500]);
  assert.deepEqual(secondsChange("hint_ms:s", ""), ["hint_ms", undefined]);
  assert.equal(secondsChange("hold_ms", 800), null);
});
