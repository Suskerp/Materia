import test from "node:test";
import assert from "node:assert/strict";
import { click, find, findAll, openCard, text, tree } from "./helpers/card.js";
import { dotPlaces, onStep, placeOf } from "../src/cards/climate-panel/slider.js";
import { targetLabels } from "../src/cards/weekly-scheduler/view-model.js";
for (const name of ["climate-panel", "card", "stack", "glance-tile"]) await import(`../src/cards/${name}/index.js`);

const heater = (state, attributes) => ({ "climate.home": [state, { hvac_modes: ["off", "heat"], current_temperature: 19.2, temperature: 20.5, ...attributes }] });
const dryer = (level, full = "off") => ({
  "humidifier.home": ["on", { humidity: 50, current_humidity: 60, mode: "auto", available_modes: ["auto", "night"] }],
  "sensor.tank": level,
  "input_boolean.full": full,
});

const control = (home, config) => openCard("climate-control", { entity: Object.keys(home)[0], name: "Home", ...config }, home);
const top = (home, config) => control(home, config).drawn();
const status = (home, config) => text(find(top(home, config), ".status"));

test("the large text is the target, or Off, and the current value is in the second line", () => {
  assert.match(text(find(top(heater("heat")), ".target")), /^20\.5/);
  assert.match(status(heater("heat")), /now 19\.2.°C$/);
  const off = top(heater("off"));
  assert.equal(text(find(off, ".target")), "Off");
  assert.match(text(find(off, ".status")), /^Now 19\.2.°C$/);
  assert.equal(find(top(heater("off"), { show_current: false }), ".status"), undefined);
  const whole = top(heater("heat", { temperature: 18, target_temp_step: 0.5 }));
  assert.match(text(find(whole, ".target")), /^18\.0/, "the decimals stay");
});

test("the card says what the device does, or its mode when the device does not say it", () => {
  const word = (home) => status(home).split(" · ")[0];
  const resting = (home) => !!find(top(home), ".idle");
  assert.equal(word(heater("heat", { hvac_action: "heating" })), "Heating");
  assert.equal(resting(heater("heat", { hvac_action: "heating" })), false);
  for (const hvac_action of ["idle", "off"]) {
    assert.equal(word(heater("heat", { hvac_action })), "Idle");
    assert.equal(resting(heater("heat", { hvac_action })), true);
  }
  assert.equal(resting(heater("off", { hvac_action: "idle" })), false, "off is not idle");
  assert.equal(word(heater("heat")), "heat");
  assert.equal(resting(heater("heat")), false);
  assert.equal(word(heater("heat", { hvac_action: "new_word" })), "heat");
  const drying = { "humidifier.home": ["on", { humidity: 50, current_humidity: 60, mode: "auto", available_modes: ["auto"], action: "drying" }] };
  assert.equal(word(drying), "Drying");
  assert.equal(word(dryer("72")), "Auto");
});

test("an unavailable device keeps its rows, without a target and without a handle", () => {
  const drawn = top(heater("unavailable", { hvac_action: "heating" }));
  assert.equal(text(find(drawn, ".status")), "Unavailable");
  assert.equal(find(drawn, ".target"), undefined);
  assert.equal(find(drawn, ".grip"), undefined);
  assert.equal(findAll(drawn, ".part").length, 1);
  assert.ok(findAll(drawn, ".step").every((button) => "disabled" in button.attrs));
});

test("a device without a target shows its current value in the second line only", () => {
  const drawn = top(heater("heat", { temperature: null }));
  assert.equal(find(drawn, ".target"), undefined);
  assert.match(text(find(drawn, ".status")), /now 19\.2/);
});

