import test from "node:test";
import assert from "node:assert/strict";
import { energyFlow } from "../src/utils/energy-flow.js";

const ids = { grid_entity: "sensor.grid", solar_entity: "sensor.solar", battery_entity: "sensor.battery", car_entity: "sensor.car" };
const flow = (values, config = ids, unit = "W") =>
  energyFlow({ states: Object.fromEntries(Object.entries(values).map(([k, state]) => [`sensor.${k}`, { state: String(state), attributes: { unit_of_measurement: unit } }])) }, config);

test("the sources that give power are named", () => {
  assert.deepEqual(flow({ grid: 380, solar: 0, battery: 0, car: 0 }), { grid: 380, sources: ["grid"], car: false });
  assert.deepEqual(flow({ grid: -400, solar: 2900, battery: -1900, car: 0 }), { grid: -400, sources: ["solar"], car: false });
  assert.deepEqual(flow({ grid: 0, solar: 0, battery: 540, car: 0 }), { grid: 0, sources: ["battery"], car: false });
  assert.deepEqual(flow({ grid: 2900, solar: 1100, battery: 0, car: 3500 }), { grid: 2900, sources: ["solar", "grid"], car: true });
  assert.deepEqual(flow({ grid: 0, solar: 1100, battery: 2900, car: 3500 }), { grid: 0, sources: ["solar", "battery"], car: true });
});

test("a trickle is not a source", () => {
  assert.deepEqual(flow({ grid: 25, solar: 2000, battery: 0, car: 3 }), { grid: 25, sources: ["solar"], car: false });
  assert.deepEqual(flow({ grid: 2, solar: 0 }).sources, []);
});

test("two grid sensors and kW", () => {
  const two = { grid_entity: "sensor.grid", grid_export_entity: "sensor.out" };
  assert.equal(flow({ grid: 0, out: 0.4 }, two, "kW").grid, -400);
  assert.equal(flow({ grid: 120, out: 0 }, two).grid, 120);
  assert.equal(flow({ grid: 120, out: "unavailable" }, two), null);
});

test("no grid reading is no answer, a missing panel is", () => {
  assert.equal(flow({ grid: "unavailable", solar: 900 }), null);
  assert.equal(flow({ grid: "" }), null);
  assert.equal(flow({}), null);
  assert.deepEqual(flow({ grid: 300, solar: "unavailable" }).sources, ["grid"]);
});
