import test from "node:test";
import assert from "node:assert/strict";
import { findAll, openCard, text } from "./helpers/card.js";
await import("../src/cards/level/index.js");

const draw = (config, states) => {
  const drawn = openCard("level", config, states).drawn();
  const slider = findAll(drawn, "materia-slider")[0];
  return { text: text(drawn), value: slider.props.value, disabled: "disabled" in slider.attrs };
};

test("a number without a value shows a word, not 0", () => {
  for (const state of ["unavailable", "unknown"]) {
    const { text, disabled } = draw({ entity: "number.limit" }, { "number.limit": [state, { min: 0, max: 32, step: 1 }] });
    assert.match(text, /Unavailable/, state);
    assert.equal(disabled, true, state);
  }
});

test("a player that is off has no volume, and its button still works", () => {
  const states = { "media_player.tv": ["off", {}], "switch.tv": ["off", {}] };
  const { text, disabled } = draw({ entity: "media_player.tv", control_entity: "switch.tv" }, states);
  assert.equal(disabled, true);
  assert.doesNotMatch(text, /Unavailable/);
});

test("a level of 0 stays 0", () => {
  const { value, disabled } = draw({ entity: "number.limit" }, { "number.limit": ["0", { min: 0, max: 32, step: 1 }] });
  assert.equal(value, 0);
  assert.equal(disabled, false);
});

test("parts of a minute show as minutes and seconds", () => {
  const shown = (state, step, unit) => draw({ entity: "number.timer" }, { "number.timer": [state, { min: 0, max: 10, step, unit_of_measurement: unit }] }).text;
  assert.match(shown("2.5", 0.5, "min"), /2:30/);
  assert.match(shown("2", 0.5, "min"), /2:00/);
  assert.doesNotMatch(shown("2", 1, "min"), /2:00/);
  assert.match(shown("2.5", 0.5, "bar"), /2\.5/);
});

test("a range has two handles, each with its own entity and limits", () => {
  const limits = { "number.low": ["10", { min: 0, max: 20, step: 1, unit_of_measurement: "%" }], "number.high": ["80", { min: 80, max: 100, step: 1, unit_of_measurement: "%" }] };
  const config = { entity: "number.low", high_entity: "number.high", label: "Limits", low_label: "Stop at", high_label: "Charge to" };
  const drawn = openCard("level", config, limits).drawn();
  const slider = findAll(drawn, "materia-slider")[0];
  assert.deepEqual([slider.props.min, slider.props.max, slider.props.value, slider.props.high], [0, 100, 10, 80]);
  assert.deepEqual(slider.props.limits, { lowMax: 20, highMin: 80 });
  assert.match(text(drawn), /Limits.*Stop at.*10.*Charge to.*80/s);
});

test("the second handle sets the second entity", () => {
  const card = openCard("level", { entity: "number.low", high_entity: "number.high" }, { "number.low": ["10", { min: 0, max: 20 }], "number.high": ["80", { min: 80, max: 100 }] });
  card._fireHaptic = () => {};
  const event = (detail) => ({ stopPropagation() {}, detail });
  card._onCommit(event({ value: 90, high: true }));
  card._onCommit(event({ value: 15 }));
  clearTimeout(card._highTimer);
  clearTimeout(card._optimisticTimer);
  assert.deepEqual(card.calls.map(({ service, data }) => [service, data]), [
    ["number.set_value", { entity_id: "number.high", value: 90 }],
    ["number.set_value", { entity_id: "number.low", value: 15 }],
  ]);
});
