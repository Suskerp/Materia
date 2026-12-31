import assert from "node:assert/strict";
import test from "node:test";
import { entityOptions, selectCall } from "../src/utils/entity-options.js";

test("options come from the entity, unless they are configured", () => {
  const heater = { attributes: { operation_list: ["off", "eco", "custom"] } };
  assert.deepEqual(entityOptions("water_heater.home", heater), [
    { label: "Off", value: "off", icon: "mdi:power" },
    { label: "Eco", value: "eco", icon: "mdi:leaf" },
    { label: "Custom", value: "custom", icon: undefined },
  ]);
  assert.deepEqual(entityOptions("select.mode", { attributes: { options: ["fast"] } }), [{ label: "Fast", value: "fast" }]);
  const own = [{ label: "Uit", value: "off" }];
  assert.equal(entityOptions("water_heater.home", heater, own), own);
  assert.deepEqual(entityOptions("water_heater.home", undefined), []);
  assert.deepEqual(entityOptions(undefined, undefined), []);
});

test("each kind of entity is set with its own service", () => {
  assert.deepEqual(selectCall("water_heater.home", "eco"), ["water_heater", "set_operation_mode", { entity_id: "water_heater.home", operation_mode: "eco" }]);
  assert.deepEqual(selectCall("input_select.scene", "a"), ["input_select", "select_option", { entity_id: "input_select.scene", option: "a" }]);
  assert.equal(selectCall("light.a", "on"), null);
});
