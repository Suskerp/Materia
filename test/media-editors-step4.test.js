import test from "node:test";
import assert from "node:assert/strict";

globalThis.window ??= globalThis;
for (const name of ["media-header", "panel-host", "volume"]) await import(`../src/cards/${name}/editor.js`);
for (const name of ["media", "media-progress"]) await import(`../src/elements/${name}/editor.js`);
const { openedBy } = await import("../src/cards/panel-host/openers.js");

const hass = { language: "en", states: {} };

/** The editor of a card, with the list of the configs that it saves. */
function open(name, config = {}) {
  const editor = new (customElements.get(`materia-${name}-editor`))();
  editor.saved = [];
  editor.dispatchEvent = (event) => editor.saved.push(event.detail.config);
  editor.hass = hass;
  editor.setConfig(Object.freeze(config));
  return editor;
}
const names = (editor) => {
  const { top, sections } = editor._sectionsMemo;
  return [...top, ...sections.flatMap((section) => section.fields)].map((field) => field.name);
};

test("to open an editor saves nothing", () => {
  for (const name of ["panel-host", "media-header", "media", "media-progress"]) {
    const editor = open(name, { entity: "media_player.a" });
    assert.ok(names(editor).includes("entity"), name);
    editor._formData();
    assert.deepEqual(editor.saved, [], name);
  }
});

test("a field shows only while the card uses its option", () => {
  const player = { variant: "player" };
  const cases = [
    ["media", player, {}, ["show_titles", "scroll_title", "show_app", "live_logo", "off_animation"]],
    ["media", player, { ...player, show_titles: false }, ["name", "subtitle", "scroll_title", "show_app"]],
    ["media", player, { ...player, show_art: false }, ["image", "fallback_image", "art_fit", "live_logo", "off_animation"]],
    ["media", { art_size: "fill" }, { art_size: 300 }, ["art_max"]],
    ["media", {}, { art_size: "auto" }, ["art_size"]],
    ["media-header", {}, { variant: "kiosk" }, ["show_source", "show_volume", "device_name"]],
    ["media-header", { power_menu: { items: ["media_player.a", "media_player.b"] } }, { power_menu: { items: ["media_player.a", "switch.b"] } }, ["zone_name"]],
    ["media-header", { source_menu: true }, { source_menu: true, show_source: false }, ["source_menu"]],
    ["media-header", { stations: [{ name: "A" }] }, {}, ["stations_label", "logo_fill"]],
    ["media-header", {}, { show_power: false }, ["power_menu"]],
    ["panel-host", { layout: "kiosk" }, {}, ["padding"]],
    ["panel-host", {}, { layout: "kiosk" }, ["mode"]],
    ["panel-host", {}, { mode: "sheet" }, ["close_itself", "timeout"]],
    ["panel-host", { entity: "media_player.a" }, { entity: "person.a" }, ["live_entity", "attributes"]],
    ["panel-host", { entity: "person.a" }, { image: "/local/a.jpg" }, ["entity"]],
    ["panel-host", { image: "/local/a.jpg" }, {}, ["image"]],
  ];
  for (const [name, on, off, fields] of cases) {
    const visible = names(open(name, on));
    const hidden = names(open(name, off));
    for (const field of fields) {
      assert.ok(visible.includes(field), `${name} ${field}`);
      assert.ok(!hidden.includes(field), `${name} ${field}`);
    }
  }
});

test("the size of the cover art is a choice, and the own size returns", () => {
  const data = (config) => open("media", config)._formData();
  assert.deepEqual([data({}).art_fit, data({}).art_size], ["px", 240]);
  assert.equal(data({ variant: "player" }).art_fit, "auto");
  assert.equal(data({ art_size: "320" }).art_size, 320);

  const editor = open("media", { art_size: 300 });
  for (const fit of ["fill", "auto", "px"]) editor._setFit(fit);
  assert.deepEqual(editor.saved, [{ art_size: "fill" }, { art_size: "auto" }, { art_size: 300 }]);
});

