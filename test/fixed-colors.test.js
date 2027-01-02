import assert from "node:assert/strict";
import { readdir, readFile } from "node:fs/promises";
import test from "node:test";

/* Each color of a card is a token of the theme. The theme can then adapt it, and light and dark mode work. */

/** Fixed colors with a reason. The text is a part of the line. */
const ALLOWED = [
  ["src/materia.js", "", "the name of Materia in the browser console"],
  ["src/utils/palette.js", "const OLD_INK", "recognizes the color in older configs"],
  ["src/utils/smart-editor.js", ".placeholder=", "an example of what the user can type"],
];

const FIXED = /#(?:[\da-f]{8}|[\da-f]{6}|[\da-f]{3,4})\b|\b(?:rgba?|hsla?|oklch)\(\s*[\d.]/gi;
/** A value behind one of these is only for a theme that does not have the token. */
const THEME_TOKEN = /var\(\s*--(?:md-sys|md-ref|ha|mdc|mush|card|state|primary|secondary|divider|disabled|error|paper|rgb|accent|text|sidebar|app)[\w-]*\s*,[^;]*$/;
/** `token("--md-sys-…", "#…")` and `cust("…", "…", "#…")` of the palette make such a value too. */
const PALETTE = /\b(?:token|cust|on)\([^;]*$/;
const WITHOUT_HUE = /\b(?:box-shadow|text-shadow|mask-image|mask|drop-shadow)\b|^\s*0 \d+px/;

export function fixedColors(source) {
  const faults = [];
  const code = source.replace(/\/\*[\s\S]*?\*\//g, (comment) => comment.replace(/[^\n]/g, " "));
  for (const [index, line] of code.split("\n").entries()) {
    if (/^\s*(?:\/\/|import )/.test(line) || WITHOUT_HUE.test(line)) continue;
    for (const { index: at, 0: color } of line.matchAll(FIXED)) {
      const before = line.slice(0, at);
      // `url(#id)` and `href="#id"` are names, not colors.
      if (/(?:url\(|href=")$/.test(before)) continue;
      if (inside(before, THEME_TOKEN) || PALETTE.test(before)) continue;
      faults.push({ line: index + 1, color, text: line.trim() });
    }
  }
  return faults;
}

/** True when the end of `before` is inside a `var()` of the theme that is still open. */
function inside(before, pattern) {
  const found = pattern.exec(before);
  if (!found) return false;
  let open = 0;
  for (const sign of found[0]) open += sign === "(" ? 1 : sign === ")" ? -1 : 0;
  return open > 0;
}

test("no card has a fixed color", async () => {
  const faults = [];
  for (const name of await readdir("src", { recursive: true })) {
    const file = `src/${name.replaceAll("\\", "/")}`;
    if (!file.endsWith(".js")) continue;
    for (const fault of fixedColors(await readFile(file, "utf8"))) {
      if (ALLOWED.some(([path, text]) => path === file && fault.text.includes(text))) continue;
      faults.push(`${file}:${fault.line} ${fault.color}: ${fault.text.slice(0, 110)}`);
    }
  }
  assert.deepEqual(faults, [], "use a token, or add a color to src/custom_colors.json");
});

test("the check finds a fixed color, and accepts a token", () => {
  for (const line of ["color: #1b1b1b;", "--al: var(--materia-alert, #f2c94c);", "fill: color-mix(in srgb, var(--md-sys-color-primary) 50%, #fff4cf);", "background: rgba(20, 30, 40, 0.5);"]) {
    assert.equal(fixedColors(line).length, 1, line);
  }
  for (const line of ["color: var(--md-sys-color-primary, #6750a4);", "color: var(--al, var(--md-sys-cust-color-weather-sun, #f2b500));", "box-shadow: 0 1px 2px rgba(0, 0, 0, 0.3);", "fill: url(#abc);", "/* #1b1b1b */"]) {
    assert.deepEqual(fixedColors(line), [], line);
  }
});
