import test from "node:test";
import assert from "node:assert/strict";
import { find, findAll, openCard, text } from "./helpers/card.js";
import { inUnit, weatherBars } from "../src/cards/glance-tile/model.js";
await import("../src/cards/glance-tile/index.js");

const HOUR = 3_600_000;
const now = new Date(2026, 5, 1, 10, 20).getTime();
const hours = (rows, from = now) => rows.map((row, i) => ({ datetime: new Date(from - 20 * 60_000 + i * HOUR).toISOString(), ...row }));
const values = ({ bars }) => bars.map((bar) => Math.round(bar.v * 10) / 10);

test("the dew point comes from the service, or from the temperature and the humidity", () => {
  const list = hours([{ temperature: 20, humidity: 50 }, { temperature: 20, humidity: 50, dew_point: 3 }, { temperature: 20 }, { temperature: 10, humidity: 100 }]);
  assert.deepEqual(values(weatherBars(list, { key: "dew_point", unit: "°C", now })), [9.3, 3, 10]);
  assert.deepEqual(values(weatherBars(hours([{ temperature: 68, humidity: 50 }]), { key: "dew_point", unit: "°F", now })), [48.7]);
});

test("the bars start at the hour of now and go as far as `hours`", () => {
  const list = hours(Array.from({ length: 30 }, (_, i) => ({ temperature: i })), now - 2 * HOUR);
  assert.deepEqual(values(weatherBars(list, { hours: 3, now })), [2, 3, 4]);
});

test("with a sensor to compare, a bar is never below zero and the highest hour is the best", () => {
  const list = hours([{ temperature: 12 }, { temperature: 5 }, { temperature: 2 }, { temperature: 4 }]);
  const seen = weatherBars(list, { unit: "°C", compare: 9, now });
  assert.deepEqual(values(seen), [0, 4, 7, 5]);
  assert.equal(seen.best, seen.bars[2]);
  assert.equal(weatherBars(list, { unit: "°C", compare: 1, now }).best, null, "no hour is good");
  assert.deepEqual(values(weatherBars(list, { unit: "°C", compare: 50, compareUnit: "°F", now })).map(Math.round), [0, 9, 14, 11]);
  assert.equal(inUnit(10, "km/h", "m/s"), 10);
});

const tile = (forecast, config, home) => {
  const card = openCard("glance-tile", { variant: "forecast", entity: "weather.home", forecast_key: "dew_point", compare_entity: "sensor.dew", ...config }, {
    "weather.home": ["cloudy", { temperature_unit: "°C" }],
    "sensor.dew": ["10", { unit_of_measurement: "°C" }],
    ...home,
  });
  card._hourly.list = forecast;
  return card;
};
const soon = (rows) => hours(rows, Math.floor(Date.now() / HOUR) * HOUR + 20 * 60_000);

test("the tile names the best hour, and a tapped hour takes its place", () => {
  const card = tile(soon([{ dew_point: 8 }, { dew_point: 3 }, { dew_point: 6 }]));
  const drawn = card.drawn();
  assert.match(text(find(drawn, ".row-reading")), /^\d\d:\d\d 7 °C$/);
  assert.deepEqual(findAll(drawn, "b").map((bar) => bar.attrs.style), ["height:0.0%", "height:100.0%", "height:0.0%"]);
  findAll(drawn, "button")[2].on.click.call(card, { stopPropagation() {} });
  clearTimeout(card._pickedHourTimer);
  assert.match(text(find(card.drawn(), ".row-reading")), /4 °C$/);
});

test("without a forecast, a humidity or a sensor, the tile says so and keeps its parts", () => {
  const empty = [
    tile([]),
    tile(soon([{ temperature: 10 }])),
    tile(soon([{ dew_point: 3 }]), {}, { "sensor.dew": "unavailable" }),
    tile(null, {}, { "weather.home": "unavailable" }),
  ];
  for (const card of empty) {
    const drawn = card.drawn();
    assert.equal(text(find(drawn, ".empty")), "No data available");
    assert.equal(findAll(drawn, ".axis-labels").length, 1);
    assert.ok(find(drawn, ".row-head"));
  }
});
