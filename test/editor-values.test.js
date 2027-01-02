import test from "node:test";
import assert from "node:assert/strict";
import { DOMAIN_ACTIVE } from "../src/cards/card/active.js";
import { subButtonFields, subButtonForm } from "../src/cards/card/sub-button-fields.js";
import { activeChoice } from "../src/elements/button/fields.js";
import { stable, stateSelector } from "../src/utils/editor-helpers.js";
import { slideChange, slideData } from "../src/utils/slide-field.js";

globalThis.window ??= globalThis;
for (const name of ["card", "chips", "alarm", "hero", "lock", "schedule"]) await import(`../src/cards/${name}/editor.js`);
for (const name of ["button", "clock", "menu", "pill"]) await import(`../src/elements/${name}/editor.js`);

const hass = { language: "en", states: { "select.a": { entity_id: "select.a", state: "a", attributes: { options: ["a", "b"] } } } };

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
  return [...top, ...sections.flatMap((section) => section.fields)];
};
const field = (editor, name) => fields(editor).find((one) => one.name === name);

test("a value that is the default stays when the user chooses it", () => {
  const card = open("card", { entity: "sensor.a", variant: "energy" });
  card._setField("variant", "default");
  assert.equal(card.saved.at(-1).variant, "default");
});

test("the form shows old names and old values of an option", () => {
  assert.equal(open("clock", { squiggle: true })._formData().cookie, true);
  assert.equal(open("clock", { squiggle: true, cookie: false })._formData().cookie, false);
  assert.equal(open("button", { disabled: true })._formData().disabled_when, "{{ true }}");
  assert.equal(open("button", { disabled: false })._formData().disabled_when, undefined);
});

test("a field with an effect is not hidden", () => {
  assert.ok(field(open("menu", { mode: "list", entity: "select.a" }), "entity"));
  assert.ok(!field(open("menu", { mode: "list", items: ["select.a"] }), "entity"));
  assert.ok(field(open("alarm", { entity: "alarm_control_panel.a", zones: [{ entity: "binary_sensor.a" }] }), "zone_pattern"));
});

test("the default action of a pill is in its field", () => {
  assert.equal(field(open("pill", { entity: "select.a" }), "tap_action").selector.ui_action.default_action, "more-info");
});

test("a choice with a few options shows all of them", () => {
  assert.equal(field(open("clock", {}), "numbers")?.choices?.length, 4);
});

test("the variant of a card is a dropdown, and Default removes the option", () => {
  for (const variant of [undefined, "energy", "weather"]) {
    const { select } = field(open("card", { entity: "sensor.a", ...(variant && { variant }) }), "variant").selector;
    assert.equal(select.mode, "dropdown");
    assert.deepEqual(select.options.map((option) => option.value), ["default", "energy", "weather"]);
  }
  const editor = open("card", { entity: "weather.home", variant: "weather" });
  editor._fieldChanged("variant", { stopPropagation() {}, detail: { value: "default" } });
  assert.ok(!("variant" in editor.saved.at(-1)) || editor.saved.at(-1).variant === "default");
});

test("a schedule gets its devices back when its purpose comes back", () => {
  const targets = [{ entity: "light.a" }];
  const editor = open("schedule", { presentation: "manager", targets });
  const choose = (value) => editor._fieldChanged("presentation", { stopPropagation() {}, detail: { value } });
  editor.dispatchEvent = (event) => (editor.saved.push(event.detail.config), editor.setConfig(event.detail.config));
  choose("sheet");
  assert.equal(editor.saved.at(-1).targets, undefined);
  choose("manager");
  assert.deepEqual(editor.saved.at(-1).targets, targets);
});

test("the colors of a card show only when they have an effect", () => {
  const colors = (config) => ["color", "color_on"].filter((name) => field(open("card", config), name)).length;
  assert.equal(colors({ entity: "scene.a" }), 0);
  assert.equal(colors({ name: "Name" }), 0);
  assert.equal(colors({ entity: "light.a" }), 2);
});

test("the editor and the card agree about a timer: only the state on counts", () => {
  const timer = { entity_id: "timer.a", state: "active", attributes: {} };
  assert.deepEqual(activeChoice({ entity: "timer.a" }, timer, DOMAIN_ACTIVE).chosen, []);
  assert.deepEqual(activeChoice({ entity: "timer.a", active_state: "active" }, timer, DOMAIN_ACTIVE).chosen, ["active"]);
});

test("the page of a sub-button shows its kind, its list and its times", () => {
  assert.equal(subButtonForm({ icon: "mdi:star" }).type, "button");
  const form = subButtonForm({ type: "cycle", delay: 800 });
  assert.equal(form["delay:s"], 0.8);
  const page = Object.assign(new (customElements.get("materia-item-fields"))(), { hass });
  page.setConfig({ type: "cycle" });
  const saved = [];
  page.dispatchEvent = (event) => saved.push(event.detail.config);
  page._setField("delay:s", 1.2);
  assert.deepEqual(saved, [{ type: "cycle", delay: 1200 }]);
  const shown = subButtonFields({ _config: { entity: "select.a" }, hass })(form, page);
  assert.ok(shown.find(({ name }) => name === "options").render);
  assert.equal(shown.find(({ name }) => name === "attribute").selector.attribute.entity_id, "select.a");
});

test("a state is a list, and a hold time is in seconds", () => {
  const lock = open("lock", { entity: "lock.a", gesture: "hold" });
  assert.ok(field(lock, "hold_ms:s"));
  assert.equal(field(lock, "locked_state").selector.state.entity_id, "lock.a");
  assert.ok(field(open("chips", { entity: "select.a" }), "attribute").selector.attribute);
});

test("the alarm editor always shows the warning about smoke detectors", () => {
  const config = { entity: "alarm_control_panel.a", bypass_action: { action: "perform-action", perform_action: "script.a" } };
  assert.ok(field(open("alarm", config), "allow_safety_bypass").helper);
});

test("a selector with the same content is the same object", () => {
  assert.equal(stable(stateSelector("select.a", { multiple: true })), stable(stateSelector("select.a", { multiple: true })));
  assert.deepEqual(stateSelector(undefined, { attribute: "x" }), { text: {} });
  assert.deepEqual(stateSelector("select.a", { attribute: "x" }), { state: { entity_id: "select.a", attribute: "x" } });
});

test("the slide distance is in percent, and the config has a part of 1", () => {
  assert.deepEqual(slideData({}, "threshold"), { "threshold:%": 55 });
  assert.deepEqual(slideChange("threshold:%", 70), ["threshold", 0.7]);
  assert.equal(slideChange("threshold", 70), null);
});

test("a list in an editor uses the newest names and states", () => {
  const cases = [["hero", { entity: "select.a", alerts: [{ entity: "select.a" }] }, "alerts"], ["schedule", { presentation: "manager", targets: [{ entity: "light.a" }] }, "targets"]];
  for (const [tag, config, name] of cases) {
    const editor = open(tag, config);
    const kept = field(editor, name);
    editor.hass = { ...hass };
    assert.ok(kept.render(config[name]).values.includes(editor.hass), `${tag} ${name}`);
  }
});
