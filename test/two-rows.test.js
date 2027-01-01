import test from "node:test";
import assert from "node:assert/strict";
import { find, findAll, openCard } from "./helpers/card.js";
import { firstRow, outerCorners } from "../src/utils/two-rows.js";
for (const path of ["elements/button-group", "cards/select-hero"]) await import(`../src/${path}/index.js`);

test("a group that fits has one row, and a wider group has two balanced rows", () => {
  assert.equal(firstRow([100, 100, 100], 304), 0);
  assert.equal(firstRow([100, 100, 100, 100], 320), 2);
  assert.equal(firstRow([80, 80, 80, 80, 80], 320), 3);
  assert.equal(firstRow([200, 60, 60, 60], 320), 1, "the widest row decides");
  assert.equal(firstRow([400], 320), 0);
});

test("the outer corners are those of the whole group", () => {
  const corners = (n, first) => Array.from({ length: n }, (_, i) => outerCorners(i, n, first).map(Number).join(""));
  assert.deepEqual(corners(3, 0), ["1001", "0000", "0110"]);
  assert.deepEqual(corners(4, 2), ["1000", "0100", "0001", "0010"]);
  assert.deepEqual(corners(1, 0), ["1111"]);
});

test("button group and select hero: a break after the first row", () => {
  for (const [name, button] of [["button-group", "button"], ["select-hero", "button"]]) {
    const card = openCard(name, { entity: "select.a" }, { "select.a": ["a", { options: ["a", "b", "c", "d"] }] });
    assert.equal(find(card.drawn(), ".row-break"), undefined, name);
    card._rows.first = 2;
    assert.ok(find(card.drawn(), ".row-break"), name);
    assert.ok(find(card.drawn(), ".two-rows"), name);
    assert.equal(findAll(card.drawn(), button).length, 4, "the row for the measurement has no buttons");
  }
});
