import test from "node:test";
import assert from "node:assert/strict";
import { find, findAll, openCard, text, tree } from "./helpers/card.js";
import { targetLabels } from "../src/cards/weekly-scheduler/view-model.js";
for (const name of ["climate-panel", "card", "stack", "glance-tile"]) await import(`../src/cards/${name}/index.js`);

const heater = (state, attributes) => ({ "climate.home": [state, { hvac_modes: ["off", "heat"], current_temperature: 19.2, temperature: 20.5, ...attributes }] });
const dryer = (level, full = "off") => ({
  "humidifier.home": ["on", { humidity: 50, current_humidity: 60, mode: "auto", available_modes: ["auto", "night"] }],
  "sensor.tank": level,
  "input_boolean.full": full,
});

const dial = (home, config) => {
  const el = openCard("climate-dial", { entity: Object.keys(home)[0], ...config }, home);
  return tree(el.render());
};

test("the large number is the target in each state, and the current value is named", () => {
  for (const mode of ["heat", "off"]) {
    const drawn = dial(heater(mode));
    assert.equal(text(find(drawn, ".mode-label")), "Target", mode);
    assert.match(text(find(drawn, ".target")), /^20\.5/, mode);
    assert.match(text(find(drawn, ".current-label")), /^Now 19\.2/, mode);
  }
});

test("without a target the large number is the current value, with its name", () => {
  const drawn = dial(heater("heat", { temperature: null }));
  assert.equal(text(find(drawn, ".mode-label")), "Now");
  assert.match(text(find(drawn, ".target")), /^19\.2/);
});

const TANK = { entity: "humidifier.home", name: "Dryer", tank_entity: "sensor.tank", tank_full_entity: "input_boolean.full" };

test("the level of the tank is beside the name, and a full tank has a row with a button", () => {
  const level = openCard("climate-panel", TANK, dryer("72")).drawn();
  assert.match(text(find(level, ".tank")), /Tank\s+72/);
  assert.equal(find(level, ".tank-full"), undefined);

  const card = openCard("climate-panel", TANK, dryer("100", "on"));
  const row = find(card.drawn(), ".tank-full");
  assert.match(text(row), /Tank full.*Emptied/);
  assert.equal(find(card.drawn(), ".tank"), undefined);
  find(row, ".emptied").on.click.call(card, {});
  assert.deepEqual(card.calls.map((call) => call.service), ["input_boolean.turn_off"]);
});

test("a full tank without an action has no button", () => {
  const drawn = openCard("climate-panel", { ...TANK, tank_emptied_action: { action: "none" } }, dryer("100", "on")).drawn();
  assert.equal(text(find(drawn, ".tank-full")), "Tank full");
});

test("an unavailable card shows no old second line, and still opens its page", () => {
  const card = (state, more) => openCard("card", { entity: "climate.home", subtitle: "From 17:00", show_state: false, ...more }, { "climate.home": state }).drawn();
  assert.match(text(card("heat")), /From 17:00/);
  assert.doesNotMatch(text(card("unavailable")), /From 17:00/);
  const open = { tap_action: { action: "navigate", navigation_path: "/a" } };
  assert.ok(find(card("unavailable", open), ".opens"));
  assert.equal(find(card("unavailable", { tap_action: { action: "toggle" } }), ".opens"), undefined);
});

test("a joined stack is one group, and only in a column", () => {
  const stack = (config) => find(openCard("stack", { cards: [], gap: 12, ...config }, {}).drawn(), ".stack").attrs;
  assert.match(stack({ joined: true }).class, /joined/);
  assert.match(stack({ joined: true }).style, /gap:2px/);
  assert.doesNotMatch(stack({ joined: true, direction: "row" }).class, /joined/);
  assert.match(stack({}).style, /gap:12px/);
});

test("active_band colors only the step that holds the value", () => {
  const ramp = [{ below: 30, color: "red" }, { below: 60, color: "orange" }, { color: "green" }];
  const scale = (config) => openCard("glance-tile", { variant: "scale", entity: "sensor.a", min: 0, max: 10, ramp, ...config }, { "sensor.a": ["7.1", { unit_of_measurement: "°C" }] }).drawn();
  const bands = findAll(scale({ active_band: true }), ".band");
  assert.equal(bands.length, 1);
  assert.match(bands[0].attrs.style, /green/);
  assert.equal(findAll(scale({}), ".band").length, 0);
});

test("targets below the periods do not overlap", () => {
  const block = (from, to, value) => ({ from, to, value });
  const labels = targetLabels([block("00:00", "01:00", 18), block("01:00", "02:00", 19), block("17:00", "22:00", 20.5)]);
  assert.deepEqual(labels.map((label) => label.value), [18, 20.5]);
  assert.equal(labels[0].at, 5);
});
