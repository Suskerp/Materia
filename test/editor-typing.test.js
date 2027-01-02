import assert from "node:assert/strict";
import { test } from "node:test";
import { homeAssistant } from "./helpers/card.js";
import { layouts, openEditor, pagesOf, send, typingFaults } from "./helpers/editor.js";
import { cases, OPTION_CASES } from "../scripts/performance/cases.js";
import { states } from "../scripts/performance/home.js";

/* A user can empty each field and type something new, in all editors. */

await import("../src/materia.js");
await import("../src/editors.js");

const hass = homeAssistant({}, { states, localize: () => "" });

const configs = Object.values({ ...cases, ...OPTION_CASES });
for (const { type } of window.customCards) {
  configs.push({ ...(await customElements.get(type).getStubConfig?.(hass, Object.keys(states), [])), type: `custom:${type}` });
}

async function editorOf(type) {
  let tag;
  globalThis.document = { createElement: (name) => (tag = name) };
  await customElements.get(type.slice("custom:".length)).getConfigElement();
  delete globalThis.document;
  return tag;
}

test("a field stays empty after the user emptied it, and takes a new value", async () => {
  const faults = new Set();
  const typed = new Set();
  for (const config of configs) {
    const tag = await editorOf(config.type);
    const again = (key) => typed.size === typed.add(key).size;
    for await (const { editor } of layouts(tag, config, hass, 1)) {
      for (const fault of await typingFaults(tag, editor._config, hass, again)) faults.add(`${tag}: ${fault}`);
    }
  }
  assert.ok(typed.size > 200, `only ${typed.size} fields`);
  assert.deepEqual([...faults].sort(), []);
});

/** The fields of an action are an element of their own, so the editors above do not open them. */
class ActionEditor extends customElements.get("materia-action-field") {
  setConfig(config) {
    this._config = config;
    this.value = config.value;
  }
  get dispatchEvent() {
    return (event) => this.report({ type: "config-changed", detail: { config: { value: event.detail.value } } });
  }
  set dispatchEvent(report) {
    this.report = report;
  }
}
customElements.define("test-action-editor", ActionEditor);

test("the fields of an action stay empty too", async () => {
  const panel = { action: "materia-panel", panel: "a", cards: [] };
  for (const value of [panel, { ...panel, heading: "Title" }, { ...panel, heading: "Title", actions: [] }, { action: "url", url_path: "/a" }, { action: "navigate", navigation_path: "/a" }]) {
    assert.deepEqual(await typingFaults("test-action-editor", { value }, { ...hass, localize: (key) => key }), [], JSON.stringify(value));
  }
});

/** A field of the editor with this config, and what a user does in it. */
async function fieldOf(tag, config, label) {
  const editor = await openEditor(tag, config, hass);
  const find = () => pagesOf(editor)[0].fields.find((field) => field.label === label);
  const act = (type, detail) => {
    send(find().above, type, detail);
    if (editor.saved.length) editor.setConfig(editor.saved.at(-1));
  };
  return { editor, find, type: (value) => act("value-changed", { value }), leave: () => act("focusout") };
}

test("the value in use comes back after the user leaves the empty field", async () => {
  const hours = await fieldOf("materia-forecast-hourly-editor", { entity: "weather.home", hours: 12 }, "Hours shown");
  hours.type(undefined);
  assert.equal(hours.find().value, undefined);
  assert.equal(hours.find().placeholder, "24");
  assert.deepEqual(hours.editor._config, { entity: "weather.home" });
  hours.leave();
  assert.equal(hours.find().value, 24);
});

test("the default value is saved when the user types it", async () => {
  const gap = await fieldOf("materia-button-group-editor", { group: "standard", buttons: [{ icon: "mdi:fan" }], gap: 2 }, "Space between buttons");
  gap.type(undefined);
  gap.type(8);
  assert.equal(gap.editor._config.gap, 8);
});

test("an empty period keeps its unit until the user leaves the field", async () => {
  const config = { entity: "sensor.a", variant: "columns", from: "3 weeks" };
  const from = await fieldOf("materia-glance-tile-editor", config, "Number");
  from.type(undefined);
  assert.equal(from.find().value, undefined);
  from.type(2);
  assert.equal(from.editor._config.from, "2 weeks");
  from.type(undefined);
  from.leave();
  assert.equal(from.editor._config.from, undefined);
  assert.notEqual(from.find().value, undefined);
});

/* The check finds the faults that it is for. */

test("an editor that fills an empty field, hides it or changes another option does not pass", async () => {
  const { SmartEditorBase } = await import("../src/utils/smart-editor.js");
  const { itemListField } = await import("../src/utils/item-list.js");
  const text = (name) => ({ name, label: name, selector: { text: {} } });
  const editors = {
    "test-fills": [class extends SmartEditorBase {
      get _sections() {
        return [{ title: "e_content", fields: [{ name: "items", render: (items) => itemListField(this, "items", items, { schema: [text("a")], toForm: (item) => ({ a: "standard", ...item, ...(item.a === undefined && { a: "standard" }) }) }) }] }];
      }
    }, /shows "standard" after the user emptied it/],
    "test-hides": [class extends SmartEditorBase {
      get _sections() {
        return [{ title: "e_content", fields: this._config.a ? [text("a")] : [] }];
      }
    }, /is gone after the user emptied it/],
    "test-loses": [class extends SmartEditorBase {
      get _sections() {
        return [{ title: "e_content", fields: [text("a")] }];
      }
      _setField(name, value) {
        this._commit(value ? { ...this._config, [name]: value } : {});
      }
    }, /changes something else/],
  };
  for (const [tag, [editor, fault]] of Object.entries(editors)) {
    customElements.define(tag, editor);
    const [found, ...more] = await typingFaults(tag, { a: "x", b: 1, items: [{ a: "x" }] }, hass);
    assert.match(found ?? "", fault, tag);
    assert.deepEqual(more, []);
  }
});
