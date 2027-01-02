import test from "node:test";
import assert from "node:assert/strict";
import { actedOn, click, find, findAll, openCard, text } from "./helpers/card.js";
for (const path of ["cards/weather", "cards/weather-tile", "cards/weather-hero", "cards/card", "cards/weather-metric", "cards/forecast-daily", "elements/pill"]) await import(`../src/${path}/index.js`);

// The element that materia-card draws for `variant: weather`. It gets its config as a property.
customElements.get("materia-card-weather").prototype.setConfig = function (config) {
  this.config = config;
};

const WEATHER = { temperature: 18, humidity: 64, pressure: 1012, wind_speed: 14, wind_bearing: 220, temperature_unit: "°C", wind_speed_unit: "km/h", supported_features: 3 };
const open = (name, config, home, more) => openCard(name, { entity: "weather.home", ...config }, { "weather.home": ["partlycloudy", WEATHER], ...home }, more);

for (const [name, state] of [["weather", "unavailable"], ["weather", "unknown"], ["weather-tile", "unavailable"], ["weather-tile", "unknown"], ["weather-hero", "unknown"], ["card-weather", "unknown"]]) {
  test(`${name}: a sensor that is ${state} gives the value of the weather entity`, () => {
    const shown = text(open(name, { temperature_entity: "sensor.a", humidity_entity: "sensor.a" }, { "sensor.a": state }).drawn());
    assert.match(shown, /18\s*°/);
    assert.ok(!shown.includes(state), shown);
  });
}

test("the wind uses the direction of the weather entity when the sensor has none", () => {
  const shown = (state) => text(open("weather-metric", { metric: "wind", bearing_entity: "sensor.a" }, { "sensor.a": state }).drawn());
  assert.deepEqual(["unavailable", "unknown"].map((state) => /SW/.test(shown(state))), [true, true]);
});

test("the values leave out a sensor that is unknown", () => {
  const shown = text(open("card-weather", { hide_quiet: false, metrics: [{ type: "sensor", entity: "sensor.a" }, { type: "pollen", entities: ["sensor.a"] }] }, { "sensor.a": "unknown" }).drawn());
  assert.ok(!shown.includes("unknown") && !shown.includes("Pollen"), shown);
});

test("sleet has an icon", () => {
  const icon = find(open("weather", {}, { "weather.home": ["snowy-rainy", WEATHER] }).drawn(), "ha-icon");
  assert.equal(icon.attrs.icon ?? icon.props.icon, "mdi:weather-snowy-rainy");
});

for (const name of ["weather", "pill"]) {
  test(`${name}: an entity that does not answer has a text in the user's language`, () => {
    const card = open(name, {}, { "weather.home": ["unavailable", {}] }, { language: "nl", locale: { language: "nl" } });
    assert.match(text(card.drawn()), /Niet beschikbaar/);
  });
}

const metric = (config, value, unit, more) => open("weather-metric", { sensor: "sensor.a", ...config }, { "sensor.a": [String(value), { unit_of_measurement: unit }] }, more);

for (const [name, value, unit] of [["visibility", 6.2, "mi"], ["pressure", 29.9, "inHg"], ["precipitation", 0.4, "in"]]) {
  test(`the ${name} shows the unit of its sensor`, () => {
    const shown = text(metric({ metric: name }, value, unit).drawn());
    assert.ok(shown.includes(value) && shown.split(" ").includes(unit), shown);
  });
}

test("the same pressure fills the same part of the gauge in each unit", () => {
  const arcs = [[1000, "hPa"], [1000, "mbar"], [100, "kPa"], [750.062, "mmHg"]].map(([value, unit]) => find(metric({ metric: "pressure", entity: undefined }, value, unit).drawn(), ".gauge-fill")?.attrs.d);
  assert.ok(arcs[0]);
  assert.equal(new Set(arcs).size, 1);
});

test("a chosen More info opens the sensor of the value", () => {
  const opened = [{ entity: undefined }, {}].map((config) => {
    const card = metric({ metric: "humidity", ...config, tap_action: { action: "more-info" } }, 58, "%");
    click(find(card.drawn(), "ha-card"), card);
    return actedOn(card);
  });
  assert.deepEqual(opened, ["sensor.a", "sensor.a"]);
});

for (const [name, card] of [["weather-tile", open("weather-tile", { size: 2.5 })], ["weather-metric", metric({ metric: "pressure", size: 2.5 }, 1000, "hPa")]]) {
  test(`${name}: a size between two sizes`, () => {
    const { style } = [find(card.drawn(), "ha-card"), ...findAll(card.drawn(), "div")].map((node) => node.attrs).find((attrs) => /-size:/.test(attrs.style));
    assert.doesNotMatch(style, /-size:\s*(undefined|;)/);
  });
}

test("the daily forecast tells which day is selected", () => {
  const card = openCard("forecast-daily", { entity: "weather.home" }, { "weather.home": "sunny" });
  card._forecast = [1, 2, 3].map((day) => ({ datetime: `2026-01-0${day}T12:00:00Z`, temperature: 5, templow: 1, condition: "sunny" }));
  card._selected = 1;
  assert.deepEqual(findAll(card.drawn(), ".pill").map((pill) => pill.attrs["aria-pressed"]), ["false", "true", "false"]);
});
