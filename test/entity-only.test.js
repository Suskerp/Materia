import assert from "node:assert/strict";
import test from "node:test";

globalThis.window ??= globalThis;
for (const path of ["elements/button-group", "elements/badge", "cards/hero"]) await import(`../src/${path}/index.js`);
globalThis.document ??= { querySelector: () => null };

const entity = "light.a";
const states = {
  [entity]: { entity_id: entity, state: "on", attributes: { friendly_name: "Lamp" } },
  "sensor.t": { entity_id: "sensor.t", state: "15.6", attributes: { friendly_name: "Outside", unit_of_measurement: "°C" } },
  "sensor.e": { entity_id: "sensor.e", state: "123456.78", attributes: { unit_of_measurement: "kWh" } },
};
const hass = (language = "en") => ({
  language,
  states,
  formatEntityState: ({ state, attributes }) => [state, attributes.unit_of_measurement].filter(Boolean).join(" "),
});

function make(type, config, more = {}) {
  const card = new (customElements.get(`materia-${type}`))();
  Object.assign(card, { hass: hass(), ...more });
  card.setConfig(config);
  return card;
}
/** What a card draws, as text. `icon(Lamp)`: the icon of that entity. */
function drawn(value) {
  if (Array.isArray(value)) return value.map(drawn).join("");
  if (value?.strings) return value.strings.map((text, i) => text + drawn(value.values[i])).join("");
  if (value?.entity_id) return `icon(${value.attributes.friendly_name})`;
  return ["string", "number"].includes(typeof value) ? String(value) : "";
}
const draw = (...args) => drawn(make(...args).render()).replace(/\s+/g, " ");

test("a button with only an entity shows the icon and reads the name of the entity", () => {
  const button = draw("button", { entity });
  assert.match(button, /icon\(Lamp\)/);
  assert.match(button, /aria-label=Lamp/);
  assert.match(draw("button", { entity: "light.gone" }), /mdi:help-circle-outline/);
  for (const own of [{ icon: "mdi:play" }, { label: "Text" }, { label: "{{ x }}" }]) assert.doesNotMatch(draw("button", { entity, ...own }), /icon\(/);
  const group = draw("button-group", { options: [{ entity }] });
  assert.match(group, /icon\(Lamp\)/);
  assert.match(group, /aria-label=Lamp/);
});

test("a badge with only an entity shows its icon and name", () => {
  const badge = draw("badge", { entity });
  assert.match(badge, /icon\(Lamp\)/);
  assert.match(badge, /class="name">Lamp</);
  assert.doesNotMatch(draw("badge", { entity, icon: "mdi:play", name: "Own" }), /Lamp/);
});

test("a button or badge without content gives an error in the language of Home Assistant", () => {
  const { querySelector } = document;
  document.querySelector = () => ({ hass: hass("nl") });
  try {
    assert.throws(() => make("button", {}), /Kies een pictogram/);
    assert.throws(() => make("badge", { icon: "mdi:play" }), /Kies een entiteit/);
  } finally {
    document.querySelector = querySelector;
  }
});

test("a button group without content says what to do", () => {
  assert.match(draw("button-group", { group: "standard" }), /Add a button/);
  assert.match(draw("button-group", { entity }, { preview: true }), /Add an option/);
  assert.equal(draw("button-group", { entity }), "");
  assert.equal(draw("button-group", { entity: "select.gone" }, { preview: true }), "");
});

test("a hero shows a number beside the name", () => {
  const plain = draw("hero", { entity: "sensor.t" });
  assert.match(plain, /class="value">15\.6</);
  assert.doesNotMatch(plain, /class="title">15/);
  assert.match(draw("hero", { entity: "sensor.e" }), /class="value">123,457</);
  for (const own of [{ title: "A" }, { name: "A" }]) assert.match(draw("hero", { entity: "sensor.t", ...own }), /class="title">A</);
  assert.match(draw("hero", { entity: "sensor.t", value: "5" }), /class="value">5</);
  assert.match(draw("hero", { entity }), /class="title">on</);
});
