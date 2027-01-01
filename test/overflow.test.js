import test from "node:test";
import assert from "node:assert/strict";
import { find, findAll, openCard, text } from "./helpers/card.js";
for (const path of ["elements/button-group", "cards/select-hero"]) await import(`../src/${path}/index.js`);
const { splitOptions, outerCorners } = await import("../src/utils/overflow.js");

const row = (...args) => splitOptions(...args).row;

test("options that do not fit go in the menu, and the selected one stays in the row", () => {
  const five = [80, 80, 80, 80, 80];
  assert.deepEqual(splitOptions(five, 408, 48), { row: [0, 1, 2, 3, 4], rest: [], tight: false });
  assert.deepEqual(splitOptions(five, 320, 48), { row: [0, 1, 2], rest: [3, 4], tight: false });
  assert.deepEqual(row(five, 320, 48, [1]), [0, 1, 2]);
  assert.deepEqual(row(five, 320, 48, [4]), [0, 1, 4], "in the place of the last visible one");
  assert.deepEqual(row([80, 80, 80, 80, 130], 320, 48, [4]), [0, 4], "a wide option takes more room");
  assert.deepEqual(row(five, 320, 48, [2, 3, 4]), [2, 3, 4], "a group can have more than one active option");
});

test("at least two options stay in the row", () => {
  assert.deepEqual(splitOptions([80, 80, 80], 120, 48, [2]), { row: [0, 2], rest: [1], tight: true });
  assert.deepEqual(splitOptions([80, 80], 120, 48), { row: [0, 1], rest: [], tight: true });
  assert.deepEqual(splitOptions([400], 320, 48).row, [0]);
});

test("only the first and the last button have corners of the group", () => {
  const corners = (n) => Array.from({ length: n }, (_, i) => outerCorners(i, n).map(Number).join(""));
  assert.deepEqual(corners(3), ["1001", "0000", "0110"]);
  assert.deepEqual(corners(1), ["1111"]);
});

test("button group and select hero: the last button opens a menu with the other options", () => {
  for (const name of ["button-group", "select-hero"]) {
    const card = openCard(name, { entity: "select.a" }, { "select.a": ["d", { options: ["a", "b", "c", "d"] }] });
    const shown = () => findAll(card.drawn(), "button").filter((button) => button.attrs["data-option"]).map(text);
    assert.equal(shown().length, 4, `${name}: all, before the measurement`);
    assert.equal(find(card.drawn(), ".more")?.tag === "button", false, name);
    Object.assign(card._overflow, { _available: 200, _menu: 48, _options: [60, 60, 60, 60] });
    assert.deepEqual(shown(), ["A", "D"], name);
    const more = findAll(card.drawn(), "button").at(-1);
    assert.deepEqual([more.attrs["aria-label"], more.attrs["aria-haspopup"], more.attrs["aria-expanded"]], ["More options", "menu", "false"]);
    const { items } = find(card.drawn(), "materia-options-menu").props;
    assert.deepEqual(items.map((item) => item.label), ["B", "C"]);
    items[1].pick();
    assert.deepEqual(shown(), ["A", "C"], `${name}: the chosen option is in the row`);
  }
});
