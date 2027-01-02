import test from "node:test";
import assert from "node:assert/strict";
import { actedOn, click, find, openCard } from "./helpers/card.js";
for (const name of ["switch", "card"]) await import(`../src/cards/${name}/index.js`);

const open = (config) => openCard("switch", { entity: "switch.fan", name: "Fan", ...config }, { "switch.fan": "on" });

test("switch: only the switch toggles", () => {
  for (const config of [{}, { tap_action: { action: "none" } }]) {
    const card = open(config);
    assert.equal(find(card.drawn(), "ha-card").on.click, undefined);
    assert.equal(find(card.drawn(), ".row-target"), undefined);
    click(find(card.drawn(), ".switch-target"), card);
    assert.equal(actedOn(card), "switch.fan");
  }
});

test("switch: a screen reader gets the role, the name and the state", () => {
  const { attrs, tag } = find(open().drawn(), ".switch-target");
  assert.deepEqual([tag, attrs.role, attrs["aria-checked"], attrs["aria-label"]], ["button", "switch", "true", "Fan"]);
});

test("switch: a tap_action runs beside the switch, and the switch still toggles", () => {
  const card = open({ tap_action: { action: "more-info", entity: "sensor.power" } });
  click(find(card.drawn(), ".row-target"), card);
  assert.deepEqual([card.opened, card.calls.length], [["sensor.power"], 0]);
  click(find(card.drawn(), ".switch-target"), card);
  assert.equal(card.calls.length, 1);
});

window.loadCardHelpers ??= async () => ({ createCardElement: () => ({}) });

test("a card with cards: the arrow tells its name and state, and a closed card hides them", () => {
  const card = openCard("card", { entity: "light.a", name: "Studio", cards: [{ type: "custom:materia-switch", entity: "light.b" }] }, { "light.a": "on" });
  const arrow = () => find(card.drawn(), ".unfold");
  assert.deepEqual([arrow().attrs["aria-expanded"], arrow().attrs["aria-label"]], ["false", "Studio: Expand"]);
  assert.equal(find(card.drawn(), ".collapsible").attrs.inert, "");
  click(arrow(), card);
  assert.deepEqual([arrow().attrs["aria-expanded"], arrow().attrs["aria-label"]], ["true", "Studio: Collapse"]);
  assert.equal(find(card.drawn(), ".collapsible").attrs.inert, undefined);
  assert.equal(card.calls.length, 0);
});

test("the second line has the quiet text color only on a row without a color", () => {
  const classOf = (name, config, state) => find(openCard(name, { entity: "light.a", ...config }, { "light.a": state }).drawn(), ".container").attrs.class;
  assert.match(classOf("card", {}, "off"), /neutral/);
  assert.doesNotMatch(classOf("card", {}, "on"), /neutral/);
});
