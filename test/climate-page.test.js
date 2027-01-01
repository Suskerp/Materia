import test from "node:test";
import assert from "node:assert/strict";
import { click, find, findAll, openCard, text, tree } from "./helpers/card.js";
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

test("the name of the large number is always above it, and the other value below it", () => {
  const on = dial(heater("heat"));
  assert.equal(text(find(on, ".mode-label")), "Target");
  assert.match(text(find(on, ".target")), /^20\.5/);
  assert.match(text(find(on, ".current-label")), /^Now 19\.2/);

  const off = dial(heater("off"));
  assert.equal(text(find(off, ".mode-label")), "Now");
  assert.match(text(find(off, ".target")), /^19\.2/);
  assert.match(text(find(off, ".current-label")), /^Target 20\.5/);

  const alone = dial(heater("off"), { show_current: false });
  assert.equal(text(find(alone, ".mode-label")), "Target");
  assert.match(text(find(alone, ".target")), /^20\.5/);
});

test("the card says what the device does, only when the device does", () => {
  const word = (home) => {
    const line = find(openCard("climate-panel", { entity: Object.keys(home)[0] }, home).drawn(), ".doing");
    return line ? text(line) : "";
  };
  const resting = (home) => !!find(dial(home), ".resting");
  assert.equal(word(heater("heat", { hvac_action: "heating" })), "Heating");
  assert.equal(resting(heater("heat", { hvac_action: "heating" })), false);
  for (const hvac_action of ["idle", "off"]) {
    assert.equal(word(heater("heat", { hvac_action })), "Idle");
    assert.equal(resting(heater("heat", { hvac_action })), true);
  }
  assert.equal(word(heater("off", { hvac_action: "idle" })), "Off");
  assert.equal(word(heater("heat")), "");
  assert.equal(resting(heater("heat")), false);
  assert.equal(word(heater("unavailable", { hvac_action: "heating" })), "");
  assert.equal(word(heater("heat", { hvac_action: "new_word" })), "");
  const drying = { "humidifier.home": ["on", { humidity: 50, current_humidity: 60, mode: "auto", available_modes: ["auto"], action: "drying" }] };
  assert.equal(word(drying), "Drying");
  assert.equal(word(dryer("72")), "");
});

test("modes have the same width, and the chosen one has the strong color of the mode", () => {
  const group = (home) => {
    const drawn = openCard("climate-panel", { entity: Object.keys(home)[0] }, home).drawn();
    return { row: find(drawn, ".modes").attrs.class, config: find(drawn, "materia-button-group").props.config };
  };
  assert.match(group(heater("heat")).row, /even/);
  assert.match(group(heater("heat")).config.color_active, /color-climate-heat-accent/);
  assert.match(group(heater("heat")).config.color_on_active, /color-climate-heat-container/);
  assert.match(group(heater("off")).config.color_active, /color-secondary\)/);
  assert.match(group(dryer("72")).config.color_active, /color-climate-cool-accent/);
});

test("a rule of a card can change its second line", () => {
  const line = (state) => text(openCard("card", { entity: "climate.home", subtitle: "From 17:00", show_state: false, rules: [{ state: "off", subtitle: "Heating is off" }] }, { "climate.home": state }).drawn());
  assert.match(line("heat"), /From 17:00/);
  assert.match(line("off"), /Heating is off/);
});

