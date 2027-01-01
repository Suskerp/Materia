import test from "node:test";
import assert from "node:assert/strict";
import { actedOn, click, find, openCard, text } from "./helpers/card.js";
await import("../src/cards/glance-tile/index.js");

const day = new Date().setHours(0, 0, 0, 0);
const HOME = {
  "switch.fan": "off",
  "sensor.energy": ["1432.5", { unit_of_measurement: "kWh", device_class: "energy", state_class: "total_increasing" }],
  "sensor.temperature": ["20.4", { unit_of_measurement: "°C", device_class: "temperature" }],
  "sensor.solar_forecast": ["14.2", { unit_of_measurement: "kWh", forecast: Array.from({ length: 24 }, (_, i) => ({ datetime: new Date(day + i * 3_600_000).toISOString(), value: i })) }],
};

for (const [variant, entity, part] of [["detail", "sensor.energy", ".detail-metric"], ["forecast", "sensor.solar_forecast", ".fact"]]) {
  test(`${variant}: a tap on an extra value acts on the entity of that value`, () => {
    for (const tap_action of [undefined, { action: "more-info" }, { action: "toggle" }]) {
      const tile = openCard("glance-tile", { variant, entity, metrics: [{ entity: "switch.fan", tap_action }] }, HOME);
      const value = find(tile.drawn(), part);
      assert.ok(value.on.click, "no tap");
      click(value, tile);
      assert.equal(actedOn(tile), "switch.fan", tap_action?.action ?? "default");
    }
  });
}

test("a scale with the same ends still draws its bar", () => {
  const tile = openCard("glance-tile", { variant: "temperature", entity: "sensor.temperature", min: 20.4, max: 20.4 }, HOME);
  assert.match(find(find(tile.drawn(), ".thermo"), "i").attrs.style, /height:\d/);
});

test("a size between two sizes", () => {
  const tile = openCard("glance-tile", { variant: "plain", entity: "sensor.energy", size: 2.5 }, HOME);
  assert.doesNotMatch(find(tile.drawn(), "ha-card").attrs.style, /undefined/);
});

test("energy follows `precision`", () => {
  const value = (config) => text(find(openCard("glance-tile", { variant: "energy", entity: "sensor.today", ...config }, { "sensor.today": ["0.1734", { unit_of_measurement: "kWh" }] }).drawn(), ".big"));
  assert.equal(value({}), "0.2 kWh");
  assert.equal(value({ precision: 2 }), "0.17 kWh");
  assert.equal(value({ precision: 0 }), "0 kWh");
  assert.equal(value({ precision: 2, auto_unit: true }), "173 Wh");
});

test("a plant with a problem has a warning, and a healthy plant does not", () => {
  const tile = (moisture, config) => openCard("glance-tile", { variant: "percent", entity: "sensor.plant", ...config }, { "sensor.plant": [moisture, { device_class: "moisture", unit_of_measurement: "%" }] }).drawn();
  for (const [moisture, word, problem] of [["5", "Needs water now", true], ["15", "Water soon", true], ["40", "Optimal", false], ["92", "Overwatered", true]]) {
    const drawn = tile(moisture);
    assert.equal(!!find(drawn, ".problem"), problem, word);
    assert.equal(text(find(drawn, ".sub")), word);
    assert.equal(!!find(find(drawn, ".sub"), "ha-icon"), problem, word);
  }
  const own = tile("92", { color: "red" });
  assert.equal(find(own, ".problem"), undefined, "a configured color wins");
  assert.ok(find(find(own, ".sub"), "ha-icon"));
});

test("an almost empty battery has a warning icon and a word", () => {
  for (const variant of ["percent", "battery"]) {
    const state = (level) => find(openCard("glance-tile", { variant, entity: "sensor.b" }, { "sensor.b": [level, { device_class: "battery", unit_of_measurement: "%" }] }).drawn(), ".state");
    assert.equal(text(state("9")), "Battery low");
    assert.ok(find(state("9"), "ha-icon"));
    assert.equal(state("60"), undefined);
  }
});

test("a filled chart of a percentage runs from 0 to 100", () => {
  const yOf = (variant, unit) => {
    const card = openCard("glance-tile", { variant, entity: "sensor.b" }, { "sensor.b": ["78", { unit_of_measurement: unit }] });
    Object.defineProperty(card, "_histSeries", { value: [80, 78].map((v, i) => ({ v, t: Date.now() - (i ? 5 * 3_600_000 : 20 * 3_600_000) })) });
    const ys = [...find(card.drawn(), ".spark-stroke").attrs.d.matchAll(/ (\d+\.\d+)(?= L|$)/g)].map((m) => Number(m[1]));
    return Math.max(...ys);
  };
  assert.ok(yOf("spark", "%") < 15, "78 % is near the top of a chart of 60");
  assert.ok(yOf("spark", "W") > 50, "other units keep their own scale");
  assert.equal(yOf("sparkline", "%"), yOf("sparkline", "W"), "a line keeps its own scale");
});
