import test from "node:test";
import assert from "node:assert/strict";
import { tabNames } from "../src/cards/tabs/model.js";
import { followGrow } from "../src/cards/stack/layout.js";

globalThis.window ??= globalThis;
const CARDS = ["confirm", "tabs", "stack", "tile-grid", "switcher", "expander", "carousel"];
for (const name of CARDS) await import(`../src/cards/${name}/editor.js`);
await import("../src/elements/menu/editor.js");

const hass = { language: "en", states: {} };

/** The editor of a card, with the list of the configs that it saves. */
function open(name, config) {
  const editor = new (customElements.get(`materia-${name}-editor`))();
  editor.saved = [];
  editor.dispatchEvent = (event) => editor.saved.push(event.detail.config);
  editor.hass = hass;
  editor.setConfig(Object.freeze({ type: `custom:materia-${name}`, ...config }));
  return editor;
}
const shown = (editor) => {
  const { top, sections } = editor._sectionsMemo;
  return [...top, ...sections.flatMap((section) => section.fields)];
};
const names = (editor) => shown(editor).map((field) => field.name);
const saved = (editor) => {
  const { type, ...config } = editor.saved.at(-1);
  return config;
};
/** The properties of the list `key` that the editor draws. */
function list(editor, key) {
  const lists = [];
  const walk = (part) => {
    if (Array.isArray(part)) part.forEach(walk);
    else if (part?.strings) {
      const props = {};
      part.values.forEach((value, i) => {
        const name = /[.@]?([\w-]+)=$/.exec(part.strings[i])?.[1];
        if (name) props[name] = value;
      });
      if (props.items || props.newItem) lists.push(props);
      part.values.forEach(walk);
    }
  };
  walk(editor._renderExtra());
  return lists.find((props) => props.items === (editor._config[key] ?? props.items));
}

test("to open an editor saves nothing", () => {
  for (const name of [...CARDS, "menu"]) {
    const editor = open(name, { entity: "select.a", items: [{ label: "A" }], cards: [] });
    assert.ok(names(editor).length, name);
    editor._formData();
    assert.deepEqual(editor.saved, [], name);
  }
});

test("a field shows only while the option it belongs to is on", () => {
  const entity = "switch.a";
  const cases = [
    ["menu", { menu_variant: "expressive" }, {}, ["menu_color", "menu_color_on"]],
    ["menu", { substate_entity: "sensor.a" }, {}, ["substate_attribute", "substate_separator"]],
    ["menu", {}, { substate: "Text" }, ["substate_entity"]],
    ["confirm", { entity }, {}, ["require_gesture", "active_state", "active_label", "active_color", "deactivate_action", "pending_timeout_ms:s", "busy_label"]],
    ["confirm", { entity }, { entity, require_gesture: "both" }, ["active_icon", "active_color", "deactivate_hint"]],
    ["confirm", { gesture: "slide" }, {}, ["threshold:%", "gesture_icon", "handle_color_on"]],
    ["confirm", {}, { gesture: "slide" }, ["hold_ms:s"]],
    ["confirm", { caption: "Warning" }, {}, ["caption_warn"]],
    ["tabs", { entity: "select.a" }, {}, ["attribute"]],
    ["tabs", {}, { entity: "select.a" }, ["selected"]],
    ["tabs", {}, { variant: "secondary" }, ["vertical", "preset"]],
    ["tabs", { vertical: false, buttons: [{}] }, { buttons: [{}] }, ["fill"]],
    ["stack", {}, { direction: "row" }, ["grow"]],
    ["switcher", { bar: "connected" }, {}, ["size"]],
    ["switcher", { remember: true }, {}, ["key"]],
    ["expander", { entity }, {}, ["show_switch", "tap_action", "switch_color", "switch_color_on"]],
    ["expander", { entity }, { entity, show_switch: false }, ["tap_action", "switch_color"]],
    ["expander", {}, { collapsible: false }, ["expanded"]],
    ["expander", { progress: "sensor.a" }, {}, ["progress_color"]],
    ["carousel", { entity: "select.a" }, {}, ["attribute", "multi_select"]],
    ["carousel", { sort_by_history: true }, {}, ["sort_history_days"]],
  ];
  for (const [name, on, off, fields] of cases) {
    const visible = names(open(name, on));
    const hidden = names(open(name, off));
    for (const field of fields) {
      assert.ok(visible.includes(field), `${name} ${field} shows`);
      assert.ok(!hidden.includes(field), `${name} ${field} is hidden`);
    }
  }
});

