import test from "node:test";
import assert from "node:assert/strict";
import { click, find, findAll, openCard, text } from "./helpers/card.js";
await import("../src/cards/climate/index.js");

const LIMITS = { min_temp: 7, max_temp: 30 };
const plus = (card) => click(findAll(card.drawn(), ".btn").find((button) => /mdi:plus/.test(find(button, "ha-icon").attrs.icon ?? find(button, "ha-icon").props.icon)));

test("each step of half a degree shows", () => {
  const card = openCard("climate", { entity: "climate.living" }, { "climate.living": ["heat", { ...LIMITS, temperature: 21 }] });
  const seen = [text(find(card.drawn(), ".temp"))];
  for (let i = 0; i < 2; i++) {
    plus(card);
    seen.push(text(find(card.drawn(), ".temp")));
  }
  clearTimeout(card._optimisticTimer);
  assert.equal(new Set(seen).size, 3, seen.join(", "));
  assert.deepEqual(card.calls.map((call) => call.data.temperature), [21.5, 22]);
});

test("two targets move together, also with a step of zero", () => {
  const card = openCard("climate", { entity: "climate.living", step: 0 }, { "climate.living": ["heat_cool", { ...LIMITS, temperature: null, target_temp_low: 19, target_temp_high: 24 }] });
  assert.match(text(find(card.drawn(), ".temp")), /19.*24/);
  plus(card);
  clearTimeout(card._optimisticTimer);
  assert.deepEqual(card.calls[0]?.data, { entity_id: "climate.living", target_temp_low: 19.5, target_temp_high: 24.5 });
});

test("an outdoor sensor that does not answer shows no value", () => {
  const card = openCard("climate", { entity: "climate.living", outdoor_temp_entity: "sensor.out" }, { "climate.living": ["heat", { ...LIMITS, temperature: 21 }], "sensor.out": "unavailable" });
  assert.doesNotMatch(text(card.drawn()), /unavailable/);
});
