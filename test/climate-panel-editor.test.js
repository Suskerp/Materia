import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { SECTION_CARDS } from "../src/cards/climate-panel/section-cards.js";
import { t } from "../src/utils/i18n.js";
import "../src/utils/i18n-editor.js";

const source = (name) => readFileSync(new URL(`../src/cards/climate-panel/${name}.js`, import.meta.url), "utf8");

test("the editor offers each card that a row with settings takes", () => {
  const text = source("row-editor");
  const list = text.slice(text.indexOf("SETTING_TYPES"), text.indexOf("export const kindOf"));
  const offered = [...list.matchAll(/"(custom:materia-[\w-]+)"/g)].map((match) => match[1]);
  assert.deepEqual(offered.sort(), [...SECTION_CARDS].sort());
});

test("each text of the editor is in both languages", () => {
  for (const name of ["editor", "row-editor"]) {
    for (const [, key] of source(name).matchAll(/"((?:ed?|f)_\w+)"/g)) {
      for (const language of ["en", "nl"]) assert.notEqual(t(key, { language }), key, `${name}: ${key}`);
    }
  }
});

test("the card gives the control and the mode buttons their options", () => {
  const card = source("index");
  assert.ok(card.includes("show_current: this.config.show_current"));
  // One group draws the modes of a thermostat and those of a humidifier.
  assert.equal([...card.matchAll(/size: this\._modeSize/g)].length, 1);
});
