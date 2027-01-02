import test from "node:test";
import assert from "node:assert/strict";
import { HoldSlide } from "../src/utils/hold-slide.js";

const open = () => {
  const log = [];
  const slide = new HoldSlide({ start: () => log.push("start"), move: (x) => log.push(x), end: () => log.push("end") });
  const el = { setPointerCapture() {}, getBoundingClientRect: () => ({ left: 100, width: 200 }) };
  const event = (x, y = 0, pointerType = "touch") => ({ button: 0, isPrimary: true, pointerId: 1, pointerType, clientX: x, clientY: y, currentTarget: el, stopPropagation() {}, preventDefault() {} });
  return { log, slide, event };
};
const click = (slide) => {
  let passed = true;
  slide.click.handleEvent({ stopPropagation: () => (passed = false), preventDefault() {} });
  return passed;
};

test("a hold reads the graph, and the click after it is no tap", (t) => {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  const { log, slide, event } = open();
  slide.down(event(150));
  t.mock.timers.tick(300);
  slide.move(event(200));
  slide.move(event(900));
  slide.up();
  assert.deepEqual(log, ["start", 0.25, 0.5, 1, "end"]);
  assert.equal(click(slide), false);
  assert.equal(click(slide), true, "the next click is a tap");
});

test("a tap, a scroll and a swipe do not read the graph", (t) => {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  const { log, slide, event } = open();
  slide.down(event(150));
  slide.up();
  assert.equal(click(slide), true);
  for (const to of [event(150, 40), event(190)]) {
    slide.down(event(150));
    slide.move(to);
    t.mock.timers.tick(400);
    slide.up();
  }
  assert.deepEqual(log, []);
});

test("a drag with the mouse starts at once", (t) => {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  const { log, slide, event } = open();
  slide.down(event(150, 0, "mouse"));
  slide.move(event(200, 0, "mouse"));
  slide.up();
  assert.deepEqual(log, ["start", 0.5, 0.5, "end"]);
});