test("the default of the card shows, and is not saved", () => {
  const data = (name, config = {}) => open(name, config)._formData();
  assert.equal(data("switcher").size, "s");
  assert.equal(data("tabs").variant, "connected");
  assert.equal(data("tabs").preset, "secondary");
  assert.equal(data("tile-grid").tile, "logo");
  assert.equal(data("carousel").sort_history_days, 30);
  assert.equal(data("confirm")["pending_timeout_ms:s"], 10);
});

test("a new tab has no empty value, and an old empty value goes away", () => {
  const editor = open("tabs", { items: [{ label: "A", value: "", icon: "mdi:map" }] });
  const items = list(editor, "items");
  assert.deepEqual(items.newItem(), { label: "" });
  assert.deepEqual(items.fromForm({ label: "A", value: "" }, { label: "B", value: "" }), { label: "B" });
  assert.deepEqual(items.fromForm({ label: "A" }, { value: "a" }), { label: "A", value: "a" });
});

test("the card uses the label of a tab with an empty value", () => {
  assert.deepEqual(tabNames([{ label: "A", value: "" }, { label: "B", value: "" }, "C", { label: "D", value: 0 }]), ["A", "B", "C", "0"]);
});

test("a tab shows its value with an entity, or when it has one", () => {
  const fields = (config, item) => open("tabs", config)._itemSchema(item).map((field) => field.name);
  assert.ok(fields({ entity: "select.a" }, { label: "A" }).includes("value"));
  assert.ok(fields({}, { label: "A", value: "a" }).includes("value"));
  assert.ok(!fields({}, { label: "A", value: "" }).includes("value"));
});

test("the tabs have a name for a screen reader, with the title as its default", () => {
  const field = shown(open("tabs", { title: "Rooms" })).find((entry) => entry.name === "aria_label");
  assert.equal(field.placeholder, "Rooms");
});

test("the menu restores its rows when the user changes the kind back", () => {
  const editor = open("menu", { entity: "select.a", mode: "list", items: ["switch.a"], name: "Menu" });
  editor._setMode("select");
  assert.deepEqual(saved(editor), { entity: "select.a", name: "Menu", mode: "select" });
  editor._setMode("list");
  assert.deepEqual(saved(editor), { entity: "select.a", name: "Menu", mode: "list", items: ["switch.a"] });
  const fresh = open("menu", { entity: "select.a" });
  fresh._setMode("list");
  assert.deepEqual(saved(fresh).items, ["select.a"]);
});

test("the waiting time of the confirm card is in seconds, and the config has milliseconds", () => {
  const editor = open("confirm", { entity: "switch.a", pending_timeout_ms: 2500 });
  assert.equal(editor._formData()["pending_timeout_ms:s"], 2.5);
  editor._setField("pending_timeout_ms:s", 20);
  assert.equal(saved(editor).pending_timeout_ms, 20000);
});

test("grid or row follows the rule of the card, also with the old option", () => {
  const scroll = (config) => open("carousel", config)._formData().carousel;
  assert.equal(scroll({ type: "custom:materia-cards" }), false);
  assert.equal(scroll({ type: "custom:materia-carousel" }), true);
  assert.equal(scroll({ type: "custom:materia-carousel", wrap: true }), false);
  assert.equal(scroll({ type: "custom:materia-carousel", wrap: true, carousel: true }), true);
  const editor = open("carousel", { wrap: true });
  editor._setCarousel(true);
  assert.deepEqual(saved(editor), { carousel: true });
});

test("the entity of the tiles stays visible while it is set", () => {
  const items = [{ label: "A", entity: "switch.a" }];
  assert.ok(!names(open("carousel", { items })).includes("entity"));
  assert.ok(names(open("carousel", { items, entity: "select.a" })).includes("entity"));
  const fields = (item) => open("carousel", {})._itemSchema(item).map((field) => field.name);
  assert.ok(fields({ entity: "switch.a" }).includes("match") && !fields({ entity: "switch.a" }).includes("value"));
  assert.ok(fields({}).includes("value") && !fields({}).includes("match"));
});

test("the arrangement of a stack is one choice, without the options of the old one", () => {
  const cards = [{ type: "tile", entity: "light.a" }];
  const choose = (config, ...values) => {
    const editor = open("stack", { cards, ...config });
    for (const value of values) shown(editor).find(({ name }) => name === "arrangement").render().values.at(-1)({ stopPropagation() {}, detail: { value } });
    const { cards: _, type, ...rest } = saved(editor);
    return rest;
  };
  assert.deepEqual(["column", "row", "grid"].map((value) => open("stack", { cards, direction: value === "row" ? "row" : "column", columns: value === "grid" ? 3 : 1 })._formData().arrangement), ["column", "row", "grid"]);
  assert.equal(open("stack", { cards, direction: "row", columns: 2 })._formData().arrangement, "row", "the card does not read `columns` in a row");
  assert.deepEqual(choose({ grow: 0 }, "grid"), { direction: "column", columns: 2 });
  assert.deepEqual(choose({ columns: 3, gap: 8 }, "row"), { direction: "row", gap: 8 });
  assert.deepEqual(choose({ columns: 3, joined: true }, "column"), { direction: "column", joined: true });
  assert.deepEqual(choose({ columns: 3 }, "row", "grid"), { direction: "column", columns: 3 }, "back to the grid");
  assert.deepEqual(choose({ grow: 0 }, "row", "column"), { direction: "column", grow: 0 }, "back to the column");
});

