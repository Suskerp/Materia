import test from "node:test";
import assert from "node:assert/strict";
import { actedOn, click, find, openCard, text } from "./helpers/card.js";
import { t } from "../src/utils/i18n.js";
await import("../src/cards/lock/index.js");

const open = (state, config, more) => openCard("lock", { entity: "lock.door", open_action: { action: "toggle" }, ...config }, { "lock.door": state }, more);

for (const state of ["unavailable", "unknown"]) {
  test(`${state}: the card shows no position of the lock`, () => {
    for (const language of ["en", "nl"]) {
      const more = { language, locale: { language } };
      const card = open(state, {}, more).drawn();
      assert.equal(text(find(card, ".title")), t("unavailable", more));
      assert.ok(find(card, ".gone"));
      assert.equal(find(card, "materia-drag-confirm"), undefined);
      assert.doesNotMatch(find(card, "ha-icon").props.icon, /lock/);
      assert.equal(find(card, ".open-btn").props.config.disabled, true);
    }
  });
}

test("a lock that stops answering during a command shows that, and not the command", () => {
  const card = open("unavailable");
  card._pending = true;
  assert.equal(find(card.drawn(), ".working"), undefined);
  assert.equal(card._transitioning, null);
});

test("a locked lock keeps its icon and its gesture", () => {
  const card = open("locked").drawn();
  assert.equal(find(card, ".gone"), undefined);
  assert.equal(find(card, "ha-icon").props.icon, "m3o:lock");
  assert.equal(find(card, "materia-drag-confirm").props.label, t("lock_slide_to_unlock", { language: "en" }));
});

for (const state of ["locked", "unlocked", "locking", "jammed"]) {
  test(`${state}: the door opens after a hold, and not after a tap`, () => {
    for (const [language, label] of [["en", "Hold to open"], ["nl", "Houd vast om te openen"]]) {
      const card = open(state, { open_action: { action: "toggle", entity: "switch.door" } }, { language, locale: { language } });
      const button = () => find(card.drawn(), ".open-btn");
      assert.deepEqual([button().props.config.confirm, button().props.config.label, button().props.config.disabled], ["hold", label, false]);
      click(button(), card);
      assert.equal(actedOn(card), "");
      assert.equal(button().props.config.label, t("al_hint_holding", { language }));
      button().on.confirm.call(card);
      assert.equal(actedOn(card), "switch.door");
      card.disconnectedCallback();
    }
  });
}

test("the state is the title, and the line below it has the name and the time", () => {
  for (const [language, title, line] of [["en", "Locked", /^Front door, since /], ["nl", "Op slot", /^Front door, sinds /]]) {
    const card = open("locked", { name: "Front door" }, { language, locale: { language } });
    card.hass.states["lock.door"].last_changed = new Date().toISOString();
    const drawn = card.drawn();
    assert.equal(text(find(drawn, ".title")), title);
    assert.match(text(find(drawn, ".secondary")), line);
  }
});

test("while the lock moves, the title says so and the track has no text", () => {
  const card = open("locked");
  card._lastFamily = "locked";
  card.hass.states["lock.door"].state = "unlocking";
  const drawn = card.drawn();
  assert.equal(text(find(drawn, ".title")), t("lock_unlocking", { language: "en" }));
  assert.equal(find(drawn, "materia-drag-confirm").props.label, "");
});
