import test from "node:test";
import assert from "node:assert/strict";
import { openersOf, renamedPanel, renameRequests, withPanels } from "../src/cards/panel-host/openers.js";
import { renamePanel, setPanel } from "../src/utils/panels-model.js";

const open = (panel) => ({ action: "materia-panel", panel });
const button = (label, panel) => ({ type: "custom:materia-button", label, tap_action: open(panel) });
const panels = { a: { heading: "A", cards: [button("Back", "b")] }, b: { cards: [{ type: "markdown", content: "a" }] } };

test("a new name reaches the buttons, also in nested cards and in other panels", () => {
  const config = {
    type: "custom:materia-panel-host",
    cards: [button("One", "a"), { type: "vertical-stack", cards: [{ type: "custom:materia-button-group", buttons: [{ label: "Two", hold_action: open("b") }] }] }],
    panels,
  };
  const before = structuredClone(config);
  const next = withPanels(config, renamePanel(config.panels, "b", "stations"));
  assert.deepEqual(Object.keys(next.panels), ["a", "stations"]);
  assert.equal(next.cards[1].cards[0].buttons[0].hold_action.panel, "stations");
  assert.equal(next.panels.a.cards[0].tap_action.panel, "stations");
  assert.equal(next.cards[0], config.cards[0]);
  assert.deepEqual(config, before);
});

test("other text with the same name stays", () => {
  const cards = [
    { type: "markdown", content: "a", panel: "a" },
    { type: "custom:x", name: "a", tap_action: { action: "navigate", navigation_path: "a", panel: "a" } },
    { type: "custom:x", tap_action: open("ab") },
    { type: "custom:x", tap_action: open("{{ 'a' }}") },
  ];
  assert.equal(renameRequests(cards, "a", "z"), cards);
});

test("a media button with a card and a panel follows too", () => {
  const cards = [{ type: "custom:materia-button-group", buttons: [{ label: "Radio", panel: "a", card: { type: "markdown", content: "" } }] }];
  assert.equal(renameRequests(cards, "a", "z")[0].buttons[0].panel, "z");
  assert.deepEqual(openersOf({ cards }, "a").map((opener) => opener.label), ["Radio"]);
});

test("a host inside this host keeps the buttons of its own panel", () => {
  const inner = { type: "custom:materia-panel-host", panels: { a: { cards: [] } }, cards: [button("In", "a"), button("Out", "b")] };
  assert.equal(renameRequests([inner], "a", "z")[0], inner);
  assert.equal(renameRequests([inner], "b", "z")[0].cards[1].tap_action.panel, "z");
  assert.deepEqual(openersOf({ cards: [inner] }, "a"), []);
});

test("only a new name counts as a new name", () => {
  assert.deepEqual(renamedPanel(panels, renamePanel(panels, "a", "z")), { from: "a", to: "z" });
  assert.equal(renamedPanel(panels, setPanel(panels, "a", { cards: [] })), null);
  assert.equal(renamedPanel(panels, { ...panels, c: { cards: [] } }), null);
  assert.equal(renamedPanel(panels, { a: panels.a }), null);
  assert.equal(renamedPanel(undefined, { c: { cards: [] } }), null);
  assert.deepEqual(withPanels({ cards: [button("One", "a")], panels: { a: { cards: [] } } }, undefined), { cards: [button("One", "a")] });
});

test("the editor finds the buttons that open a panel", () => {
  const config = { cards: [button("One", "a"), { type: "custom:x", name: "Two", tap_action: open("a"), hold_action: open("a") }], panels };
  assert.deepEqual(openersOf(config, "a").map((opener) => opener.label ?? opener.name), ["One", "Two"]);
  assert.deepEqual(openersOf(config, "b").map((opener) => opener.label), ["Back"]);
  assert.deepEqual(openersOf(config, "c"), []);
});
