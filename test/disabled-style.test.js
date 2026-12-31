import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, globSync } from "node:fs";
import { dirname, join } from "node:path";

test("each card with disabled_when has a style for it", () => {
  const missing = globSync("src/{cards,elements}/*/index.js").filter((file) => {
    if (!readFileSync(file, "utf8").includes("DisabledMixin(")) return false;
    const folder = dirname(file);
    const source = readdirSync(folder)
      .filter((name) => name.endsWith(".js") && !name.includes("editor"))
      .map((name) => readFileSync(join(folder, name), "utf8"))
      .join("");
    return !/disabledConditionStyles|card-disabled/.test(source);
  });
  assert.deepEqual(missing, []);
});
