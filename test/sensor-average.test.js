import assert from "node:assert/strict";
import test from "node:test";
import { sensorAverage, sensorIds } from "../src/utils/sensor-average.js";

const hass = { states: {
  "sensor.living": { state: "21.4" },
  "sensor.bath": { state: "23.1" },
  "sensor.bed": { state: "18" },
  "sensor.dead": { state: "unavailable" },
  "sensor.empty": { state: "" },
} };

test("one sensor or a list, as a list", () => {
  assert.deepEqual(sensorIds("sensor.a"), ["sensor.a"]);
  assert.deepEqual(sensorIds(["sensor.a", "", "sensor.b"]), ["sensor.a", "sensor.b"]);
  assert.deepEqual(sensorIds(undefined), []);
  assert.deepEqual(sensorIds(""), []);
});

test("a single sensor reads as itself", () => {
  assert.equal(sensorAverage(hass, "sensor.living"), 21.4);
  assert.equal(sensorAverage(hass, ["sensor.bed"]), 18);
});

test("several sensors give their average, to one decimal", () => {
  assert.equal(sensorAverage(hass, ["sensor.living", "sensor.bath"]), 22.3);
  assert.equal(sensorAverage(hass, ["sensor.living", "sensor.bath", "sensor.bed"]), 20.8);
});

test("a sensor without a reading is left out, not counted as zero", () => {
  assert.equal(sensorAverage(hass, ["sensor.living", "sensor.dead", "sensor.empty", "sensor.gone"]), 21.4);
  assert.equal(sensorAverage(hass, ["sensor.dead", "sensor.gone"]), null);
  assert.equal(sensorAverage(hass, undefined), null);
});
