import assert from "node:assert/strict";
import test from "node:test";
import { autoUnit } from "../src/utils/units.js";

const show = (v, u) => {
  const { factor, unit } = autoUnit(v, u);
  return [Number((v * factor).toFixed(6)), unit];
};

test("energy and power take the unit that fits the number", () => {
  assert.deepEqual(show(0.45, "kWh"), [450, "Wh"]);
  assert.deepEqual(show(2.6, "kWh"), [2.6, "kWh"]);
  assert.deepEqual(show(3400, "W"), [3.4, "kW"]);
  assert.deepEqual(show(99, "W"), [99, "W"]);
  assert.deepEqual(show(1500, "Wh"), [1.5, "kWh"]);
  assert.deepEqual(show(-0.2, "kW"), [-200, "W"]);
});

test("the switch happens on the rounded number", () => {
  assert.equal(autoUnit(0.9994, "kWh").unit, "Wh");
  assert.equal(autoUnit(0.9996, "kWh").unit, "kWh");
  assert.equal(autoUnit(1, "kWh").unit, "kWh");
});

test("zero, no reading and other units stay as they are", () => {
  assert.deepEqual(autoUnit(0, "kWh"), { factor: 1, unit: "kWh", small: false });
  assert.deepEqual(autoUnit(null, "kWh"), { factor: 1, unit: "kWh", small: false });
  assert.deepEqual(autoUnit(0.2, "€/kWh"), { factor: 1, unit: "€/kWh", small: false });
  assert.deepEqual(autoUnit(0.2, undefined), { factor: 1, unit: "", small: false });
});
