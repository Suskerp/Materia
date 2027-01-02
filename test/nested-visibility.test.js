import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";

const CARDS = new URL("../src/cards/", import.meta.url);
const read = (name, file) => readFileSync(new URL(`${name}/${file}`, CARDS), "utf8");

test("a card that reads `visibility` of the cards inside it has a field for it", () => {
  const parents = readdirSync(CARDS).filter((name) => existsSync(new URL(`${name}/editor.js`, CARDS)) && /\]?\?\.visibility\b/.test(read(name, "index.js")));
  assert.deepEqual(parents, ["hero", "stack"]);
  for (const name of parents) assert.match(read(name, "editor.js"), /<materia-card-list-editor[^]*?\n\s+conditions\n/, name);
});
