import test from "node:test";
import assert from "node:assert/strict";
import { find, openCard, text } from "./helpers/card.js";
await import("../src/cards/alarm/index.js");

const PANEL = "alarm_control_panel.home";
const zone = (n) => `binary_sensor.zone_${n}`;
function alarm(home, config) {
  const card = openCard("alarm", { entity: PANEL, ...config }, { [PANEL]: ["disarmed", { supported_features: 3, code_arm_required: false }], ...home });
  card.drawn();
  return card;
}

test("a carbon monoxide detector is always active", () => {
  const card = alarm({ [zone(1)]: ["on", { device_class: "carbon_monoxide" }] }, { zones: [{ entity: zone(1) }] });
  assert.match(text(card.drawn()), /needs? attention/);
});

test("an armed panel can always be disarmed, also when the card has no button for its state", () => {
  const active = (state) => !!alarm({ [PANEL]: state }, { modes: ["home", "away"] })._activeMode;
  assert.deepEqual([active("armed_night"), active("disarming")], [true, true]);
});

test("a detector that is bypassed is not OK", () => {
  const smoke = { device_class: "smoke" };
  const card = alarm({ [zone(1)]: ["off", smoke], [zone(2)]: ["bypassed", smoke] }, { zones: [{ entity: zone(1) }, { entity: zone(2) }] });
  assert.doesNotMatch(text(card.drawn()), /\bOK\b/);
});

test("a detector that does not answer is not OK, also when the card hides such zones", () => {
  const card = alarm({ [zone(1)]: ["off", { device_class: "smoke" }], [zone(3)]: "unavailable" }, { show_unavailable: false, zones: [{ entity: zone(1) }, { entity: zone(3), safety: true }] });
  assert.doesNotMatch(text(card.drawn()), /\bOK\b/);
});

test("the card offers Bypass only with an action for it", () => {
  const open = { "binary_sensor.zone1state": ["on", { device_class: "door" }] };
  const skippable = (bypass_action) => alarm(open, { zones: [{ entity: "binary_sensor.zone1state" }], bypass_action })._zones[0].skippable;
  assert.equal(skippable({ action: "none" }), false);
  assert.equal(skippable({ action: "perform-action", perform_action: "script.bypass", data: { zone: "{zone}" } }), true);
});

test("the keyboard also opens the code dialog", () => {
  const card = alarm({ [PANEL]: ["disarmed", { supported_features: 3, code_format: "number", code_arm_required: true }] });
  find(card.drawn(), ".mode").on.keydown({ key: "Enter", preventDefault() {}, stopPropagation() {}, currentTarget: null });
  assert.deepEqual(card.opened, [PANEL]);
});

test("a zone that is jammed or closing is not ready", () => {
  const card = alarm({ "lock.front": "jammed", "cover.blind": "closing" }, { zones: [{ entity: "lock.front" }, { entity: "cover.blind" }] });
  assert.deepEqual(card._zones.map((z) => z.open), [true, true]);
});
