import test from "node:test";
import assert from "node:assert/strict";
import { find, findAll, openCard, text } from "./helpers/card.js";
await import("../src/cards/hero/index.js");

const ROBOT = { status_entity: "sensor.status", room_entity: "sensor.room", progress_entity: "sensor.progress", battery_entity: "sensor.battery", cleaning_time_entity: "sensor.time", error_entity: "sensor.error", clean_water_entity: "binary_sensor.water" };
const robot = (state, more = {}, config = {}) =>
  openCard("hero", { entity: "vacuum.robot", ...ROBOT, ...config }, {
    "vacuum.robot": [state, { supported_features: 4 | 8 | 16 | 8192 }],
    "sensor.status": state,
    "sensor.room": "kitchen",
    "sensor.progress": ["50", { unit_of_measurement: "%" }],
    "sensor.battery": ["80", { unit_of_measurement: "%" }],
    "sensor.time": ["20", { unit_of_measurement: "min" }],
    "sensor.error": "none",
    "binary_sensor.water": "off",
    ...more,
  }).drawn();
const actions = (card) => findAll(card, "materia-button").map((button) => button.props.config.tap_action.perform_action);

test("a vacuum that cleans shows the room, the time left, the progress and its buttons", () => {
  const card = robot("cleaning", {}, { secondary: "Vac + mop" });
  assert.equal(text(find(card, ".title")), "Kitchen");
  assert.equal(text(find(card, ".secondary")), "Vac + mop, 20 min left");
  assert.equal(text(find(card, ".extra")), "80%", "the number is the level of the shape");
  assert.equal(find(card, ".wave").attrs["aria-valuenow"], "50");
  assert.deepEqual(actions(card), ["vacuum.pause", "vacuum.stop", "vacuum.return_to_base"]);
});

test("a vacuum in its dock shows the battery and one button to start", () => {
  const card = robot("docked");
  assert.equal(text(find(card, ".extra")), "80%");
  assert.match(find(card, ".liquid").attrs.style, /translateY\(16%\)/);
  assert.equal(find(card, ".wave"), undefined);
  assert.deepEqual(actions(card), ["vacuum.start"]);
  assert.deepEqual(actions(robot("docked", {}, { show_controls: false })), []);
});

test("a paused vacuum can go on, stop or go to its dock", () => {
  assert.deepEqual(actions(robot("paused")), ["vacuum.start", "vacuum.stop", "vacuum.return_to_base"]);
});

test("a fault colors the card and says what to do, a note is a row", () => {
  const fault = robot("error", { "sensor.error": "wheels_jammed" });
  assert.match(find(fault, ".hero").attrs.class, /fault/);
  assert.equal(find(fault, ".note"), undefined);
  assert.doesNotMatch(text(find(fault, ".secondary")), /Vacuum error/);
  const note = robot("docked", { "binary_sensor.water": "on" });
  assert.doesNotMatch(find(note, ".hero").attrs.class, /fault/);
  assert.ok(text(find(note, ".note")));
});

test("another device shows a line for its progress", () => {
  const card = openCard("hero", { entity: "switch.washer", progress_entity: "sensor.done" }, { "switch.washer": "on", "sensor.done": "60" }).drawn();
  assert.equal(find(card, ".wave").attrs["aria-valuenow"], "60");
  assert.deepEqual(actions(card), []);
});

test("a countdown runs from the change of the entity, also when the ring is short", () => {
  const card = openCard("hero", { entity: "binary_sensor.bell", variant: "plain", countdown: 40 }, { "binary_sensor.bell": "on" });
  const bell = card.hass.states["binary_sensor.bell"];
  const ago = (seconds) => new Date(Date.now() - seconds * 1000).toISOString();
  bell.last_changed = ago(9.5);
  const shown = () => text(find(card.drawn(), ".extra"));
  assert.equal(shown(), "31 s");
  bell.state = "off";
  bell.last_changed = ago(8);
  assert.equal(shown(), "31 s");
  assert.equal(find(card.drawn(), ".bar").attrs["aria-valuenow"], "78");
  card._countdownFrom = null;
  bell.last_changed = ago(60);
  const late = card.drawn();
  assert.equal(find(late, ".extra"), undefined);
  assert.equal(find(late, ".bar").attrs["aria-valuenow"], "0");
  card.disconnectedCallback();
});

test("a plain card has a small icon, and a part for each card inside", () => {
  const card = openCard("hero", { entity: "binary_sensor.bell", variant: "plain", size: "large", icon: "mdi:bell" }, { "binary_sensor.bell": "on" });
  card._cards = [{}, {}];
  const drawn = card.drawn();
  assert.equal(find(drawn, ".shape"), undefined);
  assert.equal(findAll(drawn, ".part").length, 2);
  assert.doesNotMatch(find(drawn, ".hero").attrs.class, /large/);
});

test("without a shape, the level is a bar with the state below it", () => {
  const level = (value, more) =>
    openCard("hero", { entity: "binary_sensor.car", variant: "plain", secondary: "Charging", level_entity: "sensor.level" }, { "binary_sensor.car": "off", "sensor.level": [value, more] }).drawn();
  assert.match(text(find(level("60", {}), ".extra")), /^60\s?%$/);
  assert.match(find(level("60", { device_class: "battery" }), ".level-bar").attrs.class, /battery/);
  assert.match(find(level("15", { device_class: "battery" }), ".level-bar").attrs.class, /low/);
  assert.equal(text(find(level("60", {}), ".secondary")), "Charging");
});

test("a level fills the shape, and turns red when it is low", () => {
  const level = (value, config = {}, more = {}) =>
    openCard("hero", { entity: "binary_sensor.car", level_entity: "sensor.level", ...config }, { "binary_sensor.car": "off", "sensor.level": [value, more] }).drawn();
  assert.equal(text(find(level("60"), ".extra")), "60%");
  assert.ok(!/low/.test(find(level("5"), ".tank").attrs.class), "a tank has no limit of its own");
  assert.match(find(level("5", { level_low: 10 }), ".tank").attrs.class, /low/);
  assert.match(find(level("15", {}, { device_class: "battery" }), ".tank").attrs.class, /low/);
  assert.equal(find(level("unknown"), ".tank"), undefined);
  assert.equal(text(find(level("60", { value: "3 h" }), ".extra")), "3 h");
});

test("an arrow shows only when the card opens a page or a panel", () => {
  const arrow = (tap_action) =>
    find(openCard("hero", { entity: "switch.washer", ...(tap_action && { tap_action }) }, { "switch.washer": "on" }).drawn(), ".chevron");
  assert.ok(arrow({ action: "navigate", navigation_path: "/lovelace/laundry" }));
  assert.ok(arrow({ action: "materia-panel", cards: [] }));
  assert.equal(arrow(), undefined);
  assert.equal(arrow({ action: "toggle" }), undefined);
});
