import test from "node:test";
import assert from "node:assert/strict";
import { CLIMATE_MODES, climateModeIcon, climateModeLabel, humidifierModeIcons, humidifierModeLabel, modeSize, switchesInfo } from "../src/cards/climate-panel/modes.js";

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

test("a row with only switches says which ones are on", () => {
  const cards = ["a", "b", "c"].map((id) => ({ type: "custom:materia-switch", entity: `switch.${id}`, name: id.toUpperCase() }));
  const states = (a, b, c) => hass({ "switch.a": a, "switch.b": b, "switch.c": c });
  assert.equal(switchesInfo(states("on", "on", "off"), cards), "A and B on");
  assert.equal(switchesInfo(states("on", "on", "on"), cards), "All on");
  assert.equal(switchesInfo(states("off", "off", "off"), cards), "All off");
  assert.equal(switchesInfo(states("on", "unavailable", "off"), cards), "A on");
  assert.equal(switchesInfo(states("unavailable", "unavailable", "unavailable"), cards), "Unavailable");
  assert.equal(switchesInfo(states("on", "on", "on"), [...cards, { type: "custom:materia-level", entity: "number.x" }]), "");
  assert.equal(switchesInfo(hass(), []), "");
});

test("the mode buttons are size S below a small dial, when their names fit beside the icons", () => {
  assert.equal(modeSize({ dial_size: "small" }, 3), "s");
  assert.equal(modeSize({ dial_size: "small" }, 4), "m");
  assert.equal(modeSize({}, 2), "m");
  assert.equal(modeSize({ dial_size: "small", mode_size: "l" }, 2), "l");
});
