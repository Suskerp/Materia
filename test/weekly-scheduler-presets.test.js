import test from "node:test";
import assert from "node:assert/strict";
import { presetWeek, presetFromWeek, planPreset, planEntry, relinkPlans, blockPeriod, periodBlock } from "../src/cards/weekly-scheduler/presets.js";

test("a preset kept in the card is the same every day, sorted, without unusable periods", () => {
  const week = presetWeek({ name: "Workday", periods: [{ from: "18:00", to: "24:00", temperature: 20 }, { from: "06:30", to: "08:00", temperature: 19 }, { from: "09:00", to: "08:00" }] });
  assert.deepEqual(week.monday, [{ from: "06:30:00", to: "08:00:00", data: { temperature: 19 } }, { from: "18:00:00", to: "24:00:00", data: { temperature: 20 } }]);
  assert.deepEqual(week.sunday, week.monday);
  assert.equal(presetWeek({ schedule: "schedule.a" }), null);
});

test("a helper's preset moves into the card without losing its periods", () => {
  const actions = [{ entity: "light.a", start: { state: "on" }, end: { state: "off" } }];
  const block = { from: "07:00:00", to: "09:00:00", data: { materia_actions: JSON.stringify(actions) } };
  assert.deepEqual(blockPeriod(block), { from: "07:00", to: "09:00", actions });
  assert.deepEqual(periodBlock(blockPeriod(block)), block);
  const moved = presetFromWeek({ name: "A", schedule: "schedule.a", source_day: "friday" }, { monday: [], friday: [block] });
  assert.deepEqual(moved, { name: "A", periods: [{ from: "07:00", to: "09:00", actions }] });
});

test("plans find a preset by helper or name and follow a rename or a move", () => {
  const helper = { name: "A", schedule: "schedule.a" }, card = { name: "B", periods: [] };
  const group = { schedule: "schedule.room", presets: [helper, card] };
  assert.equal(planPreset(group, { source: "schedule.a" }), helper);
  assert.equal(planPreset(group, { preset: "B" }), card);
  assert.deepEqual(planPreset(group, { source: "schedule.other" }), { schedule: "schedule.other", source_day: undefined });
  assert.equal(planPreset(group, { preset: "gone" }), null);
  const plans = [{ name: "P", groups: [planEntry("schedule.room", helper)] }];
  const moved = { ...group, presets: [{ name: "A", periods: [] }, card] };
  assert.deepEqual(relinkPlans(plans, [group], [moved])[0].groups, [{ schedule: "schedule.room", preset: "A" }]);
  assert.equal(relinkPlans(plans, [group], [{ ...group, presets: [card, helper] }]), plans);
});