test("the chosen button has the color of the active part of the slider", () => {
  const colors = (state, attributes) => {
    const drawn = openCard("climate-panel", { entity: "climate.home" }, heater(state, attributes)).drawn();
    return find(drawn, "materia-button-group").props.config.options.find(({ value }) => value === state).colors;
  };
  assert.match(colors("heat", { hvac_action: "heating" })[0], /^var\(--md-sys-cust-color-climate-heat-accent/);
  const [idle, onIdle] = colors("heat", { hvac_action: "idle" });
  assert.match(idle, /^color-mix\(in srgb, var\(--md-sys-cust-color-climate-heat-accent, #a14614\) 55%/);
  assert.match(onIdle, /on-climate-heat-idle/);
  assert.match(colors("off", { hvac_action: "idle" })[0], /^var\(--md-sys-color-outline/);
});

/** A drag of the handle on a track of 200 px. */
const drag = (el, from, to, { index = 0, touch = {} } = {}) => {
  el.renderRoot = { querySelector: () => ({ getBoundingClientRect: () => ({ left: 0, width: 200 }) }) };
  const event = (clientX) => ({ clientX, clientY: 0, button: 0, isPrimary: true, pointerId: 1, pointerType: "mouse", currentTarget: { setPointerCapture() {} }, ...touch });
  const grip = findAll(el.drawn(), ".grip")[index];
  grip.on.pointerdown(event(from));
  grip.on.pointermove.call(el, event(to));
  grip.on.pointerup.call(el, event(to));
};
const SCALE = { min_temp: 10, max_temp: 30, target_temp_step: 0.5 };

test("only a drag of the handle changes the target, and the handle does not jump", () => {
  const room = () => control(heater("heat", { ...SCALE, temperature: 20 }));
  const el = room();
  drag(el, 110, 130);
  assert.deepEqual(el._targets, [22], "20 px of 200 is 2 degrees, also when the finger starts beside the handle");
  const still = room();
  drag(still, 100, 104);
  assert.deepEqual(still._targets, [20], "a tap");
  const track = find(room().drawn(), ".track");
  assert.deepEqual(track.on, {}, "the track has no listener");
  globalThis.innerHeight = 800;
  const edge = room();
  drag(edge, 100, 150, { touch: { pointerType: "touch", clientY: 790 } });
  assert.deepEqual(edge._targets, [20], "the edge of the screen is for the system");
});

test("the buttons and the keys change the target by one step, and the card sends it once", async () => {
  const el = control(heater("heat", { ...SCALE, temperature: 20 }));
  const [minus, plus] = findAll(el.drawn(), ".step");
  plus.on.click(); plus.on.click(); minus.on.click();
  assert.deepEqual(el._targets, [20.5]);
  find(el.drawn(), ".grip").on.keydown({ key: "ArrowUp", preventDefault() {} });
  assert.deepEqual(el._targets, [21]);
  find(el.drawn(), ".grip").on.keydown({ key: "End", preventDefault() {} });
  await new Promise((done) => setTimeout(done, 400));
  clearTimeout(el._chosenTimer);
  assert.deepEqual(el.calls.map(({ service, data }) => [service, data.temperature]), [["climate.set_temperature", 30]]);
});

test("a thermostat with two targets has two handles that do not pass each other", async () => {
  const el = control(heater("heat_cool", { ...SCALE, temperature: null, target_temp_low: 20, target_temp_high: 24 }));
  assert.match(text(find(el.drawn(), ".target")), /^20\.0 – 24\.0/);
  assert.equal(findAll(el.drawn(), ".part").filter((part) => part.attrs.class.includes("on")).length, 1);
  findAll(el.drawn(), ".step")[1].on.click();
  assert.deepEqual(el._targets, [20.5, 24]);
  findAll(el.drawn(), ".pick")[1].on.click();
  findAll(el.drawn(), ".step")[1].on.click();
  assert.deepEqual(el._targets, [20.5, 24.5]);
  drag(el, 105, 200);
  assert.deepEqual(el._targets, [24.5, 24.5]);
  await new Promise((done) => setTimeout(done, 400));
  clearTimeout(el._chosenTimer);
  assert.deepEqual(el.calls.at(-1).data, { entity_id: "climate.home", target_temp_low: 24.5, target_temp_high: 24.5 });
});

test("the slider has dots or an icon only when the config says so", () => {
  const room = (config) => top(heater("heat", { ...SCALE, temperature: 20 }), config);
  const inside = (config) => [findAll(find(room(config), ".track"), "i").length / 2, findAll(find(room(config), ".inside") ?? room({}), "ha-icon").map((icon) => icon.attrs.icon).filter((icon) => !/plus|minus/.test(icon)).join()];
  assert.deepEqual(inside({}), [0, ""]);
  assert.deepEqual(inside({ look: "dots" }), [21, ""]);
  assert.deepEqual(inside({ look: "icon" }), [0, "mdi:thermometer"]);
  assert.deepEqual(inside({ look: "icon", slider_icon: "mdi:sofa" }), [0, "mdi:sofa"]);
  assert.equal(find(room({}), ".lead"), undefined);
  assert.equal(find(room({ icon: "mdi:sofa" }), ".lead").attrs.icon, "mdi:sofa");
});

test("an open window gives an icon beside the target, and the second line stays the same", () => {
  const states = (bath, balcony) => ({ "binary_sensor.bath": bath, "binary_sensor.balcony": balcony });
  const card = (attributes, config, more) => top({ ...heater("heat", { ...SCALE, temperature: 20, ...attributes }), ...more }, config);
  const shown = (...args) => !!find(card(...args), ".window");
  assert.equal(shown({}), false);
  assert.equal(shown({ window_open: true }), true);
  const both = { window_entity: ["binary_sensor.bath", "binary_sensor.balcony"] };
  assert.equal(shown({}, both, states("off", "on")), true);
  // A chosen sensor wins from what the thermostat reports.
  assert.equal(shown({ window_open: true }, both, states("off", "unavailable")), false);
  assert.equal(text(find(card({ window_open: true }), ".status")), text(find(card({}), ".status")));
});

test("dots are at least one unit apart, and never a line", () => {
  assert.equal(dotPlaces({ min: 10, max: 30, step: 0.5 }).length, 21);
  assert.equal(dotPlaces({ min: 30, max: 80, step: 5 }).length, 11);
  assert.equal(dotPlaces({ min: 0, max: 100, step: 1 }).length, 21);
  assert.deepEqual(dotPlaces({ min: 0, max: 0, step: 1 }), []);
  assert.equal(onStep(17.9, { min: 7, max: 30, step: 0.1 }), 17.9);
  assert.equal(placeOf(40, { min: 10, max: 30 }), 100);
});

test("the chosen mode has the strong color of the mode", () => {
  const group = (home) => {
    const drawn = openCard("climate-panel", { entity: Object.keys(home)[0] }, home).drawn();
    return { config: find(drawn, "materia-button-group").props.config };
  };
  assert.match(group(heater("heat")).config.color_active, /color-climate-heat-accent/);
  assert.match(group(heater("heat")).config.color_on_active, /color-climate-heat-container/);
  assert.match(group(heater("off")).config.color_active, /color-outline/);
  assert.match(group(dryer("72")).config.color_active, /color-climate-cool-accent/);
});

test("a tapped mode is chosen at once and in its own color, before the device answers", () => {
  const group = (card) => find(card.drawn(), "materia-button-group").props.config.options;
  const room = openCard("climate-panel", { entity: "climate.home" }, heater("heat", { temperature: 20 }));
  const [off, heat] = group(room);
  assert.notEqual(off.colors[0], heat.colors[0]);
  const device = openCard("climate-panel", { entity: "humidifier.home" }, dryer("72"));
  device._callService = async () => ({ ok: true });
  const chosen = () => group(device).filter((option) => option.active).map((option) => option.value).join();
  assert.equal(chosen(), "auto");
  group(device)[2].on_select();
  assert.equal(chosen(), "night");
  group(device)[0].on_select();
  assert.equal(chosen(), "__power__");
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
