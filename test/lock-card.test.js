import test from "node:test";
import assert from "node:assert/strict";
import { find, openCard, text } from "./helpers/card.js";
import { t } from "../src/utils/i18n.js";
await import("../src/cards/lock/index.js");

const open = (state, config, more) => openCard("lock", { entity: "lock.door", open_action: { action: "toggle" }, ...config }, { "lock.door": state }, more);

for (const state of ["unavailable", "unknown"]) {
  test(`${state}: the card shows no position of the lock`, () => {
    for (const language of ["en", "nl"]) {
      const more = { language, locale: { language } };
      const card = open(state, {}, more).drawn();
      assert.equal(text(find(card, ".gone")), t("unavailable", more));
      assert.equal(find(card, "materia-drag-confirm"), undefined);
      assert.doesNotMatch(find(card, "ha-icon").props.icon, /lock/);
      assert.equal(find(card, ".open-btn").attrs.disabled, "");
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
