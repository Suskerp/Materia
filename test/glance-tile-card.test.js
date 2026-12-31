import test from "node:test";
import assert from "node:assert/strict";
import { actedOn, click, find, openCard } from "./helpers/card.js";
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
