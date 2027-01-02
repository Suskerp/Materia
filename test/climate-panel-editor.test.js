import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { t } from "../src/utils/i18n.js";
import "../src/utils/i18n-editor.js";

const source = (name) => readFileSync(new URL(`../src/cards/climate-panel/${name}.js`, import.meta.url), "utf8");

test("each text of the editor is in both languages", () => {
  for (const [, key] of source("editor").matchAll(/"((?:ed?|f)_\w+)"/g)) {
    for (const language of ["en", "nl"]) assert.notEqual(t(key, { language }), key, key);
  }
});

test("the card gives the control and the mode buttons their options", () => {
  const card = source("index");
  assert.ok(card.includes("show_current: this.config.show_current"));
  // One group draws the modes of a thermostat and those of a humidifier.
  assert.equal([...card.matchAll(/size: this\._modeSize/g)].length, 1);
});
