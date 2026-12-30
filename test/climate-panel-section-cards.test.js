import assert from "node:assert/strict";
import test from "node:test";
import { SECTION_CARDS, refusedCard, sectionPanel } from "../src/cards/climate-panel/section-cards.js";

const bad = { type: "custom:materia-card" };

test("every offered card is accepted in a section", () => {
  assert.equal(refusedCard({ cards: [...SECTION_CARDS.map((type) => ({ type })), { type: "heading" }] }), null);
});

test("cards that are not for settings are refused, also inside a wrapper", () => {
  assert.equal(refusedCard({ cards: [bad] }), bad.type);
  assert.equal(refusedCard({ cards: [{ type: "custom:materia-switch" }, { type: "tile" }] }), "tile");
  assert.equal(refusedCard({ cards: [{ type: "custom:materia-stack", cards: [{ type: "conditional", conditions: [], card: bad }] }] }), bad.type);
});

test("a menu, an empty section and no section have nothing to refuse", () => {
  assert.equal(refusedCard({ style: "menu", entity: "water_heater.home" }), null);
  assert.equal(refusedCard({ title: "Zones" }), null);
  assert.equal(refusedCard(undefined), null);
});

test("in link mode a section's cards and actions become a pop-up", () => {
  const cards = [{ type: "custom:materia-switch", entity: "switch.zone" }];
  const panel = sectionPanel({ cards, actions: [{ label: "All off", tap_action: { action: "none" } }] }, "Zones");
  assert.equal(panel.action, "materia-panel");
  assert.equal(panel.heading, "Zones");
  assert.deepEqual(panel.card.cards, cards);
  assert.deepEqual(panel.actions[0], { type: "custom:materia-button", size: "s", variant: "outlined", label: "All off", tap_action: { action: "none" } });
  assert.equal(sectionPanel({ heading: "Climate schedule" }, "Day until 18:30").heading, "Climate schedule");
});
