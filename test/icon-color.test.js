import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";

// An icon has the color of the text beside it. Only a whole surface gets a color.
// These are not icons beside a text: a control, or the mark of a fault with its text.
const KNOWN = [
  ".icon-button.danger", // a button that deletes
  ".icon-cell ha-icon", // the mark of a checkbox
  ".iconbtn.ring",
  ".danger",
  ".prow.all.off, .prow.all.off ha-icon",
  ".zrow.sensing > ha-icon, .zrow.sensing .zstate",
  ".zrow.safety-fault > ha-icon, .zrow.safety-fault .zname",
  ".zrow.bypassed > ha-icon, .zrow.bypassed .zname",
];
const NEUTRAL = /on-surface|on-variant|inherit|currentColor|--on-|-on-|text-color/;

test("no card colors only an icon", () => {
  const found = [];
  for (const file of readdirSync(new URL("../src", import.meta.url), { recursive: true }).filter((name) => /\.js$/.test(name) && !/editor/.test(name))) {
    const source = readFileSync(new URL(`../src/${file}`, import.meta.url), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
    for (const [, selector, body] of source.matchAll(/([^{};`]*(?:icon|glyph|avatar)[^{};`]*)\{([^{}]*)\}/g)) {
      const color = body.match(/(?<![-\w])color:\s*([^;]+);/)?.[1];
      const name = selector.trim().replace(/\s+/g, " ");
      if (color && !NEUTRAL.test(color) && !/background/.test(body) && !KNOWN.includes(name)) found.push(`${file}: ${name} { color: ${color} }`);
    }
  }
  assert.deepEqual(found, []);
});
