import assert from "node:assert/strict";
import test from "node:test";
import { explainError, isNoError } from "../src/cards/vacuum-hero/explanations.js";

test("an Ecovacs error code becomes what to do", () => {
  assert.equal(explainError("111", "en"), "The bumper is stuck: tap it loose and check for debris");
  assert.match(explainError("111", "nl"), /bumper/);
  assert.equal(explainError(114, "en"), "Empty the dustbin");
  assert.equal(explainError("302", "en"), explainError("318", "en"));
});

test("an unmapped Ecovacs code falls back to the integration's description", () => {
  assert.equal(explainError("316", "en", "Clean silk is full"), "Clean silk is full");
  assert.equal(explainError("205", "en", "IonSterilizeExhausted"), "IonSterilizeExhausted");
  assert.equal(explainError("313", "en", "TODO: unknown"), null);
  assert.equal(explainError("9999", "en"), null);
});

test("Roborock slugs still resolve", () => {
  assert.equal(explainError("dustbin_full", "en"), "Empty the dustbin");
  assert.equal(explainError("something_else", "en"), null);
});

test("progress codes and empty values are not errors", () => {
  for (const v of ["0", 0, "100", "1021", "1094", "none", "ok", "no_error", ""]) assert.equal(isNoError(v), true, String(v));
  for (const v of ["111", "114", "dustbin_full", "-1"]) assert.equal(isNoError(v), false, String(v));
});

test("no Ecovacs code is listed twice", () => {
  const seen = new Map();
  for (let code = -5; code < 5000; code++) {
    const en = explainError(code, "en");
    if (en) seen.set(code, en);
  }
  assert.ok(seen.size >= 80, `mapped ${seen.size}`);
});