test("a scale without a reading has no texts of marks", () => {
  const ramp = [{ color: "green", label: "Good" }];
  const scale = (state) => openCard("glance-tile", { variant: "scale", entity: "sensor.a", label: "Difference", min: 0, max: 10, ramp, markers: [{ value: 2, label: "Two" }] }, { "sensor.a": [state, { unit_of_measurement: "°C" }] }).drawn();
  assert.equal(text(find(scale("5"), ".ref-label")), "Two");
  assert.equal(text(find(scale("5"), ".value-name")), "Difference");
  const gone = scale("unavailable");
  assert.equal(find(gone, ".ref-label"), undefined);
  assert.equal(findAll(gone, ".scale-labels").length, findAll(scale("5"), ".scale-labels").length);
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

const tankRow = (config, home) => find(openCard("climate-panel", { ...TANK, ...config }, home).drawn(), ".tank");

test("the water tank is one row below the modes, and a full tank only changes its texts and color", () => {
  const row = tankRow({}, dryer("72"));
  assert.match(text(row), /^Water tank 72\s%$/);
  assert.doesNotMatch(row.attrs.class, /full/);

  const card = openCard("climate-panel", TANK, dryer("100", "on"));
  const full = find(card.drawn(), ".tank");
  assert.match(full.attrs.class, /full/);
  assert.equal(text(full), "Tank full Empty the tank Emptied");
  find(full, ".emptied").on.click.call(card, {});
  assert.deepEqual(card.calls.map((call) => call.service), ["input_boolean.turn_off"]);
});

test("a full tank says that the device has stopped only when the device says so", () => {
  const second = (state, attributes) => text(find(tankRow({}, { ...dryer("100", "on"), "humidifier.home": [state, { available_modes: ["auto"], ...attributes }] }), ".link-sub"));
  assert.equal(second("off", { device_class: "dehumidifier" }), "The dehumidifier has stopped");
  assert.equal(second("on", { device_class: "dehumidifier", action: "idle" }), "The dehumidifier has stopped");
  assert.equal(second("off", {}), "The device has stopped");
  assert.equal(second("on", { device_class: "dehumidifier", action: "drying" }), "Empty the tank");
});

test("a tank without a level keeps its row", () => {
  assert.equal(text(find(tankRow({ tank_entity: undefined }, dryer("72")), ".link-sub")), "Not full");
  assert.equal(text(find(tankRow({}, dryer("unknown")), ".link-sub")), "Unavailable");
});

test("a full tank without an action has no button", () => {
  assert.equal(find(tankRow({ tank_emptied_action: { action: "none" } }, dryer("100", "on")), ".emptied"), undefined);
});

test("an unavailable card shows no old second line, and still opens its page", () => {
  const card = (state, more) => openCard("card", { entity: "climate.home", subtitle: "From 17:00", show_state: false, ...more }, { "climate.home": state }).drawn();
  assert.match(text(card("heat")), /From 17:00/);
  assert.doesNotMatch(text(card("unavailable")), /From 17:00/);
  const open = { tap_action: { action: "navigate", navigation_path: "/a" } };
  assert.ok(find(card("unavailable", open), ".opens"));
  assert.equal(find(card("unavailable", { tap_action: { action: "toggle" } }), ".opens"), undefined);
});

test("a tank that is not full can be marked as emptied only with an own action", () => {
  assert.equal(find(tankRow({}, dryer("72")), ".emptied"), undefined);
  const action = { action: "perform-action", perform_action: "script.tank" };
  assert.ok(find(tankRow({ tank_emptied_action: action }, dryer("72")), ".emptied"));
});

const HEAT = ["off", "heat", "cool", "heat_cool", "auto"];
const heatPump = (state, attributes) => ({ "climate.home": [state, { hvac_modes: HEAT, current_temperature: 19, temperature: 21, ...attributes }] });
const panel = (home, config) => openCard("climate-panel", { entity: "climate.home", ...config }, home);

test("more than four modes are in a menu, unless the config says otherwise", () => {
  const inMenu = (home, config) => !!find(panel(home, config).drawn(), "materia-options-menu");
  assert.equal(inMenu(heatPump("heat")), true);
  assert.equal(inMenu(heatPump("heat", { hvac_modes: HEAT.slice(0, 4) })), false);
  assert.equal(inMenu(heatPump("heat"), { mode_layout: "buttons" }), false);
  assert.equal(inMenu(heatPump("heat", { hvac_modes: ["off", "heat"] }), { mode_layout: "menu" }), true);
});

test("the menu has the modes without Off, and the button shows the mode of now", () => {
  const card = panel(heatPump("heat"));
  const drawn = card.drawn();
  const { items } = find(drawn, "materia-options-menu").props;
  assert.deepEqual(items.map((item) => item.active), [true, false, false, false]);
  assert.equal(find(drawn, ".mode").attrs["aria-haspopup"], "menu");
  assert.match(text(find(drawn, ".mode")), /heat/i);
  card.renderRoot = { querySelector: () => ({ focus() {} }) };
  items[1].pick();
  assert.deepEqual(card.calls[0].data, { hvac_mode: "cool" });
  assert.deepEqual(find(card.drawn(), "materia-options-menu").props.items.map((item) => item.active), [false, true, false, false], "the choice shows at once");
});

test("the power button goes back to the last mode", () => {
  const card = panel(heatPump("cool"));
  const power = () => find(card.drawn(), ".power");
  assert.equal(power().attrs["aria-pressed"], "true");
  click(power(), card);
  assert.equal(card.calls.at(-1).data.hvac_mode, "off");
  card.hass = { ...card.hass, states: { "climate.home": { ...card.hass.states["climate.home"], state: "off" } } };
  card._optimisticReconcile();
  assert.equal(power().attrs["aria-pressed"], "false");
  click(power(), card);
  assert.equal(card.calls.at(-1).data.hvac_mode, "cool");

  const unseen = panel(heatPump("off", { supported_features: 128 }));
  click(find(unseen.drawn(), ".power"), unseen);
  assert.equal(unseen.calls[0].service, "climate.turn_on");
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

test("the icon of a card and of a room can have its own color", async () => {
  await import("../src/cards/room/index.js");
  for (const name of ["card", "room"]) {
    const color = (state, icon_color) => find(openCard(name, { entity: "sensor.a", icon: "mdi:window-open", icon_color, cards: [] }, { "sensor.a": state }).drawn(), "ha-icon").attrs.style;
    assert.match(color("5", "green"), /color: green;/, name);
    assert.match(color("5"), /--primary-text-color/, name);
    assert.doesNotMatch(color("unavailable", "green"), /green/, name);
  }
});
