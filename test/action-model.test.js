import assert from "node:assert/strict";
import test from "node:test";
import { actionKind, actionOfCall, actionOfKind, actionOptions, callOfAction, isPanelAction, offersPanel, splitActionFields } from "../src/utils/action-model.js";
import { panelView, patchPanel } from "../src/utils/panels-model.js";
import { hostCanShow, panelSpec } from "../src/primitives/panel-protocol.js";

const ui = (name, ui_action = {}) => ({ name, selector: { ui_action } });
const CARD = { type: "markdown", content: "x" };

test("touch actions may open a panel; actions handed elsewhere may not", () => {
  for (const name of ["tap_action", "hold_action", "double_tap_action", "metric_1_tap_action", "tap_action_unchecked", "action", "action2", "deactivate_action"]) {
    assert.ok(offersPanel(ui(name)), name);
  }
  for (const name of ["confirm_action", "trigger_action", "close_action", "tank_emptied_action"]) assert.ok(!offersPanel(ui(name)), name);
  assert.ok(!offersPanel(ui("action", { actions: ["perform-action"] })));
  assert.ok(!offersPanel({ name: "tap_action", selector: { text: {} } }));
});

test("a form splits around its action fields and keeps its parts", () => {
  const schema = [{ name: "a", selector: {} }, { name: "b", selector: {} }, ui("tap_action"), { name: "c", selector: {} }];
  const parts = splitActionFields(schema);
  assert.deepEqual(parts, [{ schema: [schema[0], schema[1]] }, { field: schema[2] }, { schema: [schema[3]] }]);
  assert.equal(splitActionFields(schema), parts);
});

test("a panel action edits in its own form and keeps every other key", () => {
  const action = { action: "materia-panel", panel: "more", heading: "More", card: CARD, confirmation: true };
  assert.ok(isPanelAction(action));
  assert.deepEqual(panelView(action), { heading: "More", actions: [], cards: [CARD], head: true });
  assert.deepEqual(patchPanel(action, { heading: "Less" }), { ...action, heading: "Less" });
  assert.deepEqual(patchPanel(action, { cards: [{ ...CARD, content: "y" }] }), { ...action, card: { ...CARD, content: "y" } });
  const { card, ...rest } = action;
  assert.deepEqual(patchPanel(action, { cards: [CARD, CARD] }), { ...rest, cards: [CARD, CARD] });
});

test("an action's own cards open like a registry entry's", () => {
  const request = { action: "materia-panel", cards: [CARD, CARD], heading: "Own" };
  assert.deepEqual(panelSpec(undefined, request).cards, [CARD, CARD]);
  assert.equal(panelSpec(undefined, request).large, undefined);
  assert.equal(panelSpec(undefined, { ...request, size: "large" }).large, true);
  assert.equal(panelSpec(undefined, { ...request, size: "fullscreen" }).fullscreen, true);
  assert.equal(panelSpec(undefined, { ...request, size: "heading" }).heading, panelSpec(undefined, request).heading);
  assert.ok(hostCanShow({}, request));
  assert.ok(!hostCanShow({}, { action: "materia-panel", cards: [] }));
});

test("the list of actions has the panel after navigate and keeps an unknown action", () => {
  const label = (key) => key;
  const values = (kind) => actionOptions(kind, "toggle", label, "Panel").map((option) => option.value);
  assert.deepEqual(values("default"), ["default", "more-info", "toggle", "navigate", "panel", "url", "perform-action", "assist", "none"]);
  assert.equal(values("fire-dom-event").at(-1), "fire-dom-event");
  assert.equal(actionOptions("default", "call-service", label, "Panel")[0].label, "default_action (perform-action)");
});

test("an action and its choice in the list agree", () => {
  assert.equal(actionKind(undefined), "default");
  assert.equal(actionKind({ action: "call-service" }), "perform-action");
  assert.equal(actionOfKind("default"), undefined);
  for (const kind of ["panel", "navigate", "url", "perform-action", "none"]) assert.equal(actionKind(actionOfKind(kind)), kind);
});

test("a changed call keeps the other keys and replaces the old form", () => {
  const old = { action: "call-service", service: "light.turn_on", service_data: { brightness: 5 }, confirmation: true };
  assert.deepEqual(callOfAction(old), { action: "light.turn_on", data: { brightness: 5 }, target: undefined });
  assert.deepEqual(actionOfCall(old, { action: "light.turn_off", target: { entity_id: "light.example" } }), {
    action: "perform-action", perform_action: "light.turn_off", target: { entity_id: "light.example" }, confirmation: true,
  });
});
