import test from "node:test";
import assert from "node:assert/strict";
import { findAll, openCard, text } from "./helpers/card.js";
await import("../src/cards/schedule/index.js");

const triggers = [{ key: "leave", label: "Everyone leaves", icon: "mdi:walk" }];
const save = { action: "perform-action", perform_action: "script.save" };
const open = (config = {}) => openCard("schedule", { presentation: "sheet", name: "Next clean", confirm_action: save, ...config }, {});
const canSave = (card) => card._hasSelection;

test("the switch between time and event is there only with events", () => {
  assert.doesNotMatch(text(open().drawn()), /Event/);
  assert.equal(findAll(open().drawn(), "materia-button-group").length, 0);
  assert.equal(findAll(open({ triggers }).drawn(), "materia-button-group").length, 1);
  assert.equal(findAll(open({ triggers, show_triggers: false }).drawn(), "materia-button-group").length, 0);
});

test("nothing can be saved before a choice", () => {
  const card = open({ triggers });
  assert.equal(canSave(card), false);
  card._pick = "p0";
  assert.equal(canSave(card), true);
  card._mode = "event";
  assert.equal(canSave(card), false);
  card._event = "leave";
  assert.equal(canSave(card), true);
});

test("a time of your own in the past cannot be saved", () => {
  const card = open();
  Object.assign(card, { _pick: "custom", _viewY: 2020 });
  assert.equal(canSave(card), false);
  card._viewY = 2099;
  assert.equal(canSave(card), true);
});

test("a weekly repeat needs a day, and an event does not repeat", () => {
  const card = open({ triggers });
  Object.assign(card, { _pick: "p0", _repeating: true, _days: Array(7).fill(false) });
  assert.equal(canSave(card), false);
  card._days = [true, false, false, false, false, false, false];
  assert.deepEqual(card._actionContext().weekdays, ["mon"]);
  Object.assign(card, { _mode: "event", _event: "leave" });
  assert.deepEqual(card._actionContext().weekdays, []);
  assert.equal(card._actionContext().repeat, false);
});

test("a save that fails keeps the pop-up open and says so", async () => {
  const card = open();
  card._pick = "p0";
  let closed = 0;
  card._dismiss = () => { closed += 1; };
  card._handleAction = async () => ({ ok: false, error: { message: "No connection" } });
  await card._commit();
  assert.equal(closed, 0);
  assert.equal(card._commitError, "No connection");
  assert.equal(canSave(card), true);
  card._handleAction = async () => ({ ok: true });
  await card._commit();
  assert.equal(closed, 1);
});

test("what is scheduled shows, and Remove only with an action", () => {
  assert.match(text(open({ pending: "Mon 09:00", clear_action: save }).drawn()), /Mon 09:00.*Remove/s);
  assert.doesNotMatch(text(open({ pending: "Mon 09:00" }).drawn()), /Remove/);
});

test("the card closes the Materia sheet around it, or else a Browser Mod pop-up", () => {
  const done = [];
  for (const [handled, config] of [[true], [false], [true, { close_action: { action: "none" } }]]) {
    const card = open(config);
    card.dispatchEvent = () => !handled;
    card._handleAction = (action) => done.push(action.action);
    card._dismiss();
  }
  assert.deepEqual(done, ["fire-dom-event", "none"]);
});
