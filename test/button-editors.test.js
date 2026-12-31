import test from "node:test";
import assert from "node:assert/strict";
import { colorInUse, toGroup, toKind, withPreset } from "../src/elements/button-group/convert.js";
import { isSplitButton } from "../src/elements/button-group/kind.js";

globalThis.window ??= globalThis;
await import("../src/elements/button-group/editor.js");
await import("../src/cards/icon-row/editor.js");

const hass = {
  language: "en",
  states: {
    "lock.a": { entity_id: "lock.a", state: "locked", attributes: {} },
    "select.a": { entity_id: "select.a", state: "a", attributes: { options: ["a", "b"] } },
  },
};

/** The editor of a card, with the list of the configs that it saves. */
function open(tag, config, more = {}) {
  const editor = new (customElements.get(`materia-${tag}-editor`))();
  editor.saved = [];
  editor.dispatchEvent = (event) => editor.saved.push(event.detail.config);
  Object.assign(editor, { hass, ...more });
  editor.setConfig(Object.freeze(config));
  return editor;
}
const fields = (editor) => {
  const { top, sections } = editor._sectionsMemo;
  return [...top, ...sections.flatMap((section) => section.fields)].flatMap((field) => field.pair ?? [field]);
};
const names = (editor) => fields(editor).map((field) => field.name);
/** The data that a rendered field gives to its element. */
const values = (editor, name) => fields(editor).find((field) => field.name === name).render(editor._formData()[name]).values;
const kinds = (editor) => values(editor, "group").find((value) => value?.[0]?.value).map((option) => option.value);

test("to open an editor saves nothing", () => {
  for (const [tag, config] of [
    ["button", { icon: "mdi:play", confirm: true, disabled: "{{ true }}" }],
    ["split-button", { label: "A", options: [] }],
    ["button-group", { options: [] }],
    ["button-group", { group: "standard", buttons: [{ icon: "mdi:play" }] }],
    ["button-group", { group: "transport", entity: "media_player.a" }],
    ["button-group", { group: "toolbar", entity: "media_player.a" }],
    ["icon-row", { buttons: [] }],
  ]) {
    const editor = open(tag, config);
    assert.ok(names(editor).length, tag);
    editor._formData();
    assert.deepEqual(editor.saved, [], tag);
  }
});

test("the media kind shows only for a config that has it", () => {
  assert.deepEqual(kinds(open("button-group", { options: [] })), ["connected", "standard"]);
  assert.deepEqual(kinds(open("button-group", { group: "standard" })), ["connected", "standard"]);
  assert.deepEqual(kinds(open("button-group", { group: "toolbar" })), ["connected", "standard", "toolbar"]);
});

test("a media group that becomes another kind loses the options that only it has", () => {
  const media = { type: "x", group: "toolbar", entity: "media_player.a", buttons: ["volume"], align: "start" };
  assert.deepEqual(toGroup(media, "standard"), { type: "x", group: "standard" });
  const connected = { type: "x", entity: "select.a", options: [{ value: "a" }] };
  assert.deepEqual(toGroup(connected, "standard"), { ...connected, group: "standard" });
});

test("a button becomes a split button and back", () => {
  const button = { icon: "mdi:play", variant: "tonal" };
  const split = toKind(button, true);
  assert.deepEqual(split, { type: "split", ...button, options: [] });
  assert.ok(isSplitButton(split));
  assert.deepEqual(toKind(split, false), button);
  assert.deepEqual(toKind(button, true, [{ label: "A" }]).options, [{ label: "A" }]);
  assert.ok(isSplitButton({ options: [{ label: "A" }] }));
  assert.ok(!isSplitButton({ options: [] }));
});

test("only a button in a group has a kind, and only a button outside a group has a size", () => {
  for (const tag of ["button", "split-button"]) {
    const alone = names(open(tag, { icon: "mdi:play" }));
    const inGroup = names(open(tag, { icon: "mdi:play" }, { inGroup: true, changeKind: () => {} }));
    assert.ok(alone.includes("size") && !alone.includes("kind"), tag);
    assert.ok(!inGroup.includes("size") && inGroup.includes("kind"), tag);
  }
});

test("hold and slide show the values that the card uses", () => {
  const hold = open("button", { icon: "mdi:play", confirm: true });
  assert.ok(names(hold).includes("confirm_hold_ms:s") && !names(hold).includes("confirm_threshold:%"));
  assert.equal(hold._formData().confirm, "hold");
  assert.equal(hold._formData()["confirm_hold_ms:s"], 0.8);
  hold._setField("confirm_hold_ms:s", 1.2);
  assert.equal(hold.saved.at(-1).confirm_hold_ms, 1200);
  const slide = open("button", { icon: "mdi:play", confirm: "slide" });
  assert.ok(names(slide).includes("confirm_threshold:%") && !names(slide).includes("confirm_hold_ms:s"));
  assert.equal(slide._formData()["confirm_threshold:%"], 55);
  slide._setField("confirm_threshold:%", 70);
  assert.equal(slide.saved.at(-1).confirm_threshold, 0.7);
  assert.ok(!("confirm_threshold:%" in slide.saved.at(-1)));
});

test("a button that steps through options hides the tap action", () => {
  const cycle = [{ label: "A" }, { label: "B" }];
  assert.ok(!names(open("button", { cycle })).includes("tap_action"));
  assert.ok(names(open("button", { cycle, confirm: "hold" })).includes("tap_action"));
  assert.ok(names(open("button", { cycle: [{ label: "A" }] })).includes("tap_action"));
});

test("the active color shows what the card uses", () => {
  assert.equal(colorInUse({}), "secondary");
  assert.equal(colorInUse({ preset: "light" }), "light");
  assert.equal(colorInUse({ color_active: "red" }), "secondary");
  assert.equal(colorInUse({ preset: "light", color_active: "red", color_on_active: "white" }), "custom");
  const own = { color_active: "red", color_on_active: "white" };
  assert.deepEqual(withPreset({ entity: "select.a", ...own }, "light"), { entity: "select.a", preset: "light" });
  assert.deepEqual(withPreset({ preset: "light" }, "custom", own), { preset: "custom", ...own });
});

test("each connected option has a name for a screen reader", () => {
  assert.ok(open("button-group", {})._optionSchema({}).some((field) => field.name === "aria_label"));
});

test("the icon row has the fields of separate buttons, without a kind", () => {
  const shown = names(open("icon-row", { buttons: [] }));
  for (const name of ["buttons", "size", "gap", "padding", "align", "bar"]) assert.ok(shown.includes(name), name);
  assert.ok(!shown.includes("group"));
});
