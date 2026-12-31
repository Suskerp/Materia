import assert from "node:assert/strict";
import test from "node:test";
import { activeItems } from "../src/cards/attention/model.js";

const hass = { states: {
  "sensor.plant": { entity_id: "sensor.plant", state: "9" },
  "lock.door": { entity_id: "lock.door", state: "unlocked" },
} };

test("rules show only while their conditions hold, most urgent first", () => {
  const items = [
    { name: "Plant", level: "warning", conditions: [{ condition: "numeric_state", entity: "sensor.plant", below: 15 }] },
    { name: "Wet", level: "urgent", conditions: [{ condition: "numeric_state", entity: "sensor.plant", above: 80 }] },
    { name: "Door", level: "urgent", conditions: [{ condition: "state", entity: "lock.door", state: "unlocked" }] },
    { name: "No conditions" },
  ];
  assert.deepEqual(activeItems(items, hass).map((i) => i.name), ["Door", "Plant"]);
});

test("a vacuum item expands to the hero's alerts in levels", () => {
  const items = [
    { name: "Info", level: "info", conditions: [{ condition: "state", entity: "lock.door", state: "unlocked" }] },
    { type: "vacuum", entity: "vacuum.r" },
  ];
  const fake = () => [
    { text: "Dock error", severity: "error", icon: "mdi:x", entity: "sensor.dock" },
    { text: "Filter", severity: "warning", icon: "mdi:y", entity: "sensor.f", reset: "button.f" },
  ];
  const out = activeItems(items, hass, fake);
  assert.deepEqual(out.map((i) => [i.name, i.level]), [["Dock error", "urgent"], ["Filter", "warning"], ["Info", "info"]]);
  assert.equal(out[1].reset, "button.f");
  assert.deepEqual(out[0].tap_action, { action: "more-info", entity: "vacuum.r" });
});

test("for_minutes: shows only once the entity has held its state that long", () => {
  const now = Date.parse("2026-11-11T12:10:00Z");
  const hass = { states: { "binary_sensor.door": { entity_id: "binary_sensor.door", state: "on", last_changed: "2026-11-11T12:08:00Z" } } };
  const rule = (m) => [{ name: "Door", entity: "binary_sensor.door", for_minutes: m, conditions: [{ condition: "state", entity: "binary_sensor.door", state: "on" }] }];
  assert.equal(activeItems(rule(3), hass, () => [], now).length, 0);
  assert.equal(activeItems(rule(2), hass, () => [], now).length, 1);
});

test("errors_only keeps just the vacuum's red alerts", () => {
  const fake = () => [
    { text: "Stuck", severity: "error", icon: "mdi:x", entity: "sensor.err" },
    { text: "Filter", severity: "warning", icon: "mdi:y", entity: "sensor.f" },
  ];
  const out = activeItems([{ type: "vacuum", entity: "vacuum.r", errors_only: true }], { states: {} }, fake);
  assert.deepEqual(out.map((i) => i.name), ["Stuck"]);
});

test("triggeringEntities lists only the met leaves", async () => {
  const { triggeringEntities } = await import("../src/utils/conditions.js");
  const hass = { states: { "sensor.a": { state: "15" }, "sensor.b": { state: "80" }, "sensor.c": { state: "5" } } };
  const c = [{ condition: "or", conditions: ["sensor.a", "sensor.b", "sensor.c"].map((e) => ({ condition: "numeric_state", entity: e, below: 20 })) }];
  assert.deepEqual(triggeringEntities(c, hass), ["sensor.a", "sensor.c"]);
});

test("triggeringEntities(all) lists every watched entity", async () => {
  const { triggeringEntities } = await import("../src/utils/conditions.js");
  const hass = { states: { "sensor.a": { state: "15" }, "sensor.b": { state: "80" } } };
  const c = [{ condition: "or", conditions: ["sensor.a", "sensor.b"].map((e) => ({ condition: "numeric_state", entity: e, below: 20 })) }];
  assert.deepEqual(triggeringEntities(c, hass, true), ["sensor.a", "sensor.b"]);
});

