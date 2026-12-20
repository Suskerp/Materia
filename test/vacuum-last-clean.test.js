import test from "node:test";
import assert from "node:assert/strict";
import { lastCleanEnd, fetchLastCleanEnd } from "../src/cards/vacuum-hero/last-clean.js";

const at = (iso) => new Date(iso).getTime();
const row = (s, iso) => ({ s, lu: at(iso) / 1000 });

test("the end of a clean is the moment the robot left cleaning", () => {
  const rows = [
    row("docked", "2026-12-18T13:17:00+01:00"),
    row("cleaning", "2026-12-19T13:18:08+01:00"),
    row("returning", "2026-12-19T13:37:02+01:00"),
    row("docked", "2026-12-19T13:37:19+01:00"),
  ];
  assert.equal(lastCleanEnd(rows), at("2026-12-19T13:37:02+01:00"));
});

test("a clean interrupted by an error and pauses ends when it last stopped", () => {
  const rows = [
    row("cleaning", "2026-12-19T09:06:06+01:00"),
    row("error", "2026-12-19T09:29:04+01:00"),
    row("paused", "2026-12-19T09:29:05+01:00"),
    row("cleaning", "2026-12-19T09:29:48+01:00"),
    row("returning", "2026-12-19T09:42:49+01:00"),
    row("docked", "2026-12-19T09:43:21+01:00"),
    row("paused", "2026-12-19T09:46:03+01:00"),
    row("docked", "2026-12-19T09:46:08+01:00"),
  ];
  assert.equal(lastCleanEnd(rows), at("2026-12-19T09:42:49+01:00"));
});

test("a clean in progress reports the one before it", () => {
  const rows = [
    row("cleaning", "2026-12-18T12:40:37+01:00"),
    row("returning", "2026-12-18T13:16:34+01:00"),
    row("docked", "2026-12-18T13:17:00+01:00"),
    row("cleaning", "2026-12-19T13:18:08+01:00"),
  ];
  assert.equal(lastCleanEnd(rows), at("2026-12-18T13:16:34+01:00"));
});

test("rows may arrive newest first and in the long shape", () => {
  const rows = [
    { state: "docked", last_changed: "2026-12-19T13:37:19+01:00" },
    { state: "returning", last_changed: "2026-12-19T13:37:02+01:00" },
    { state: "cleaning", last_changed: "2026-12-19T13:18:08+01:00" },
  ];
  assert.equal(lastCleanEnd(rows), at("2026-12-19T13:37:02+01:00"));
});

test("a robot that never cleaned in the window has no last clean", () => {
  assert.equal(lastCleanEnd([row("docked", "2026-12-18T13:17:00+01:00"), row("unavailable", "2026-12-18T14:00:00+01:00")]), null);
  assert.equal(lastCleanEnd([]), null);
  assert.equal(lastCleanEnd(undefined), null);
});

test("the recorder is asked for the vacuum's own states, and a failure is no answer", async () => {
  const sent = [];
  const hass = {
    connection: {
      sendMessagePromise: async (msg) => {
        sent.push(msg);
        return { "vacuum.robot": [row("cleaning", "2026-12-19T13:18:08+01:00"), row("docked", "2026-12-19T13:37:19+01:00")] };
      },
    },
  };
  const end = await fetchLastCleanEnd(hass, "vacuum.robot", 30, at("2026-12-20T12:00:00+01:00"));
  assert.equal(end, at("2026-12-19T13:37:19+01:00"));
  assert.equal(sent[0].type, "history/history_during_period");
  assert.deepEqual(sent[0].entity_ids, ["vacuum.robot"]);
  assert.equal(sent[0].start_time, new Date(at("2026-11-20T12:00:00+01:00")).toISOString());

  const broken = { connection: { sendMessagePromise: async () => { throw new Error("no recorder"); } } };
  assert.equal(await fetchLastCleanEnd(broken, "vacuum.robot"), null);
  assert.equal(await fetchLastCleanEnd({}, "vacuum.robot"), null);
});
