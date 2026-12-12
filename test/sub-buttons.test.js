import { test } from "node:test";
import assert from "node:assert/strict";
import { isPlainSubButton, subButtonConfigs, drawable } from "../src/cards/card/sub-buttons.js";

test("an icon-only entry stays the plain sub-button", () => {
  assert.equal(isPlainSubButton({ icon: "mdi:arrow-up", name: "Open", tap_action: {} }), true);
  assert.equal(isPlainSubButton({ icon: "mdi:arrow-up", label: "Open" }), false);
  assert.equal(isPlainSubButton({ type: "group", buttons: [] }), false);
});

test("a group joins its buttons: leading, square middles, trailing", () => {
  const cfgs = subButtonConfigs({ type: "group", buttons: [{ icon: "a" }, { icon: "b" }, { icon: "c" }] }, "cover.x");
  assert.deepEqual(cfgs.map((c) => c.connected ?? c.shape), ["leading", "square", "trailing"]);
  assert.ok(cfgs.every((c) => c.variant === "tonal" && c.size === "s" && c.wide === true));
});

test("a group of one is just a button", () => {
  const [only] = subButtonConfigs({ type: "group", buttons: [{ icon: "a" }] }, "cover.x");
  assert.equal(only.connected, undefined);
});

test("a cycle uses the card's entity unless it names its own", () => {
  const options = [{ label: "A", value: 0 }, { label: "B", value: 100 }];
  const [c] = subButtonConfigs({ type: "cycle", options, attribute: "current_tilt_position", delay: 800 }, "cover.x");
  assert.equal(c.entity, "cover.x");
  assert.equal(c.cycle, options);
  assert.equal(c.cycle_attribute, "current_tilt_position");
  assert.equal(c.cycle_delay, 800);
  assert.equal(c.variant, "filled");
  assert.equal(subButtonConfigs({ type: "cycle", options, entity: "select.y" }, "cover.x")[0].entity, "select.y");
  assert.equal(drawable(c), true);
});

test("a toggle is tonal and turns filled while on", () => {
  const [tg] = subButtonConfigs({ type: "toggle", icon: "mdi:lock" }, "switch.x");
  assert.equal(tg.entity, "switch.x");
  assert.equal(tg.variant, "tonal");
  assert.equal(tg.active_variant, "filled");
  assert.equal(tg.tap_action, undefined);
});

test("a labelled button is a text button by default", () => {
  const [b] = subButtonConfigs({ icon: "mdi:star", label: "Fav", tap_action: { action: "more-info" } }, "light.x");
  assert.equal(b.variant, "text");
  assert.equal(b.entity, undefined);
  assert.equal(drawable({ variant: "text" }), false);
});
