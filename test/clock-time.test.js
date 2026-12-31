// A clock time follows the 12 or 24-hour clock of the profile. See docs/PERFORMANCE.md.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { join } from "node:path";

const root = fileURLToPath(new URL("../src", import.meta.url));

test("every clock time uses clockOptions", () => {
  const wrong = [];
  for (const file of readdirSync(root, { recursive: true }).filter((name) => name.endsWith(".js"))) {
    const code = readFileSync(join(root, file), "utf8");
    for (const { index } of code.matchAll(/toLocaleTimeString\(/g)) {
      if (!code.slice(index, index + 200).includes("clockOptions(")) wrong.push(`${file}:${code.slice(0, index).split("\n").length}`);
    }
  }
  assert.deepEqual(wrong, []);
});
