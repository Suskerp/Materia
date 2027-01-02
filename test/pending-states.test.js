import test from "node:test";
import assert from "node:assert/strict";
import "./helpers/card.js";
import { conditionsMet } from "../src/utils/conditions.js";
import { PendingStates, setPending } from "../src/utils/pending-states.js";

const hass = { states: { "select.mode": { state: "off", attributes: { kind: "off" } } } };
const is = (state, more) => conditionsMet([{ condition: "state", entity: "select.mode", state, ...more }], hass);

test("a condition follows the choice of the user before Home Assistant reports it", () => {
  const menu = {};
  setPending(menu, "select.mode", "on");
  assert.ok(is("on") && !is("off"));
  assert.ok(is("off", { attribute: "kind" }), "an attribute stays the real one");
  setPending({}, "select.mode", null);
  assert.ok(is("on"), "only the card with the choice removes it");
  setPending(menu, "select.mode", null);
  assert.ok(is("off"));
});

test("cards on the page update when a choice starts and ends", () => {
  let updates = 0;
  const controller = new PendingStates({ requestUpdate: () => updates++ });
  controller.hostConnected();
  const menu = {};
  setPending(menu, "select.mode", "on");
  setPending(menu, "select.mode", null);
  setPending(menu, "select.mode", null);
  assert.equal(updates, 2);
  controller.hostDisconnected();
  setPending(menu, "select.mode", "on");
  setPending(menu, "select.mode", null);
  assert.equal(updates, 2);
});

test("a menu reports its choice, and removes it when Home Assistant refuses", async () => {
  await import("../src/elements/menu/index.js");
  const menu = new (customElements.get("materia-menu"))();
  menu.setConfig({ entity: "select.mode" });
  menu._callService = () => {};
  menu._closeToTrigger = () => {};
  menu._selectOption({ value: "on" });
  menu.updated(new Map([["_optimisticValue", null]]));
  assert.ok(is("on"));
  menu._onRefused();
  menu.updated(new Map([["_optimisticValue", "on"]]));
  assert.ok(is("off"));
});
