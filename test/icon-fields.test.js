import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";

const src = new URL("../src/", import.meta.url);

/** Options with "icon" in the name that are not an icon. */
const NOT_AN_ICON = /^show_|_icons$|^icon_(entity|color|shape)/;

test("each icon field is the searchable icon list of Home Assistant", () => {
  let fields = 0;
  for (const file of readdirSync(src, { recursive: true }).filter((name) => /editor|schema|look-field/.test(name) && name.endsWith(".js"))) {
    const text = readFileSync(new URL(file, src), "utf8");
    for (const match of text.matchAll(/name: "(\w*icon\w*)"/g)) {
      if (NOT_AN_ICON.test(match[1])) continue;
      fields++;
      const field = text.slice(match.index).split(/\bname: "/, 3)[1];
      // An icon with a template in it needs the template field.
      const chosen = /selector: \{ template: \{\} \} \}\s*:\s*\{/.test(field);
      assert.ok(chosen || /icon: \{/.test(field), `${file}: ${match[1]}`);
    }
  }
  assert.ok(fields > 40, `${fields} fields`);
});
