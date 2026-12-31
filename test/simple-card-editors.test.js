import test from "node:test";
import assert from "node:assert/strict";
import { highestSource, withHighestSource } from "../src/cards/level/highest.js";

const CARDS = ["alerts", "bar-select", "bars", "chips", "climate", "forecast-daily", "forecast-hourly", "heading", "humidifier", "level", "switch", "toggle-chip", "volume", "weather", "weather-hero", "weather-metric", "weather-tile"];
const ELEMENTS = ["checkbox", "clock", "pill"];

globalThis.window ??= globalThis;
for (const name of CARDS) await import(`../src/cards/${name}/editor.js`);
for (const name of ELEMENTS) await import(`../src/elements/${name}/editor.js`);

const hass = { language: "en", states: { "humidifier.a": { attributes: { target_humidity_step: 5 } } } };

/** The editor of a card, with the list of the configs that it saves. */
function open(name, config) {
  const Editor = customElements.get(name === "volume" ? "materia-volume-card-editor" : `materia-${name}-editor`);
  const editor = new Editor();
  editor.saved = [];
  editor.dispatchEvent = (event) => editor.saved.push(event.detail.config);
  editor.hass = hass;
  editor.setConfig(Object.freeze(config));
  return editor;
}
const shown = (editor) => {
  const { top, sections } = editor._sectionsMemo;
  return [...top, ...sections.flatMap((section) => section.fields)];
};
const names = (editor) => shown(editor).map((field) => field.name);

test("to open an editor saves nothing", () => {
  for (const name of [...CARDS, ...ELEMENTS]) {
    const editor = open(name, { type: `custom:materia-${name}`, entity: "sensor.a" });
    assert.ok(names(editor).length, name);
    editor._formData();
    assert.deepEqual(editor.saved, [], name);
  }
});

test("a field shows only while the option it belongs to is on", () => {
  const cases = [
    ["bar-select", { off_option: "off" }, {}, ["off_icon"]],
    ["bars", { status: "Text" }, {}, ["status_icon"]],
    ["bars", { status: "Text", status_icon: "mdi:check" }, { status: "Text" }, ["status_color"]],
    ["checkbox", { checked_entity: "sensor.a" }, {}, ["checked_values"]],
    ["chips", { entity: "select.a" }, {}, ["attribute", "multi_select"]],
    ["clock", {}, { show_seconds: false }, ["second_dot", "smooth", "second_color"]],
    ["forecast-daily", {}, { show_precipitation: false }, ["min_precipitation"]],
    ["forecast-hourly", {}, { show_header: false, show_precipitation: false }, ["name", "min_precipitation"]],
    ["level", { control_entity: "switch.a" }, {}, ["control_icon", "control_label", "control_action"]],
    ["level", { max_entity: "sensor.a" }, { max: 10 }, ["max_entity", "max_entity_factor"]],
    ["toggle-chip", {}, { variant: "switch" }, ["label_on", "label_off"]],
    ["weather", {}, { show_temperature: false }, ["temperature_entity"]],
    ["weather-hero", {}, { show_condition: false, show_feels_like: false, show_minmax: false }, ["show_icon", "feels_like_entity", "low_entity", "high_entity", "night_label", "day_label", "separator"]],
    ["weather-tile", { show_minmax: true }, {}, ["high_entity", "low_entity", "minmax_color"]],
    ["weather-tile", {}, { icon: "mdi:sun", tilt: "none" }, ["moon_entity", "mirror"]],
  ];
  for (const [name, on, off, fields] of cases) {
    const visible = names(open(name, on));
    const hidden = names(open(name, off));
    for (const field of fields) {
      assert.ok(visible.includes(field), `${name} ${field}`);
      assert.ok(!hidden.includes(field), `${name} ${field}`);
    }
  }
});

test("a field stands directly below the option it belongs to", () => {
  const below = (name, config, option, field) => {
    const list = names(open(name, config));
    assert.equal(list.indexOf(field), list.indexOf(option) + 1, `${name} ${field}`);
  };
  below("chips", { entity: "select.a" }, "entity", "attribute");
  below("forecast-hourly", {}, "show_header", "name");
  below("weather-hero", {}, "show_feels_like", "feels_like_entity");
});

test("the checkbox has one list of states, also for an old single value", () => {
  const old = { checked_entity: "sensor.a", checked_value: "done" };
  const editor = open("checkbox", old);
  assert.deepEqual(editor._formData().checked_values, ["done"]);
  editor._setField("checked_values", ["done", "ready"]);
  editor._setField("checked_values", []);
  assert.deepEqual(editor.saved, [{ checked_entity: "sensor.a", checked_values: ["done", "ready"] }, { checked_entity: "sensor.a" }]);
  assert.deepEqual(open("checkbox", { ...old, checked_values: ["a"] })._formData().checked_values, ["a"]);
});

test("the level card has one source for the highest value", () => {
  assert.equal(highestSource({}), null);
  assert.equal(highestSource({ max: 0, max_entity: "sensor.a" }), "number");
  assert.equal(highestSource({ max_entity: "sensor.a" }), "entity");

  const config = { max_entity: "sensor.a", max_entity_factor: 0.01 };
  const number = withHighestSource(config, "number");
  assert.deepEqual(number.config, {});
  assert.deepEqual(withHighestSource({ max: 5 }, "entity", number.kept), { config, kept: { ...config, max: 5 } });
  assert.deepEqual(withHighestSource({ max: 5, ...config }, "entity").config, config);
});

test("the choice of a source without a value saves nothing", () => {
  const editor = open("level", { entity: "number.a" });
  editor._chooseHighest("entity");
  assert.ok(names(editor).includes("max_entity"));
  assert.deepEqual(editor.saved, []);
});

test("the humidifier shows the step that the card uses", () => {
  assert.equal(open("humidifier", { entity: "humidifier.a" })._formData().step, 5);
  assert.equal(open("humidifier", { entity: "humidifier.a", step: 2 })._formData().step, 2);
  assert.equal(open("humidifier", {})._formData().step, 1);
});

test("weather-metric has a size for each value, and a unit where the card uses it", () => {
  for (const metric of ["wind", "uv", "aqi", "pollen", "precipitation", "sun", "visibility", "humidity", "pressure"]) {
    const list = names(open("weather-metric", { metric }));
    assert.ok(list.includes("size"), metric);
    assert.equal(list.includes("unit"), ["wind", "precipitation", "visibility", "pressure"].includes(metric), metric);
  }
});

test("a new chip has no name yet", () => {
  const editor = open("chips", { chips: [{}] });
  const nameOf = shown(editor).find((field) => field.name === "chips").render([{}]).values.filter((value) => typeof value === "function")[0];
  assert.equal(nameOf({ label: "Day" }), "Day");
  assert.equal(nameOf("Day"), "Day");
  assert.equal(nameOf({}), "");
});

test("the clock editor shows the old name of the cookie face", () => {
  assert.equal(open("clock", { squiggle: true })._formData().cookie, true);
  assert.equal(open("clock", { squiggle: true, cookie: false })._formData().cookie, false);
});

test("another weather metric removes the unit and the scale", () => {
  const editor = open("weather-metric", { metric: "pressure", entity: "weather.a", unit: "kn", min: 900, max: 1050, name: "Air" });
  editor._setField("metric", "pollen");
  assert.deepEqual(editor.saved.at(-1), { metric: "pollen", entity: "weather.a", name: "Air" });
});
