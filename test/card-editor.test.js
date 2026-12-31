import test from "node:test";
import assert from "node:assert/strict";
import { activeStateOptions, chosenStates } from "../src/utils/active-state-options.js";
import { isActiveState } from "../src/utils/active-state.js";

const entity = (entity_id, state, attributes = {}) => ({ entity_id, state, attributes });

test("the list of states has those of the entity and those in the config", () => {
  assert.deepEqual(activeStateOptions(entity("cover.a", "open")), ["open", "opening", "closing", "closed"]);
  assert.deepEqual(activeStateOptions(entity("sensor.a", "free", { options: ["free", "charging"] }), "Charging, error"), ["free", "charging", "error"]);
  assert.deepEqual(activeStateOptions(entity("climate.a", "off", { hvac_modes: ["off", "heat"] })), ["off", "heat"]);
  assert.equal(activeStateOptions(entity("sensor.a", "21")), null);
  assert.equal(activeStateOptions(undefined), null);
});

test("without a choice, the editor shows the states that the card uses", () => {
  for (const [id, states] of [["cover.a", ["open"]], ["lock.a", ["locked", "locking"]], ["light.a", ["on"]], ["alarm_control_panel.a", ["armed_away"]]]) {
    const options = activeStateOptions(entity(id, "on"));
    assert.deepEqual(chosenStates(entity(id, "on"), undefined, options), states);
    assert.deepEqual(options.filter((state) => isActiveState(entity(id, state))), states);
  }
});

test("a choice keeps text with commas and other capitals, and can be empty", () => {
  const state = entity("sensor.a", "free", { options: ["free", "charging", "error"] });
  assert.deepEqual(chosenStates(state, "Charging, error", activeStateOptions(state)), ["charging", "error"]);
  assert.deepEqual(chosenStates(state, [], activeStateOptions(state)), []);
  assert.equal(isActiveState(entity("sensor.a", "on"), []), false);
  assert.deepEqual(chosenStates(entity("sensor.b", "x"), "x, y", null), ["x", "y"]);
});
