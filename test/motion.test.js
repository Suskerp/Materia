import test from "node:test";
import assert from "node:assert/strict";
import { MOTION, motionTokens, springSamples } from "../src/utils/motion.js";

test("large surfaces move with curves that Safari runs outside the page", () => {
  for (const name of Object.keys(MOTION).filter((key) => !key.startsWith("expressive"))) {
    const { ms, easing } = MOTION[name];
    assert.match(easing, /^cubic-bezier/, name);
    assert.ok(motionTokens.cssText.includes(`--md-sys-motion-${name}: ${ms}ms ${easing};`), name);
  }
});

test("the samples of each token go from 0 to 1", () => {
  for (const name of Object.keys(MOTION)) {
    const samples = springSamples(name);
    assert.ok(Math.abs(samples[0]) < 0.001 && Math.abs(samples.at(-1) - 1) < 0.001, name);
    assert.ok(samples.every(Number.isFinite), name);
  }
});
