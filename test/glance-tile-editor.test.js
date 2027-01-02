import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { configuredMetrics } from "../src/cards/glance-tile/model.js";
import { chartEntities, currentLook } from "../src/cards/glance-tile/chart-model.js";
import { LOOKS, automaticRange, looksFor, lookPicture, textOption, usesAccent, usesColors, usesNumberOption } from "../src/cards/glance-tile/looks.js";
import { EDITOR_STRINGS } from "../src/utils/i18n-editor.js";

globalThis.window ??= globalThis;
const { settled } = await import("../src/cards/glance-tile/editor.js");

const entity = (entity_id, state, attributes = {}) => ({ entity_id, state, attributes });
const all = LOOKS.flatMap((group) => group.looks);

test("the editor offers each look of the card, with a name and a picture", () => {
  const card = readFileSync(new URL("../src/cards/glance-tile/index.js", import.meta.url), "utf8");
  const bodies = card.slice(card.indexOf("const bodies = {"), card.indexOf("// A variant typo"));
  const variants = [...bodies.matchAll(/^\s+(\w+): \(\) =>/gm)].map((match) => match[1]);
  assert.deepEqual(variants.filter((variant) => !all.includes(variant)), ["power"], "an older name of the look ladder");
  assert.deepEqual(all.filter((look) => !variants.includes(look)), []);
  for (const look of all) {
    assert.ok(EDITOR_STRINGS[`ed_look_${look}`], look);
    assert.ok(lookPicture(look).values[0], look);
  }
});

test("the editor first shows the looks that fit the entity", () => {
  const temperature = looksFor(entity("sensor.a", "21", { unit_of_measurement: "°C" }));
  assert.ok(temperature.includes("upright") && temperature.includes("scale"));
  assert.ok(!temperature.includes("percent") && !temperature.includes("binary"));
  assert.deepEqual(looksFor(entity("binary_sensor.a", "on")), ["plain", "binary", "timeline"]);
  assert.deepEqual(looksFor(entity("vacuum.a", "docked")), ["plain", "vacuum", "timeline"]);
  assert.ok(looksFor(entity("sensor.a", "unavailable", { unit_of_measurement: "%" })).includes("percent"));
  assert.ok(looksFor(entity("sensor.a", "4", { detail: [{ period_start: "2026-01-01T10:00:00Z", pv_estimate: 2 }] })).includes("forecast"));
  assert.deepEqual(looksFor(undefined), all);
});

test("the scale shows the numbers that the card uses by itself", () => {
  assert.deepEqual(automaticRange("upright", entity("sensor.a", "70", { unit_of_measurement: "°F" })), { min: 50, max: 86 });
  assert.deepEqual(automaticRange("bar", entity("sensor.a", "5", { unit_of_measurement: "%" })), { min: 0, max: 100 });
  assert.deepEqual(automaticRange("bar", entity("number.a", "5", { min: 2, max: 9 })), { min: 2, max: 9 });
  assert.deepEqual(automaticRange("bar", entity("sensor.a", "5")), { min: 0, max: null });
  assert.equal(automaticRange("ladder", entity("sensor.a", "5", { unit_of_measurement: "W" })).max, 3000);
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
  const percent = (device_class) => usesColors("percent", entity("sensor.a", "5", { device_class }));
  assert.deepEqual(all.filter((look) => !usesAccent(look) && !usesColors(look)).sort(), ["columns", "lines", "plain", "scale", "timeline"]);
  assert.deepEqual([percent("humidity"), percent("power_factor")], [false, true]);
  assert.equal(usesNumberOption("precision", { variant: "bar" }), true);
  assert.equal(usesNumberOption("precision", { variant: "weekbars", show_value: false, caption: "{unit}" }), false);
  assert.equal(usesNumberOption("precision", { variant: "weekbars", show_value: false, caption: "{summary_delta}" }), true);
  assert.equal(usesNumberOption("unit", { variant: "progress_summary", footer: "{max} {unit}" }), true);
});

test("extra values come from the list or from the older options", () => {
  assert.deepEqual(configuredMetrics({ metrics: [{ entity: "sensor.a" }], metric_1_entity: "sensor.b" }), [{ entity: "sensor.a" }]);
  assert.deepEqual(configuredMetrics({ metric_2_entity: "sensor.b", metric_2_label: "B" }).map(({ entity: id, label }) => [id, label]), [["sensor.b", "B"]]);
  assert.deepEqual(configuredMetrics({}), []);
});

