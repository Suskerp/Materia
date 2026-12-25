import assert from "node:assert/strict";
import test from "node:test";
import { foldScrollStep, springProgress } from "../src/utils/follow-fold.js";

const view = { viewTop: 56, viewBottom: 700 };

test("a card that still fits does not scroll the page", () => {
  assert.equal(foldScrollStep({ top: 300, bottom: 650, ...view }), 0);
});

test("scrolls exactly what sticks out below", () => {
  assert.equal(foldScrollStep({ top: 600, bottom: 850, ...view }), 150);
});

test("a card taller than the screen stops with its header at the top", () => {
  assert.equal(foldScrollStep({ top: 600, bottom: 2000, ...view }), 544);
  assert.equal(foldScrollStep({ top: 40, bottom: 2000, ...view }), 0);
});

test("a card already partly out of view eases in instead of jumping", () => {
  const card = { top: 660, bottom: 740, startNeed: 40, ...view };
  assert.equal(foldScrollStep({ ...card, progress: 0 }), 0);
  assert.equal(foldScrollStep({ ...card, progress: 0.5 }), 20);
  assert.equal(foldScrollStep({ ...card, progress: 1 }), 40);
});

test("spring progress runs from 0 to 1 between its samples", () => {
  assert.equal(springProgress([0, 0.5, 1], 0), 0);
  assert.equal(springProgress([0, 0.5, 1], 0.25), 0.25);
  assert.equal(springProgress([0, 0.5, 1], 1), 1);
  assert.equal(springProgress([0, 0.5, 1], 3), 1);
});
