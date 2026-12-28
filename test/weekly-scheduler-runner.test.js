import test from "node:test";
import assert from "node:assert/strict";
import { settingsCalls, weekEntries, entryChanges, syncScheduler, hasScheduler } from "../src/cards/weekly-scheduler/runner.js";

const members = [{ entity: "light.hall" }];
const on = { state: "on", brightness_pct: 30 }, off = { state: "off" };
const block = (from, to, start = on, end = off, entity = "light.hall") => ({ from, to, data: { materia_actions: JSON.stringify([{ entity, start, end }]) } });
const opts = { tag: "materia_week_hall", name: "Hall" };

test("settings become Scheduler actions per kind of device", () => {
  assert.deepEqual(settingsCalls("light.hall", on), [{ entity_id: "light.hall", service: "light.turn_on", service_data: { brightness_pct: 30 } }]);
  assert.deepEqual(settingsCalls("light.hall", {}), []);
  assert.equal(settingsCalls("climate.a", { hvac_mode: "heat", temperature: 19 })[0].service, "climate.set_temperature");
  assert.equal(settingsCalls("climate.a", { hvac_mode: "off" })[0].service, "climate.set_hvac_mode");
  assert.deepEqual(settingsCalls("humidifier.a", { state: "on", humidity: 50, mode: "auto" }).map((c) => c.service), ["humidifier.turn_on", "humidifier.set_humidity", "humidifier.set_mode"]);
  assert.deepEqual(settingsCalls("input_number.a", { value: 3 })[0], { entity_id: "input_number.a", service: "input_number.set_value", service_data: { value: 3 } });
  assert.deepEqual(settingsCalls("script.a", { action: { action: "toggle" } }), [{ entity_id: "script.a", service: "homeassistant.toggle" }]);
  assert.deepEqual(settingsCalls("scene.a", { action: { action: "perform-action", perform_action: "scene.turn_on", target: { entity_id: "scene.a" } } }), [{ service: "scene.turn_on", entity_id: "scene.a" }]);
});

test("equal days share an entry; the end is a moment of its own", () => {
  const entries = weekEntries({ monday: [block("07:00:00", "09:00:00")], tuesday: [block("07:00:00", "09:00:00")], friday: [block("20:00:00", "22:00:00")] }, members);
  assert.deepEqual(entries.map((e) => e.weekdays), [["mon", "tue"], ["fri"]]);
  assert.deepEqual(entries[0].timeslots.map((s) => [s.start, s.stop, s.actions[0].service]), [["07:00:00", "09:00:00", "light.turn_on"], ["09:00:00", undefined, "light.turn_off"]]);
});

test("a period that follows directly skips the end, also across midnight", () => {
  const day = weekEntries({ monday: [block("07:00", "09:00"), block("09:00", "10:00")] }, members)[0].timeslots;
  assert.deepEqual(day.map((s) => s.start), ["07:00:00", "09:00:00", "10:00:00"]);
  assert.equal(day[1].actions[0].service, "light.turn_on");
  const night = weekEntries({ sunday: [block("22:00", "24:00")], monday: [block("00:00", "06:00")] }, members);
  assert.deepEqual(night.map((e) => [e.weekdays[0], e.timeslots.map((s) => [s.start, s.stop])]), [["mon", [["00:00:00", "06:00:00"], ["06:00:00", undefined]]], ["sun", [["22:00:00", "00:00:00"]]]]);
});

test("a period until midnight ends on the next day", () => {
  const entries = weekEntries({ sunday: [block("22:00", "24:00")] }, members);
  assert.deepEqual(entries.map((e) => [e.weekdays, e.timeslots[0].start, e.timeslots[0].actions[0].service]), [[["mon"], "00:00:00", "light.turn_off"], [["sun"], "22:00:00", "light.turn_on"]]);
});

test("buttons, scenes and scripts are moments, so an edit never repeats them", () => {
  const start = { action: { action: "perform-action", perform_action: "scene.turn_on", target: { entity_id: "scene.a" } } };
  const [entry] = weekEntries({ monday: [block("07:00", "09:00", start, {}, "scene.a")] }, [{ entity: "scene.a" }]);
  assert.equal("stop" in entry.timeslots[0], false);
  assert.equal(entry.timeslots.length, 1);
});

test("only what changed is written; a name is never sent with an edit", () => {
  const [wanted] = weekEntries({ monday: [block("07:00", "09:00")] }, members);
  const stored = { entity_id: "switch.schedule_a", weekdays: ["mon"], timeslots: wanted.timeslots.map((s) => ({ stop: null, conditions: [], ...s, actions: s.actions.map((a) => ({ service_data: {}, ...a })) })) };
  assert.deepEqual(entryChanges([stored], [wanted], opts), []);
  const [later] = weekEntries({ monday: [block("08:00", "09:00")] }, members);
  assert.deepEqual(entryChanges([stored], [later], opts), [["edit", { entity_id: "switch.schedule_a", ...later }]]);
  assert.equal(entryChanges([], [wanted], opts)[0][0], "add");
  assert.deepEqual(entryChanges([], [wanted], opts)[0][1].tags, ["materia_week_hall"]);
  assert.deepEqual(entryChanges([stored], [], opts), [["remove", { entity_id: "switch.schedule_a" }]]);
});

test("sync touches only the group's own entries and is a no-op without Scheduler", async () => {
  const calls = [];
  const hass = {
    services: { scheduler: { add: {}, edit: {}, remove: {} } },
    callWS: async () => [{ entity_id: "switch.schedule_mine", tags: ["materia_week_hall"], weekdays: ["mon"], timeslots: [] }, { entity_id: "switch.schedule_other", tags: ["Home"], weekdays: ["mon"], timeslots: [] }],
    callService: async (...args) => { calls.push(args); },
  };
  await syncScheduler(hass, { schedule: "schedule.hall", name: "Hall", week: {}, members, active: false });
  assert.deepEqual(calls, [["scheduler", "remove", { entity_id: "switch.schedule_mine" }]]);
  assert.equal(hasScheduler({ services: {} }), false);
  await syncScheduler({ services: {}, callWS: () => assert.fail() }, { schedule: "schedule.hall", week: {}, members, active: true });
});