test("the panel host shows the space at the edge that the card uses", () => {
  assert.equal(open("panel-host", { background: true })._formData().padding, 16);
  assert.equal(open("panel-host", { layout: "kiosk" })._formData().padding, 0);
  assert.equal(open("panel-host", { layout: "kiosk", padding: 8 })._formData().padding, 8);
});

test("another source of the colors removes the old one, and the old one returns", () => {
  const editor = open("panel-host", { entity: "person.a" });
  for (const from of ["image", "none", "entity"]) editor._chooseColors(from);
  assert.deepEqual(editor.saved, [{}, { entity: "person.a" }]);
  const empty = open("panel-host");
  for (const from of ["image", "entity"]) {
    empty._chooseColors(from);
    assert.ok(names(empty).includes(from), from);
  }
  assert.deepEqual(empty.saved, []);
});

test("close by itself writes the time, and the time returns", () => {
  const editor = open("panel-host", { layout: "kiosk", timeout: 20 });
  editor._setField("close_itself", false);
  editor._setField("close_itself", true);
  assert.deepEqual(editor.saved.map((config) => config.timeout), [0, 20]);
});

test("a new name of a panel in a kiosk reaches its buttons", () => {
  const button = (panel) => ({ type: "custom:materia-button", label: "Radio", tap_action: { action: "materia-panel", panel } });
  const config = { layout: "kiosk", cards: [{}, button("a")], panels: { a: { cards: [] } } };
  const editor = open("panel-host", config);
  const list = editor._panelList();
  const change = list.values.at(-1);
  change({ stopPropagation() {}, detail: { value: { radio: config.panels.a } } });
  assert.deepEqual(editor.saved, [{ ...config, cards: [{}, button("radio")], panels: { radio: { cards: [] } } }]);
});

test("the second line of a panel names its buttons", () => {
  const config = { cards: [{ label: "Radio", tap_action: { action: "materia-panel", panel: "a" } }] };
  assert.equal(openedBy(config, "a", hass), "Opened by Radio");
  assert.equal(openedBy(config, "b", hass), "No button opens this panel");
  // A volume or stations button opens these without an action.
  for (const id of ["volume", "stations"]) assert.equal(openedBy(config, id, hass), "");
});

test("the zone name shows when the name of the player ends with it", () => {
  const own = { ...hass, states: { "media_player.a": { attributes: { friendly_name: "Receiver Kitchen" } } } };
  const shows = (config) => {
    const editor = open("media-header", { entity: "media_player.a", ...config });
    editor.hass = own;
    return names(editor).includes("zone_name");
  };
  assert.ok(shows({ zone_name: "kitchen" }));
  assert.ok(!shows({ zone_name: "Hall" }));
  assert.ok(!shows({ zone_name: "Kitchen", device_name: "Receiver" }));
});

test("the player can stay empty only inside a host with a player", () => {
  for (const name of ["media-header", "media", "media-progress", "volume-card"]) {
    const player = (parentNode) => {
      const editor = open(name);
      Object.defineProperty(editor, "parentNode", { value: parentNode });
      const { top, sections } = editor._sectionsMemo;
      return [...top, ...sections.flatMap((section) => section.fields)].find((field) => field.name === "entity");
    };
    assert.equal(player(null).required, true, name);
    const host = (entity) => player({ localName: "div", host: { localName: "materia-panel-host-editor", _config: { entity } } });
    assert.ok(!host("media_player.a").required && host("media_player.a").helper, name);
    assert.equal(host("person.a").required, true, name);
  }
});

test("the name of the volume is for a screen reader, except in the narrow column", () => {
  const label = (config) => {
    const { top, sections } = open("volume-card", config)._sectionsMemo;
    return [...top, ...sections.flatMap((section) => section.fields)].find((field) => field.name === "name").label;
  };
  const reader = label({});
  assert.match(reader, /screen reader/);
  assert.equal(label({ style: "arc", column: true }), reader);
  assert.equal(label({ style: "tap", column: true, show_name: false }), reader);
  assert.notEqual(label({ style: "tap", column: true }), reader);
});
