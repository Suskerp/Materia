import test from "node:test";
import assert from "node:assert/strict";
import { glideTime, progressRing, progressValue, ringPath, waveAmplitude } from "../src/utils/progress-ring.js";

test("progress is read from numbers and numeric text, and clamped", () => {
  assert.equal(progressValue(24), 0.24);
  assert.equal(progressValue("24"), 0.24);
  assert.equal(progressValue(" 24 % "), 0.24);
  assert.equal(progressValue(0), 0);
  assert.equal(progressValue(140), 1);
  assert.equal(progressValue(-3), 0);
});

test("anything that is no number shows no ring", () => {
  for (const v of ["", " ", "unavailable", "unknown", "None", null, undefined, true]) {
    assert.equal(progressValue(v), null, String(v));
  }
});

test("the wave is flat at the start and at the end", () => {
  assert.equal(waveAmplitude(0.1), 0);
  assert.equal(waveAmplitude(0.5), 1.6);
  assert.equal(waveAmplitude(1), 0);
  assert.ok(waveAmplitude(0.12) > 0 && waveAmplitude(0.12) < 1.6);
});

test("the ring stays inside its 48 px box", () => {
  const values = ringPath(1.6).match(/[\d.]+/g).map(Number);
  assert.ok(Math.min(...values) >= 2 - 0.01 && Math.max(...values) <= 46.01);
});

test("a full ring is closed, still and has no track", () => {
  const full = progressRing(1);
  assert.equal(full.active, "360 0");
  assert.equal(full.track, null);
  assert.equal(full.waving, false);
});

test("the active part and the track never overlap", () => {
  for (const p of [0, 0.01, 0.24, 0.5, 0.86, 0.9, 0.99]) {
    const { active, track } = progressRing(p);
    if (!track) continue;
    const start = -Number(track.offset);
    assert.ok(start > Number(active.split(" ")[0]));
    assert.ok(start + Number(track.dash.split(" ")[0]) < 360);
  }
});

test("a small step forward glides for as long as the last one took", () => {
  assert.equal(glideTime(0.4, 0.41, 3000), 3750);
  assert.equal(glideTime(0.4, 0.41, 100), 500);
  assert.equal(glideTime(0.4, 0.41, 600_000), 60_000);
});

test("a jump, a step back or an unknown pace uses the normal transition", () => {
  assert.equal(glideTime(0.1, 0.4, 3000), null);
  assert.equal(glideTime(0.4, 0.39, 3000), null);
  assert.equal(glideTime(0.4, 0.41, NaN), null);
});
