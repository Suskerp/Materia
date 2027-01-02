import test from "node:test";
import assert from "node:assert/strict";

globalThis.window ??= globalThis;
for (const name of ["hero", "select-hero", "attention", "schedule", "weekly-scheduler"]) await import(`../src/cards/${name}/editor.js`);
await import("../src/cards/select-hero/index.js");
const { quickFromForm, quickToForm } = await import("../src/cards/weekly-scheduler/editor.js");

const hass = {
  language: "en",
  states: {
    "light.a": { entity_id: "light.a", state: "on", attributes: { friendly_name: "Lamp" } },
    "lock.a": { entity_id: "lock.a", state: "locked", attributes: {} },
    "select.a": { entity_id: "select.a", state: "low", attributes: { options: ["low", "high"] } },
    "sensor.a": { entity_id: "sensor.a", state: "15", attributes: {} },
    "vacuum.a": { entity_id: "vacuum.a", state: "docked", attributes: {} },
    "climate.a": { entity_id: "climate.a", state: "heat", attributes: {} },
  },
};

/** The editor of a card, with the list of the configs that it saves. */
function open(tag, config) {
  const editor = new (customElements.get(`materia-${tag}-editor`))();
  editor.saved = [];
  editor.dispatchEvent = (event) => editor.saved.push(event.detail.config);
  editor.hass = hass;
  editor.setConfig(Object.freeze(config));
  return editor;
}
const fields = (editor) => {
  const { top, sections } = editor._sectionsMemo;
  return [...top, ...sections.flatMap((section) => section.fields)].flatMap((field) => field.pair ?? [field]);
};
const names = (editor) => fields(editor).map((field) => field.name).filter(Boolean);
const has = (tag, config, name) => names(open(tag, config)).includes(name);

/** All values in a rendered template, nested templates included. */
const parts = (template) => (Array.isArray(template?.values) ? template.values : []).flatMap((value) => [value, ...parts(value)]);
/** The page of the first item in a list, as the item list makes it. */
function page(editor, name, item) {
  const field = fields(editor).find((f) => f.name === name);
  const body = parts(field.render(editor._formData()[name])).find((value) => typeof value === "function" && value(item, () => {})?.values?.length === 7);
  const saved = [];
  const [h, , , fieldsOf, toForm, fromForm] = body(item, () => {}).values;
  const el = new (customElements.get("materia-item-fields"))();
  el.dispatchEvent = (event) => saved.push(event.detail.config);
  Object.assign(el, { hass: h, fields: fieldsOf, toForm, fromForm, saved });
  el.setConfig(item);
  return el;
}

test("to open an editor saves nothing", () => {
  for (const [tag, config] of [
    ["hero", { entity: "light.a", alerts: [{ text: "A" }] }],
    ["select-hero", { entity: "select.a", options: [{ label: "Low" }] }],
    ["hero", { entity: "vacuum.a" }],
    ["attention", { items: [{ entity: "light.a" }] }],
    ["schedule", {}],
    ["schedule", { presentation: "moment" }],
    ["schedule", { presentation: "manager" }],
    ["weekly-scheduler", { groups: [] }],
  ]) {
    const editor = open(tag, config);
    assert.ok(names(editor).length, tag);
    editor._formData();
    assert.deepEqual(editor.saved, [], tag);
  }
});

test("the shape shows only for the large size", () => {
  for (const [tag, entity] of [["select-hero", "select.a"]]) {
    assert.equal(has(tag, { entity }, "burst"), true, tag);
    assert.equal(has(tag, { entity, variant: "sidekick" }, "burst"), false, tag);
  }
});

test("the color of an alert shows only when the card can have an alert", () => {
  for (const [tag, entity] of [["select-hero", "select.a"]]) {
    assert.equal(has(tag, { entity }, "alert_tints_hero"), false, tag);
    assert.equal(has(tag, { entity, alerts: [{ text: "A" }] }, "alert_tints_hero"), true, tag);
    assert.equal(has(tag, { entity, alert: { text: "A" } }, "alert_tints_hero"), true, tag);
  }
});

test("only a vacuum has the options of a vacuum", () => {
  for (const name of ["brand", "show_controls", "consumable_hours", "room_entity", "idle_states"]) {
    assert.equal(has("hero", { entity: "vacuum.a" }, name), true, name);
    assert.equal(has("hero", { entity: "light.a" }, name), false, name);
  }
});

test("only a lock has a locked state", () => {
  assert.equal(has("hero", { entity: "light.a" }, "locked_state"), false);
  assert.equal(has("hero", { entity: "lock.a" }, "locked_state"), true);
});

test("an option of the select hero without a value uses its name", () => {
  const card = new (customElements.get("materia-select-hero"))();
  card.hass = hass;
  const own = { action: "navigate" };
  card.setConfig({ entity: "select.a", options: [{ label: "low" }, { label: "High", value: "high" }, { label: "More", value: "", tap_action: own }] });
  assert.deepEqual(card._options.map((option) => option.value), ["low", "high", ""]);
});

test("a rule keeps the choice of own conditions, and a test without a value", () => {
  const item = { entity: "sensor.a", conditions: [{ condition: "numeric_state", entity: "sensor.a", below: 20 }] };
  const el = page(open("attention", { items: [item] }), "items", item);
  assert.equal(el._formData().when, "below");
  assert.equal(el._formData().value, 20);

  el._setField("when", "custom");
  assert.equal(el._formData().when, "custom");
  assert.deepEqual(el.saved.at(-1), item);
  assert.ok(names(el).includes("conditions"));

  el._setField("when", "is");
  assert.equal(el._formData().when, "is");
  el._setField("value", "15");
  assert.deepEqual(el.saved.at(-1).conditions, [{ condition: "state", entity: "sensor.a", state: "15" }]);
});

