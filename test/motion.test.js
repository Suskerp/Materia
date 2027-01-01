import test from "node:test";
import assert from "node:assert/strict";
import { MOTION, motionTokens, springSamples } from "../src/utils/motion.js";

test("each token is a curve that Safari runs outside the page", () => {
  for (const [name, { ms, easing }] of Object.entries(MOTION)) {
    assert.match(easing, /^cubic-bezier/, name);
    assert.ok(motionTokens.cssText.includes(`--md-sys-motion-${name}: ${ms}ms ${easing};`), name);
  }
});

test("only the expressive tokens overshoot, by the amount of M3", () => {
  const peaks = { "expressive-fast-spatial": 0.092, "expressive-default-spatial": 0.014, "expressive-slow-spatial": 0.019 };
  for (const name of Object.keys(MOTION)) {
    const samples = springSamples(name);
    assert.ok(Math.abs(samples[0]) < 0.001 && Math.abs(samples.at(-1) - 1) < 0.001, name);
    assert.ok(Math.abs(Math.max(...samples) - 1 - (peaks[name] ?? 0)) < 0.004, `${name}: ${Math.max(...samples)}`);
  }
});
