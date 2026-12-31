import test from "node:test";
import assert from "node:assert/strict";
import { currentDashboard } from "../src/utils/dashboard-config.js";
import { followsVacuumCard, vacuumCards, vacuumConfig } from "../src/utils/vacuum-status.js";

const hero = (entity, options) => ({ type: "custom:materia-vacuum-hero", entity, name: "Robot", ...options });

test("the options of each vacuum card are found, also inside other cards", () => {
  const dashboard = { views: [
    { sections: [{ cards: [{ type: "custom:materia-tabs", items: [{ cards: [hero("vacuum.a", { brand: "generic", idle_states: ["resting"] })] }] }] }] },
    { cards: [hero("vacuum.a", { brand: "ecovacs" }), hero("vacuum.b")] },
  ] };
  assert.deepEqual(vacuumCards(dashboard), { "vacuum.a": { brand: "generic", idle_states: ["resting"] }, "vacuum.b": {} });
  assert.deepEqual(vacuumCards(null), {});
});

test("a card uses the options of the vacuum card, unless this is off", () => {
  const shared = { brand: "generic", idle_states: ["resting"] };
  assert.deepEqual(vacuumConfig({ entity: "vacuum.a", brand: "ecovacs" }, shared), { entity: "vacuum.a", ...shared });
  assert.deepEqual(vacuumConfig({ entity: "vacuum.a", brand: "ecovacs", use_vacuum_card: false }, shared), { entity: "vacuum.a", brand: "ecovacs" });
  assert.deepEqual(vacuumConfig({ entity: "vacuum.a" }, null), { entity: "vacuum.a", brand: "roborock" });
});

test("own options turn the choice off, and the user's choice wins", () => {
  assert.equal(followsVacuumCard({ entity: "vacuum.a", status_entity: "sensor.x" }), false);
  assert.equal(followsVacuumCard({ entity: "vacuum.a", status_entity: "sensor.x", use_vacuum_card: true }), true);
  assert.equal(followsVacuumCard({ entity: "vacuum.a", use_vacuum_card: false }), false);
});

test("the default dashboard has no name in the request", () => {
  assert.equal(currentDashboard("/lovelace/home"), null);
  assert.equal(currentDashboard("/"), null);
  assert.equal(currentDashboard("/dashboard-wall/0"), "dashboard-wall");
});
