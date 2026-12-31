import test from "node:test";
import assert from "node:assert/strict";
import { openCard } from "./helpers/card.js";
for (const name of ["alarm", "lock", "confirm"]) await import(`../src/cards/${name}/index.js`);
const { OptimismBus } = await import("../src/utils/optimism-bus.js");

/** The gesture of the alarm card removes its listeners from these. */
globalThis.document ??= { body: { style: {} }, documentElement: { style: { removeProperty() {} } } };
for (const target of [window, document]) target.removeEventListener ??= () => {};

const settled = () => new Promise((done) => setTimeout(done, 10));

/** Runs the command of a card in a home that refuses it. The state of the card and what the other cards read must then be the real ones. */
function refused(name, entity, state, run, shown, attributes = {}) {
  test(`${name}: a refused action shows the real state again, also on the other cards of the entity`, async () => {
    const card = openCard(name, { entity }, { [entity]: [state, attributes] }, { refuse: true });
    const before = shown(card);
    run(card);
    assert.equal(card.calls.length, 1);
    assert.notEqual(shown(card), before);
    await settled();
    for (const timer of ["_pendingTimer", "_pinTimer"]) clearTimeout(card[timer]);
    assert.equal(shown(card), before);
    assert.equal(OptimismBus.peek(entity, state), null);
  });
}

refused("alarm", "alarm_control_panel.home", "armed_away", (card) => {
  card._holdMode = card._activeMode;
  card._commit();
}, (card) => card._state, { supported_features: 3 });
refused("lock", "lock.front", "unlocked", (card) => card._confirm(), (card) => card._transitioning);
refused("confirm", "switch.pump", "off", (card) => card._commit(), (card) => card._active);
