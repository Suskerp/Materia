import assert from "node:assert/strict";
import { test } from "node:test";
import { html } from "lit";
import { homeAssistant } from "./helpers/card.js";
import { aboveList, labelFaults } from "./helpers/editor-rules.js";
import { layouts, openEditor, pagesOf } from "./helpers/editor.js";
import { cases, OPTION_CASES } from "../scripts/performance/cases.js";
import { states } from "../scripts/performance/home.js";

/* The rules of .claude/skills/design-editor, for each editor with each of its choices. */

await import("../src/materia.js");
await import("../src/editors.js");
const { t } = await import("../src/utils/i18n.js");

const homeIn = (language) => homeAssistant({}, { states, language, locale: { language, time_format: "24" }, localize: () => "" });
const english = homeIn("en");

/** The cases of the performance checks, and the example of the card picker for each card. */
const configs = Object.values({ ...cases, ...OPTION_CASES });
for (const { type } of window.customCards) {
  configs.push({ ...(await customElements.get(type).getStubConfig?.(english, Object.keys(states), [])), type: `custom:${type}` });
}

async function editorOf(type) {
  let tag;
  globalThis.document = { createElement: (name) => (tag = name) };
  await customElements.get(type.slice("custom:".length)).getConfigElement();
  delete globalThis.document;
  return tag;
}

for (const language of ["en", "nl"]) {
  test(`the names of the fields are clear, in all editors and with each choice (${language})`, async () => {
    const faults = new Set();
    const hass = homeIn(language);
    for (const config of configs) {
      const tag = await editorOf(config.type);
      for await (const { pages } of layouts(tag, config, hass)) {
        for (const page of pages) for (const fault of labelFaults(page, language, (key) => t(key, hass))) faults.add(`${tag}: ${fault}`);
      }
    }
    assert.deepEqual([...faults].sort(), []);
  });

  test(`the names of the fields of an action are clear (${language})`, async () => {
    const hass = homeIn(language);
    for (const value of [undefined, { action: "materia-panel", cards: [] }, { action: "materia-panel", heading: "A", actions: [], cards: [] }]) {
      const field = new (customElements.get("materia-action-field"))();
      Object.assign(field, { hass, value, label: "x" });
      assert.deepEqual(pagesOf(field).flatMap((page) => labelFaults(page, language, (key) => t(key, hass))), []);
    }
  });
}

/** True when the card refuses a config without this option. */
function needs(config, option) {
  const { [option]: _, ...rest } = structuredClone(config);
  const card = new (customElements.get(config.type.slice("custom:".length)))();
  card.toggleAttribute = () => {};
  try {
    card.setConfig(rest);
    return false;
  } catch {
    return true;
  }
}

test("a card that is about a list starts with that list", async () => {
  const faults = [];
  const found = new Set();
  for (const config of configs) {
    if (!Object.keys(config).some((option) => Array.isArray(config[option]) && needs(config, option))) continue;
    const tag = await editorOf(config.type);
    found.add(tag);
    for await (const { pages, editor } of layouts(tag, config, english, 1)) {
      const top = editor._sections.flatMap((section) => section.fields).filter((field) => field.top).map((field) => field.name);
      const labels = editor._sectionsMemo.top.filter((field) => top.includes(field.name)).flatMap((field) => pagesOf({ hass: english, render: () => html`${editor._renderField(field, editor._formData())}` })[0].fields.map((one) => one.label));
      for (const label of aboveList(pages[0], labels)) faults.push(`${tag}: ${label}`);
    }
  }
  assert.ok(found.has("materia-stack-editor") && found.has("materia-tabs-editor"));
  assert.deepEqual([...new Set(faults)], []);
});

/* The checks find the faults that they are for. */

const field = (label, more) => ({ label, section: "", heading: "", ...more });
const faults = (fields, language = "en") => labelFaults({ name: "editor", fields }, language, (key) => t(key, homeIn(language)));

test("two names with the same words are a fault, unless a part says which one it is", () => {
  assert.equal(faults([field("Color of the icon"), field("The icon of color")]).length, 1);
  assert.equal(faults([field("Kleur van het icoon"), field("Icoon van kleur")], "nl").length, 1);
  assert.equal(faults([field("Icon", { section: "Content" }), field("Icon", { section: "Appearance" })]).length, 1);
  assert.deepEqual(faults([field("Icon", { section: "When on" }), field("Icon", { section: "Appearance" })]), []);
  assert.deepEqual(faults([field("Icon", { heading: "Locked" }), field("Icon", { heading: "Open" })]), []);
});

test("a field with the words of an option that is not chosen is a fault", () => {
  const options = [{ value: "column", label: "Below each other" }, { value: "row", label: "Beside each other" }];
  const number = field("Cards beside each other");
  assert.equal(faults([field("Place of the cards", { options, value: "column" }), number]).length, 1);
  assert.deepEqual(faults([field("Place of the cards", { options, value: "row" }), number]), []);
  assert.deepEqual(faults([field("Place of the cards", { options, value: "column" }), field('Included in "Beside each other"')]), []);
});

test("a name without a default, an option of the config or the number of a card", () => {
  for (const label of ["Hold time (ms)", "Icon, default shield", "Optional name", "Use can_bypass", "Number of the card that fills the height"]) assert.equal(faults([field(label)]).length, 1, label);
  for (const label of ["Naam (optioneel)", "Standaard icoon", "Nummer van de kaart die de hoogte vult"]) assert.equal(faults([field(label)], "nl").length, 1, label);
  assert.deepEqual(faults([field("Number of bars"), field("Hold time")]), []);
  assert.equal(faults([field("The layout", { section: "Layout" })]).length, 1);
});

test("settings above the list are a fault, an entity and a title are not", () => {
  const list = field("Cards", { kind: "list" });
  const fields = [field("Entity", { kind: "entity" }), field("Title", { kind: "text" }), field("Show as", { kind: "materia-choice-field" }), field("Connect", { kind: "boolean" }), list, field("Columns", { kind: "number" })];
  assert.deepEqual(aboveList({ fields }, ["Show as"]), ["Connect"]);
});

test("an editor with a wrong name does not pass", async () => {
  const { SmartEditorBase } = await import("../src/utils/smart-editor.js");
  customElements.define("test-wrong-editor", class extends SmartEditorBase {
    get _sections() {
      return [{ title: "e_content", fields: [{ name: "on", label: "Turn on", selector: { boolean: {} } }, ...(this._config.on ? [{ name: "a", label: "Color", selector: { text: {} } }, { name: "b", label: "The color", selector: { text: {} } }] : [])] }];
    }
  });
  const found = [];
  for await (const { pages } of layouts("test-wrong-editor", {}, english)) found.push(...labelFaults(pages[0], "en", (key) => t(key, english)));
  assert.deepEqual(found, ['"Color" and "The color" have the same name']);
  assert.equal((await openEditor("test-wrong-editor", {}, english)).saved.length, 0);
});
