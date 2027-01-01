import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { configuredMetrics } from "../src/cards/glance-tile/model.js";
import { LOOKS, automaticRange, looksFor, lookPicture, textOption, usesAccent, usesNumberOption } from "../src/cards/glance-tile/looks.js";
import { EDITOR_STRINGS } from "../src/utils/i18n-editor.js";

globalThis.window ??= globalThis;
await import("../src/cards/glance-tile/editor.js");

const entity = (entity_id, state, attributes = {}) => ({ entity_id, state, attributes });
const all = LOOKS.flatMap((group) => group.looks);

test("the editor offers each look of the card, with a name and a picture", () => {
  const card = readFileSync(new URL("../src/cards/glance-tile/index.js", import.meta.url), "utf8");
  const bodies = card.slice(card.indexOf("const bodies = {"), card.indexOf("// A variant typo"));
  const variants = [...bodies.matchAll(/^\s+(\w+): \(\) =>/gm)].map((match) => match[1]);
  assert.deepEqual([...all].sort(), variants.sort());
  for (const look of all) {
    assert.ok(EDITOR_STRINGS[`ed_look_${look}`], look);
    assert.ok(lookPicture(look).values[0], look);
  }
});

test("the editor first shows the looks that fit the entity", () => {
  const temperature = looksFor(entity("sensor.a", "21", { unit_of_measurement: "°C" }));
  assert.ok(temperature.includes("temperature") && temperature.includes("scale"));
  assert.ok(!temperature.includes("percent") && !temperature.includes("binary"));
  assert.deepEqual(looksFor(entity("binary_sensor.a", "on")), ["binary", "plain"]);
  assert.deepEqual(looksFor(entity("vacuum.a", "docked")), ["vacuum", "plain"]);
  assert.ok(looksFor(entity("sensor.a", "unavailable", { unit_of_measurement: "%" })).includes("percent"));
  assert.ok(looksFor(entity("sensor.a", "4", { detail: [{ period_start: "2026-01-01T10:00:00Z", pv_estimate: 2 }] })).includes("forecast"));
  assert.deepEqual(looksFor(undefined), all);
});

test("the scale shows the numbers that the card uses by itself", () => {
  assert.deepEqual(automaticRange("temperature", entity("sensor.a", "70", { unit_of_measurement: "°F" })), { min: 50, max: 86 });
  assert.deepEqual(automaticRange("bar", entity("sensor.a", "5", { unit_of_measurement: "%" })), { min: 0, max: 100 });
  assert.deepEqual(automaticRange("bar", entity("number.a", "5", { min: 2, max: 9 })), { min: 2, max: 9 });
  assert.deepEqual(automaticRange("bar", entity("sensor.a", "5")), { min: 0, max: null });
  assert.equal(automaticRange("power", entity("sensor.a", "5", { unit_of_measurement: "W" })).max, 3000);
});

test("the text field edits the option that the card shows", () => {
  assert.equal(textOption("bar", {}), "caption");
  assert.equal(textOption("bar", { label: "a", caption: "b" }), "label");
  assert.equal(textOption("spark", { label: "a", caption: "b" }), "caption");
  assert.equal(textOption("spark", { label: "a" }), "label");
  assert.equal(textOption("percent", { caption: "b" }), "label");
  assert.equal(textOption("detail", { label: "a" }), null);
  assert.equal(textOption("vacuum", { label: "a" }), null);
});

test("the editor offers a field only when the look uses it", () => {
  const percent = (device_class) => usesAccent("percent", entity("sensor.a", "5", { device_class }));
  assert.deepEqual(all.filter((look) => !usesAccent(look)).sort(), ["battery", "plain", "scale", "temperature"]);
  assert.deepEqual([percent("humidity"), percent("power_factor")], [false, true]);
  assert.equal(usesNumberOption("precision", { variant: "bar" }), true);
  assert.equal(usesNumberOption("precision", { variant: "events", caption: "{unit}" }), false);
  assert.equal(usesNumberOption("precision", { variant: "events", caption: "{summary_delta}" }), true);
  assert.equal(usesNumberOption("unit", { variant: "progress_summary", footer: "{max} {unit}" }), true);
});

test("extra values come from the list or from the older options", () => {
  assert.deepEqual(configuredMetrics({ metrics: [{ entity: "sensor.a" }], metric_1_entity: "sensor.b" }), [{ entity: "sensor.a" }]);
  assert.deepEqual(configuredMetrics({ metric_2_entity: "sensor.b", metric_2_label: "B" }).map(({ entity: id, label }) => [id, label]), [["sensor.b", "B"]]);
  assert.deepEqual(configuredMetrics({}), []);
});

for (const [variant, state, config, hidden, shown] of [
  ["vacuum", entity("vacuum.a", "docked"), {}, ["label"], ["accent"]],
  ["battery", entity("sensor.a", "76", { device_class: "battery" }), {}, ["accent"], ["label", "icon"]],
  ["percent", entity("sensor.a", "58", { device_class: "humidity" }), {}, ["accent"], ["label"]],
  ["energy", entity("sensor.a", "5"), {}, [], ["precision", "label"]],
  ["events", entity("sensor.a", "5"), {}, ["icon", "show_icon", "unit", "precision"], ["accent", "size"]],
  ["events", entity("sensor.a", "5"), { caption: "{value} {unit}" }, ["icon"], ["unit", "precision"]],
]) {
  test(`the editor of the look "${variant}"${config.caption ? " with a caption" : ""} hides ${hidden.join(", ")}`, () => {
    const editor = new (customElements.get("materia-glance-tile-editor"))();
    editor.hass = { language: "en", states: { [state.entity_id]: state } };
    editor.setConfig({ variant, entity: state.entity_id, ...config });
    const { top, sections } = editor._sectionsMemo;
    const names = [...top, ...sections.flatMap((section) => section.fields)].flatMap((field) => field.pair ?? [field]).map((field) => field.name);
    assert.deepEqual(hidden.filter((name) => names.includes(name)), []);
    assert.deepEqual(shown.filter((name) => !names.includes(name)), []);
  });
}