for (const [variant, state, config, hidden, shown] of [
  ["vacuum", entity("vacuum.a", "docked"), {}, ["label"], ["accent"]],
  ["battery", entity("sensor.a", "76", { device_class: "battery" }), {}, ["accent", "ramp"], ["label", "icon", "colors"]],
  ["percent", entity("sensor.a", "58", { device_class: "humidity" }), {}, ["accent"], ["label"]],
  ["energy", entity("sensor.a", "5"), {}, [], ["precision", "label", "corner_icon"]],
  ["events", entity("sensor.a", "5"), {}, ["unit", "precision"], ["accent", "size", "from", "bar"]],
  ["events", entity("sensor.a", "5"), { caption: "{value} {unit}" }, [], ["unit", "precision"]],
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

const openEditor = (config, states = {}) => {
  const editor = new (customElements.get("materia-glance-tile-editor"))();
  editor.saved = [];
  editor.dispatchEvent = ({ detail }) => editor.saved.push(detail.config);
  editor.requestUpdate = () => {};
  editor.hass = { language: "en", states };
  editor.setConfig(config);
  return editor;
};
const fieldOf = (editor, name) => {
  const { top, sections } = editor._sectionsMemo;
  return [...top, ...sections.flatMap((section) => section.fields)].flatMap((field) => field.pair ?? [field]).find((field) => field.name === name);
};
/** Types a value in a field that draws its own control. */
const type = (editor, name, value) => {
  const template = fieldOf(editor, name).render();
  const change = template.values.find((one) => typeof one === "function");
  change({ stopPropagation() {}, detail: { value } });
};

const leave = (editor, name) => fieldOf(editor, name).render().values.filter((one) => typeof one === "function")[1]();

test("an older look opens as the look that draws the same, without a change", () => {
  for (const [variant, look] of [["battery", "upright"], ["temperature", "upright"], ["sparkline", "spark"], ["events", "weekbars"], ["energy", "plain"]]) {
    const editor = openEditor({ variant, entity: "sensor.a", name: "A" });
    assert.equal(editor._config.variant, look);
    assert.deepEqual(editor.saved, []);
    assert.equal(currentLook(editor._config), editor._config, "a second time changes nothing");
  }
});

test("the first sensor of a list is the entity of the tile, and a list of one sensor is not saved", () => {
  assert.deepEqual(settled({ variant: "lines", entity: "sensor.old", entities: [{ entity: "sensor.a" }] }), { variant: "lines", entity: "sensor.a" });
  assert.equal(settled({ variant: "lines", entity: "sensor.old", entities: [{ entity: "sensor.a", name: "A" }] }).entity, "sensor.a");
  assert.equal(settled({ variant: "lines", entity: "sensor.a", entities: [{ entity: "sensor.a" }, {}] }).entities.length, 2, "a new row stays");
  const editor = openEditor({ variant: "plain", entity: "sensor.b", entities: [{ entity: "sensor.a" }, { entity: "sensor.c" }] });
  editor._setField("variant", "lines");
  assert.deepEqual(chartEntities(editor.saved[0]).map((item) => item.entity), ["sensor.b", "sensor.c"]);
  assert.equal(editor.saved[0].entity, "sensor.b");
});

test("the fields of the period write a period in words", () => {
  const editor = openEditor({ variant: "spark", entity: "sensor.a", hours: 48 });
  type(editor, "from", 36);
  assert.deepEqual(editor.saved.at(-1), { variant: "spark", entity: "sensor.a", from: "36 hours" });
  type(editor, "from_unit", "day");
  type(editor, "from", 1);
  type(editor, "until", 1);
  type(editor, "whole", true);
  type(editor, "until_unit", "week");
  assert.deepEqual(editor.saved.at(-1), { variant: "spark", entity: "sensor.a", from: "1 day", until: "1 week", whole: true });
  type(editor, "until", undefined);
  assert.equal(editor.saved.at(-1).until, "1 week", "it waits until the user leaves the field");
  leave(editor, "until");
  assert.equal("until" in editor.saved.at(-1), false);
  const bars = openEditor({ variant: "weekbars", entity: "sensor.a", days: 7 });
  type(bars, "bar", "1 week");
  assert.deepEqual(bars.saved.at(-1), { variant: "weekbars", entity: "sensor.a", from: "6 days", whole: true, bar: "1 week" });
  type(bars, "bar", "auto");
  assert.equal("bar" in bars.saved.at(-1), false);
});

test("another unit keeps the length of the usual period, and the number that the user typed", () => {
  const usual = openEditor({ variant: "spark", entity: "sensor.a" });
  type(usual, "from_unit", "day");
  assert.equal(usual.saved.at(-1).from, "1 day");
  const typed = openEditor({ variant: "spark", entity: "sensor.a", from: "3 hours" });
  type(typed, "from_unit", "day");
  assert.equal(typed.saved.at(-1).from, "3 days");
});

test("a limit that counts itself says so in Dutch, and the end of a period has its own text", () => {
  for (const key of ["e_range_up_to", "ed_rule_to"]) assert.equal(EDITOR_STRINGS[key].nl, "Tot en met");
  assert.equal(EDITOR_STRINGS.ed_gt_until.nl, "Tot");
});
