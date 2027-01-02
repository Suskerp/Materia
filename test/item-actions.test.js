import test from "node:test";
import assert from "node:assert/strict";
import { actedOn, click, find, openCard } from "./helpers/card.js";
for (const name of ["list", "carousel", "attention", "hero", "select-hero", "level"]) await import(`../src/cards/${name}/index.js`);

const HOME = { "switch.fan": "off", "vacuum.robot": "cleaning", "number.level": ["40", { min: 0, max: 100, step: 1 }], "input_select.scene": ["Day", { options: ["Day", "Night"] }] };
const ITEM = { entity: "switch.fan", text: "Fan", label: "Fan", name: "Fan", state: "off", conditions: [{ condition: "state", entity: "switch.fan", state: "off" }] };

for (const action of ["toggle", "more-info"]) {
  const item = { ...ITEM, tap_action: { action } };
  for (const [name, config, part] of [
    ["list", { rows: [item] }, ".row"],
    ["list", { rows: [{ entity: "switch.fan", tap_action: { action } }] }, ".row"],
    ["carousel", { items: [item] }, ".tile"],
    ["attention", { items: [item] }, ".item"],
    ["attention", { items: [{ ...ITEM, action: { action } }] }, ".act"],
    ["attention", { items: [{ ...ITEM, action2: { action } }] }, ".second"],
    ["hero", { entity: "vacuum.robot", alerts: [{ ...item, severity: "warning" }] }, ".note"],
    ["select-hero", { entity: "input_select.scene", alerts: [item] }, ".alert"],
    ["level", { entity: "number.level", control_entity: "switch.fan", control_action: { action } }, ".control"],
  ]) {
    test(`${name}: ${action} on ${part} uses the entity of the item`, () => {
      const card = openCard(name, config, HOME);
      click(find(card.drawn(), part), card);
      assert.equal(actedOn(card), "switch.fan");
    });
  }
}
