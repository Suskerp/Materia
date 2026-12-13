import assert from "node:assert/strict";
import test from "node:test";
import { inputValue, serviceData, shortValue, CLEARED_DATETIME } from "../src/cards/time-input/model.js";

test("inputValue maps input_datetime states to native input values", () => {
  assert.equal(inputValue("2026-11-14 18:30:00", "datetime"), "2026-11-14T18:30");
  assert.equal(inputValue("2026-11-14", "date"), "2026-11-14");
  assert.equal(inputValue("22:00:00", "time"), "22:00");
  assert.equal(inputValue("2026-11-14 18:30:00", "time"), "18:30");
  assert.equal(inputValue("unknown", "datetime"), "");
});

test("serviceData builds set_datetime data per kind", () => {
  assert.deepEqual(serviceData("2026-11-14T18:30", "datetime"), { datetime: "2026-11-14 18:30:00" });
  assert.deepEqual(serviceData("2026-11-14", "date"), { date: "2026-11-14" });
  assert.deepEqual(serviceData("22:00", "time"), { time: "22:00:00" });
  assert.equal(serviceData("", "datetime"), null);
});

test("clearing writes a fixed moment far in the past", () => {
  assert.equal(CLEARED_DATETIME, "2000-01-01 00:00:00");
  assert.ok(new Date(CLEARED_DATETIME.replace(" ", "T")).getTime() < Date.now());
});

test("shortValue shows dd/mm and the time, with the year only when it differs", () => {
  assert.equal(shortValue("2026-12-18T20:30", "datetime", 2026), "18/12 20:30");
  assert.equal(shortValue("2027-01-03T08:05", "datetime", 2026), "03/01/27 08:05");
  assert.equal(shortValue("2026-12-18", "date", 2026), "18/12");
  assert.equal(shortValue("22:00", "time", 2026), "");
  assert.equal(shortValue("", "datetime", 2026), "");
});
