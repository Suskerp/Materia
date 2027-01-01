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

test("the large number is the target, and the current value while the device is off", () => {
  const on = dial(heater("heat"));
  assert.equal(text(find(on, ".mode-label")), "Target");
  assert.match(text(find(on, ".target")), /^20\.5/);
  assert.match(text(find(on, ".current-label")), /^Now 19\.2/);

  const off = dial(heater("off"));
  assert.match(text(find(off, ".mode-label")), /^Target 20\.5/);
  assert.match(text(find(off, ".target")), /^19\.2/);
  assert.equal(text(find(off, ".current-label")), "Now");

  const alone = dial(heater("off"), { show_current: false });
  assert.equal(text(find(alone, ".mode-label")), "Target");
  assert.match(text(find(alone, ".target")), /^20\.5/);
});

test("the marks of the target and the current value never touch", () => {
  const centers = (attributes, mode = "heat") => {
    const drawn = dial(heater(mode, { min_temp: 7, max_temp: 30, ...attributes }), { dial_size: "small" });
    const at = (name) => findAll(drawn, name).map(({ attrs }) => [Number(attrs.cx), Number(attrs.cy)])[0];
    return { target: at(".thumb"), current: at(".current-knob"), reached: at(".reached") };
  };
  const distance = ([x1, y1], [x2, y2]) => Math.hypot(x1 - x2, y1 - y2);
  for (const mode of ["heat", "off"]) {
    for (const current_temperature of [5, 12, 19, 20, 21, 22, 29]) {
      const { target, current } = centers({ current_temperature }, mode);
      assert.ok(distance(target, current) > 5.5 + 3.4 + 2, `${mode} ${current_temperature}`);
      assert.equal(current[0] > target[0], current_temperature > 20.5, `${mode} ${current_temperature}: on its own side`);
    }
    const same = centers({ current_temperature: 20.5 }, mode);
    assert.equal(same.current, undefined);
    assert.deepEqual(same.reached, same.target);
  }
  assert.ok(centers({ temperature: 30, current_temperature: 31 }).reached, "past the end of the ring");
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

test("a full tank can be marked as emptied, a tank that is not full cannot", () => {
  assert.equal(find(openCard("climate-panel", TANK, dryer("72")).drawn(), ".tank").tag, "div");
  const action = { action: "perform-action", perform_action: "script.tank" };
  assert.equal(find(openCard("climate-panel", { ...TANK, tank_emptied_action: action }, dryer("72")).drawn(), ".tank").tag, "button");
});

test("an unavailable humidifier shows the modes of the config", () => {
  const names = (config, home) => findAll(openCard("climate-panel", { entity: "humidifier.home", ...config }, home).drawn(), "materia-button-group")[0].props.config.options.map((option) => option.value);
  const gone = { "humidifier.home": "unavailable" };
  assert.deepEqual(names({ modes: ["auto", "night"] }, gone), ["__power__", "auto", "night"]);
  assert.deepEqual(names({}, gone), ["__power__"]);
  assert.deepEqual(names({ modes: ["night", "boost"] }, dryer("72")), ["__power__", "night"]);
});

test("a joined stack is one group, in a column and in a row", () => {
  const stack = (config) => find(openCard("stack", { cards: [], gap: 12, ...config }, {}).drawn(), ".stack").attrs;
  for (const direction of ["column", "row"]) {
    const joined = stack({ joined: true, direction });
    assert.match(joined.class, /joined/);
    assert.match(joined.style, /gap:2px/);
  }
  assert.match(stack({}).style, /gap:12px/);
});

test("a step of the ramp says what the value means", () => {
  const ramp = [{ below: 50, color: "red", label: "Low" }, { color: "green", label: "{{ 'High' }}" }];
  const scale = (state, more) => openCard("glance-tile", { variant: "scale", entity: "sensor.a", min: 0, max: 10, ramp, ...more }, { "sensor.a": [state, { unit_of_measurement: "°C" }] });
  const low = scale("2").drawn();
  assert.equal(text(find(low, ".level-text")), "Low");
  assert.match(text(find(low, ".level-value")), /^2.°C$/);
  const high = scale("8");
  high._tplResults = { level_1: "High" };
  assert.equal(text(find(high.drawn(), ".level-text")), "High");
  const plain = scale("2", { ramp: [{ color: "red" }] }).drawn();
  assert.equal(find(plain, ".level-text"), undefined);
  assert.match(text(find(plain, ".gauge-value")), /^2/);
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