test("a battery item gives one entry per low battery, emptiest first", async () => {
  const { lowBatteries } = await import("../src/cards/attention/model.js");
  const bat = (state, extra = {}) => ({ state, attributes: { device_class: "battery", ...extra } });
  const hass = {
    states: {
      "sensor.remote_battery": bat("12", { friendly_name: "Remote Battery" }),
      "sensor.plant_battery": bat("5", { friendly_name: "Plant battery" }),
      "sensor.door_battery": bat("80", { friendly_name: "Door battery" }),
      "sensor.phone_battery_level": bat("3", { friendly_name: "Phone Battery level" }),
      "sensor.dead_battery": bat("unavailable"),
      "sensor.hidden_battery": bat("1"),
      "binary_sensor.thermostat_battery": bat("on", { friendly_name: "Thermostat battery" }),
      "binary_sensor.remote_low": bat("on"),
      "sensor.temperature": { state: "4", attributes: { device_class: "temperature" } },
      "sensor.kiosk_battery": bat("2"),
      "sensor.browser_battery": bat("2"),
    },
    entities: {
      "sensor.remote_battery": { device_id: "d1" },
      "binary_sensor.remote_low": { device_id: "d1" },
      "sensor.hidden_battery": { hidden: true },
      "sensor.phone_battery_level": { platform: "mobile_app" },
      "sensor.kiosk_battery": { platform: "esphome", device_id: "d2" },
      "sensor.browser_battery": { platform: "browser_mod" },
    },
    devices: { d1: { name: "Spots remote", name_by_user: "Living room remote" }, d2: { name: "Tablet", manufacturer: "kiosk_satellite" } },
  };
  const names = (item) => lowBatteries(item, hass).map((b) => [b.name, b.value, b.critical]);
  // Every battery: the hidden, the full, the unavailable, the non-battery, the phone and
  // the tablets stay out. The remote's own low flag makes it critical, and it counts once.
  assert.deepEqual(names({ type: "battery" }), [["Living room remote", 12, true], ["Thermostat", null, false], ["Plant", 5, false]]);
  assert.deepEqual(names({ type: "battery", exclude: ["sensor.plant_battery"] }), [["Living room remote", 12, true], ["Thermostat", null, false]]);
  // The flag decides on its own: critical even above the threshold.
  assert.deepEqual(names({ type: "battery", below: 10 }), [["Living room remote", 12, true], ["Thermostat", null, false], ["Plant", 5, false]]);
  // Without its flag in the list, the remote is an ordinary low battery.
  assert.deepEqual(names({ type: "battery", all: false, entities: ["sensor.remote_battery", "sensor.door_battery", "sensor.gone"] }), [["Living room remote", 12, false]]);
  // A phone picked by hand is still watched.
  assert.deepEqual(names({ type: "battery", all: false, entities: ["sensor.phone_battery_level"] }), [["Phone", 3, false]]);
  // Own words for one battery, set on any of its entities; the others keep theirs.
  const own = lowBatteries({ type: "battery", custom: [{ entity: "binary_sensor.remote_low", name: "TV remote", secondary: "AAA · {value}" }, { entity: "sensor.plant_battery", name: "Ficus" }] }, hass);
  assert.deepEqual(own.map((b) => [b.name, b.secondary]), [["TV remote", "AAA · {value}"], ["Thermostat", ""], ["Ficus", ""]]);
  hass.states["sensor.blind_battery_latest_value"] = bat("4", { friendly_name: "Venetian Blind Battery latest value" });
  assert.equal(lowBatteries({ type: "battery", all: false, entities: ["sensor.blind_battery_latest_value"] }, hass)[0].name, "Venetian Blind");
  delete hass.states["sensor.blind_battery_latest_value"];
  const out = activeItems([{ type: "battery", level: "info", later: true, all: false, entities: ["sensor.plant_battery", "sensor.remote_battery", "binary_sensor.remote_low"] }], hass);
  assert.deepEqual(out.map((i) => [i.key, i.level, i.later_key, i.battery]), [
    ["b0-sensor.remote_battery", "urgent", "battery:sensor.remote_battery", 12],
    ["b0-sensor.plant_battery", "info", "battery:sensor.plant_battery", 5],
  ]);
});

test("the settings of a vacuum reach its reading, and the rest of the card does not", async () => {
  const { vacuumConfig } = await import("../src/utils/vacuum-status.js");
  assert.deepEqual(
    vacuumConfig({ type: "vacuum", entity: "vacuum.r", brand: "generic", idle_states: ["resting"], error_entity: "sensor.fault", later: true, color: "red", status_entity: "" }),
    { entity: "vacuum.r", brand: "generic", idle_states: ["resting"], error_entity: "sensor.fault" });
  assert.deepEqual(vacuumConfig({ entity: "vacuum.r" }), { entity: "vacuum.r", brand: "roborock" });
});

test("a rule without conditions shows while its entity is on", () => {
  const home = { states: { "switch.a": { state: "on" }, "switch.b": { state: "off" } } };
  assert.deepEqual(activeItems([{ entity: "switch.a" }, { entity: "switch.b" }], home).map((item) => item.entity), ["switch.a"]);
});