test("an element property with the same name does not become the test of a rule", () => {
  // Chrome gives every element a `when` method.
  const item = { entity: "light.a" };
  const el = page(open("attention", { items: [item] }), "items", item);
  el.when = () => {};
  assert.equal(el._formData().when, "on");
});

test("the fields of an alert depend on its kind and its first button", () => {
  const on = (item) => names(page(open("attention", { items: [item] }), "items", item));
  assert.ok(!on({ entity: "light.a" }).includes("action2"));
  assert.ok(on({ entity: "light.a", action: { action: "navigate" } }).includes("action2"));
  assert.ok(!on({ entity: "light.a" }).includes("later_hours"));
  assert.ok(on({ entity: "light.a", later: true }).includes("later_hours"));
  assert.ok(on({ type: "battery" }).includes("exclude"));
  assert.ok(on({ type: "battery", all: false }).includes("entities"));
});

test("an alert does not save the values that its page only shows", () => {
  const item = { entity: "light.a" };
  const el = page(open("attention", { items: [item] }), "items", item);
  el._setField("icon", "mdi:lamp");
  assert.equal("level" in el.saved.at(-1), false);
});

test("the picker shows only the fields that have an effect", () => {
  const triggers = [{ key: "a", label: "Everyone leaves" }];
  assert.equal(has("schedule", { triggers }, "default_mode"), true);
  assert.equal(has("schedule", {}, "default_mode"), false);
  assert.equal(has("schedule", { triggers, show_time: false }, "default_mode"), false);
  assert.equal(has("schedule", { triggers, show_triggers: false }, "default_mode"), false);
  assert.equal(has("schedule", { show_triggers: false }, "trigger_action"), false);
  assert.equal(has("schedule", {}, "close_action"), false);
  assert.equal(has("schedule", { presentation: "sheet" }, "close_action"), true);
  assert.equal(has("schedule", { presentation: "sheet" }, "empty_label"), false);
  assert.equal(has("schedule", {}, "end_actions"), false);
  assert.equal(has("schedule", { show_stop: true }, "end_actions"), true);
  assert.equal(has("schedule", { schedule_entity: "switch.schedule_a" }, "show_stop"), false);
});

test("a plan has a list only when the manager may make plans", () => {
  assert.equal(has("schedule", { presentation: "manager" }, "plans"), false);
  assert.equal(has("schedule", { presentation: "manager", schedule_types: ["plan"] }, "plans"), true);
  assert.equal(has("schedule", { presentation: "manager", schedule_modes: ["plan"] }, "plans"), true);
});

test("a step before the moment starts at one hour", () => {
  const item = { offset_minutes: 0 };
  const el = page(open("schedule", { presentation: "moment", steps: [item] }), "steps", item);
  assert.ok(!names(el).includes("offset"));
  el._setField("when", "before");
  assert.equal(el.saved.at(-1).offset_minutes, -60);
  assert.ok(names(el).includes("offset"));
});

test("the quick temperatures are text in the field and numbers in the config", () => {
  assert.deepEqual(quickToForm([16, 18.5]), ["16", "18.5"]);
  assert.deepEqual(quickFromForm(["16", "18,5", "warm"]), [16, 18.5]);
  assert.equal(quickFromForm([]), undefined);
  assert.equal(quickToForm(undefined), undefined);
});

/** Changes the kind of an alert on its page. */
const change = (alert, type) => {
  alert._setField("type", type);
  return alert.saved.at(-1);
};

for (const type of ["battery", "vacuum"]) {
  test(`an alert that becomes ${type} and then a rule again loses nothing`, () => {
    const rule = { level: "info", name: "Pump", entity: "light.a", conditions: [{ condition: "state", entity: "light.a", state: "on" }], action: { action: "toggle" } };
    const alert = page(open("attention", { items: [rule] }), "items", rule);
    const other = change(alert, type);
    assert.deepEqual([other.conditions, other.name], [undefined, undefined]);
    assert.deepEqual(change(alert, "rule"), rule);
  });
}

test("a battery alert leaves nothing in a new rule", () => {
  const battery = { type: "battery", below: 15 };
  const alert = page(open("attention", { items: [battery] }), "items", battery);
  assert.deepEqual(Object.keys(change(alert, "rule")).filter((key) => key !== "level"), []);
});

test("the periods of a preset return with \"This card\"", () => {
  const preset = { name: "Day", periods: [{ from: "07:00", to: "09:00", temperature: 21 }] };
  const group = { name: "Heating", members: [{ entity: "climate.a" }], schedule: "schedule.a", presets: [preset] };
  const editor = open("weekly-scheduler", { groups: [group] });
  const { values } = editor._presets(group, () => {});
  const [, , , , , fromForm] = values.find((value) => typeof value === "function" && value(preset, () => {})?.values?.length === 7)(preset, () => {}).values;
  const helper = fromForm(preset, { ...preset, kind: "helper" });
  assert.equal(helper.periods, undefined);
  assert.deepEqual(fromForm(helper, { ...helper, kind: "card" }).periods, preset.periods);
});

test("weekly-scheduler: a preset without a name can get its periods from this card", async () => {
  const { openEditor, pagesOf, send } = await import("./helpers/editor.js");
  const editor = await openEditor("materia-weekly-scheduler-editor", { groups: [{ schedule: "schedule.a", presets: [{}] }] }, { language: "en", states: {} });
  const kind = pagesOf(editor).flatMap((page) => page.fields).find((field) => field.options?.some((option) => option.value === "helper"));
  send(kind.above, "value-changed", { value: "card" });
  assert.deepEqual(editor.saved.at(-1).groups[0].presets, [{ periods: [] }]);
});
