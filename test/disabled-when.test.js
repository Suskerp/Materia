import test from "node:test";
import assert from "node:assert/strict";
import "./helpers/card.js";
await import("../src/cards/stack/index.js");
await import("../src/elements/menu/index.js");

test("a stack and a menu do not respond while the conditions are true", () => {
  for (const [name, config] of [["stack", { cards: [] }], ["menu", { entity: "select.mode" }]]) {
    const card = new (customElements.get(`materia-${name}`))();
    card._build = () => {};
    card.setConfig({ ...config, disabled_when: [{ condition: "state", entity: "lock.door", state: "locked" }] });
    for (const state of ["locked", "unlocked"]) {
      card.hass = { states: { "lock.door": { state, attributes: {} } } };
      assert.equal(card._disabledByCondition, state === "locked", name);
    }
  }
});
