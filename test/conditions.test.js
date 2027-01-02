import test, { mock } from "node:test";
import assert from "node:assert/strict";
import { conditionsMet } from "../src/utils/conditions.js";

const hass = {
  user: { id: "1" },
  locale: { time_zone: "server" },
  config: { time_zone: "Europe/Brussels" },
  states: {
    "person.a": { state: "home", attributes: { user_id: "1" } },
    "person.b": { state: "Work", attributes: { user_id: "2" } },
    "sensor.next": { state: "unknown", attributes: {} },
  },
};
const met = (condition) => conditionsMet([condition], hass);

test("a list of states that must not apply", () => {
  assert.equal(met({ condition: "state", entity: "sensor.next", state_not: ["unknown", "unavailable"] }), false);
  assert.equal(met({ condition: "state", entity: "sensor.next", state_not: ["unavailable"] }), true);
});

test("the location is that of the user who looks", () => {
  assert.equal(met({ condition: "location", locations: ["home"] }), true);
  assert.equal(met({ condition: "location", locations: ["Work"] }), false);
});

test("the time and the day, also over midnight", () => {
  mock.timers.enable({ apis: ["Date"], now: new Date("2027-01-04T22:30:00Z") }); // Monday 23:30 in Brussels
  try {
    const time = (more) => met({ condition: "time", ...more });
    assert.equal(time({ after: "22:00", before: "06:00" }), true);
    assert.equal(time({ after: "08:00:00", before: "23:00:00" }), false);
    assert.equal(time({ after: "23:00", weekdays: ["mon"] }), true);
    assert.equal(time({ weekdays: ["tue"] }), false);
  } finally {
    mock.timers.reset();
  }
});