test("the card that fills the height has a name, and stays the same card", () => {
  const cards = [{ type: "tile", entity: "light.a", name: "Lamp" }, { type: "tile", name: "Lamp" }, { type: "custom:materia-stack", cards: [] }, { type: "tile", name: "{{ 1 }}", entity: "light.b" }];
  const editor = open("stack", { cards, grow: 1 });
  const { options } = editor._sections[0].fields.find(({ name }) => name === "grow").selector.select;
  assert.deepEqual(options.map(({ label }) => label), ["ed_ly_last", "Lamp, Tile 1", "Lamp, Tile 2", "materia-stack", "light.b"]);
  assert.equal(editor._formData().grow, "1");
  editor._setField("grow", "0");
  assert.equal(saved(editor).grow, 0);
  editor._setField("grow", "last");
  assert.ok(!("grow" in saved(editor)));
  assert.equal(followGrow(1, cards, [cards[1], cards[0]]), 0);
  assert.equal(followGrow(1, cards, [cards[0], { ...cards[1], name: "B" }, cards[2], cards[3]]), 1, "a change of the card itself");
  assert.equal(followGrow(1, cards, [cards[0], cards[2], cards[3]]), undefined, "the card is gone");
});

test("a tile that is only a text has a name and a page", () => {
  const tiles = list(open("carousel", { items: ["Day"] }), "items");
  assert.equal(tiles.itemLabel("Day", 0), "Day");
  assert.deepEqual(tiles.toForm?.("Day"), { label: "Day", value: "Day" });
  assert.deepEqual(tiles.fromForm("Day", { label: "Day", value: "Day", icon: "mdi:home" }), { label: "Day", value: "Day", icon: "mdi:home" });
});

test("the colors of a menu can be a map", () => {
  const editor = open("menu", { entity: "select.a", state_colors: { Day: "red", Night: { color: "blue" } } });
  const lists = [];
  const walk = (part) => {
    if (Array.isArray(part)) part.forEach(walk);
    else if (part?.strings) {
      lists.push(...part.values.filter((value) => Array.isArray(value) && value[0]?.state));
      part.values.forEach(walk);
    }
  };
  walk(editor._renderExtra());
  assert.deepEqual(lists[0], [{ state: "Day", color: "red" }, { state: "Night", color: "blue" }]);
});

test("an item that is only a text keeps its text after a change", () => {
  const change = (name) => {
    const { toForm, fromForm, itemLabel } = list(open(name, { items: ["Rooms", "Map"] }), "items");
    assert.equal(itemLabel("Rooms", 0), "Rooms", name);
    return fromForm("Rooms", { ...toForm("Rooms"), icon: "mdi:sofa" });
  };
  for (const name of ["tabs"]) assert.deepEqual(change(name), { label: "Rooms", icon: "mdi:sofa" }, name);
});

test("the maximum height of a tab keeps its form in the config", () => {
  const { toForm, fromForm } = list(open("tabs", { items: [{ label: "A" }] }), "items");
  for (const max_height of [810, ["72vh", 810]]) {
    const tab = { label: "A", max_height };
    assert.deepEqual(fromForm(tab, { ...toForm(tab), label: "B" }), { label: "B", max_height });
  }
});

test("a new name of the tab that opens first goes into selected", () => {
  const editor = open("tabs", { selected: "A", items: [{ label: "A" }, { label: "B" }] });
  editor._setField("items", [{ label: "All" }, { label: "B" }]);
  assert.equal(saved(editor).selected, "All");
});

test("a button of the tab bar uses the conditions of a card", () => {
  const editor = open("tabs", { vertical: false, items: ["A"], buttons: [{ icon: "mdi:map" }] });
  const { itemBody } = list(editor, "buttons");
  const page = itemBody(editor._config.buttons[0], () => {});
  const fields = page.values.find((value) => typeof value === "function")();
  assert.equal(fields.find((field) => field.name === "disabled_when").conditions, true);
});

test("the last tile of a tile grid can go", () => {
  const editor = open("tile-grid", { items: [{ name: "Radio One" }] });
  const change = editor._renderExtra().values.at(-1);
  change({ stopPropagation() {}, detail: { value: [] } });
  assert.deepEqual(saved(editor), { items: [] });
});
