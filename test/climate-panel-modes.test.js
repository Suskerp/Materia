import test from "node:test";
import assert from "node:assert/strict";
import { CLIMATE_MODES, climateModeIcon, climateModeLabel, humidifierModeIcons, humidifierModeLabel, modeSize } from "../src/cards/climate-panel/modes.js";

const hass = (states = {}, language = "en") => ({ language, states: Object.fromEntries(Object.entries(states).map(([id, state]) => [id, { entity_id: id, state, attributes: { friendly_name: id } }])) });

test("no two modes have the same icon", () => {
  const unique = (icons) => assert.equal(new Set(icons).size, icons.length, icons.join());
  unique(CLIMATE_MODES.map(climateModeIcon));
  unique(humidifierModeIcons(["laundry", "night", "auto", "continuous", "normal"]));
  unique(humidifierModeIcons(["sleep", "night", "silent", "smart", "Mode 1"]));
});

test("a mode shows its translated name, or the name of the device", () => {
  assert.equal(humidifierModeLabel(hass(), "laundry"), "Laundry");
  assert.equal(humidifierModeLabel(hass({}, "nl"), "night"), "Nacht");
  assert.equal(humidifierModeLabel(hass(), "extra_dry"), "Extra dry");
  assert.equal(climateModeLabel({ formatEntityState: (_, mode) => `<${mode}>` }, {}, "heat"), "<heat>");
});

test("the mode buttons are size S, unless the config says otherwise", () => {
  assert.equal(modeSize({}), "s");
  assert.equal(modeSize({ mode_size: "l" }), "l");
  assert.equal(modeSize({ mode_size: "wrong" }), "s");
});
