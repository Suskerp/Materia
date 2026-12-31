import test from "node:test";
import assert from "node:assert/strict";
import { find, openCard } from "./helpers/card.js";
await import("../src/cards/doorbell/index.js");

const bell = (lock, config) => openCard("doorbell", { entity: "binary_sensor.bell", lock: "lock.front", ...config }, { "binary_sensor.bell": "on", "lock.front": lock }).drawn();

test("Buzz shows only with an action", () => {
  assert.equal(find(bell("locked", { buzz_action: { action: "none" } }), ".buzz"), undefined);
  assert.ok(find(bell("locked", { buzz_action: { action: "toggle" } }), ".buzz"));
});

test("the slide does not work while the lock does not answer", () => {
  assert.ok("disabled" in find(bell("unavailable"), "materia-drag-confirm").attrs);
  assert.ok(!("disabled" in find(bell("locked"), "materia-drag-confirm").attrs));
});
