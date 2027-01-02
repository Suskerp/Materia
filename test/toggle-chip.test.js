import assert from "node:assert/strict";
import test from "node:test";
import { chipVariant, chipIsOn, chipLabel } from "../src/cards/toggle-chip/model.js";

test("toggle chip variant and state", () => {
  assert.equal(chipVariant({}), "chip");
  assert.equal(chipVariant({ variant: "switch" }), "switch");
  assert.equal(chipVariant({ variant: "other" }), "chip");
  assert.equal(chipIsOn({ state: "on" }), true);
  assert.equal(chipIsOn({ state: "off" }), false);
  assert.equal(chipIsOn(undefined), false);
});

test("toggle chip label: plain, template result, name fallback", () => {
  const cfg = { label_on: "linked {{ x }}", label_off: "unlinked" };
  assert.equal(chipLabel(cfg, true, { label_on: "linked +2" }), "linked +2");
  assert.equal(chipLabel(cfg, true, {}), "");
  assert.equal(chipLabel(cfg, false, {}), "unlinked");
  assert.equal(chipLabel({}, true, {}, "Link"), "Link");
  assert.equal(chipLabel({ label_on: "  on " }, true), "on");
});
