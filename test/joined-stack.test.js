import assert from "node:assert/strict";
import { test } from "node:test";
import { find, findAll, openCard, text } from "./helpers/card.js";
window.loadCardHelpers = () => new Promise(() => {});
for (const name of ["stack", "glance-tile"]) await import(`../src/cards/${name}/index.js`);
const { places } = await import("../src/cards/stack/index.js");

/** The square corners of each place: t(op), b(ottom), s(tart), e(nd). */
const inside = (n, columns) => places(n, columns).cards.map((place) => ["top", "bottom", "start", "end"].filter((side) => place[side]).map((side) => side[0]).join(""));
const spans = (n, columns) => places(n, columns).cards.map((place) => place.span / places(n, columns).tracks);

test("the corners of a group follow the place in the grid", () => {
  assert.deepEqual(inside(1, 2), [""]);
  assert.deepEqual(inside(2, 2), ["e", "s"]);
  assert.deepEqual(inside(3, 2), ["be", "bs", "t"]);
  assert.deepEqual(inside(4, 2), ["be", "bs", "te", "ts"]);
  assert.deepEqual(inside(5, 2), ["be", "bs", "tbe", "tbs", "t"]);
  assert.deepEqual(inside(3, 1), ["b", "tb", "t"]);
});

test("the last row fills the width", () => {
  assert.deepEqual(spans(3, 2), [0.5, 0.5, 1]);
  assert.deepEqual(spans(5, 3), [1 / 3, 1 / 3, 1 / 3, 1 / 2, 1 / 2]);
  assert.deepEqual(spans(4, 2), [0.5, 0.5, 0.5, 0.5]);
  assert.deepEqual(spans(1, 3), [1]);
});

const fake = () => {
  const style = {};
  const classes = new Set();
  return {
    style: { set: style, setProperty: (name, value) => (style[name] = value), removeProperty: (name) => delete style[name] },
    classes,
    classList: { toggle: (name, on) => classes[on ? "add" : "delete"](name) },
  };
};
const stack = (config, home = {}) => {
  const card = openCard("stack", { joined: true, columns: 2, cards: [], ...config }, home);
  card._cards = config.cards.map(fake);
  return card;
};
const bottom = (el) => el.style.set["--materia-corner-bottom"];

test("a card that is not visible has no place in the group", () => {
  const cards = [{ type: "a" }, { type: "b", visibility: [{ condition: "state", entity: "switch.a", state: "on" }] }, { type: "c" }];
  const off = stack({ cards }, { "switch.a": "off" });
  off.drawn();
  assert.deepEqual(off._cards.map((el) => el.classes.has("off")), [false, true, false]);
  assert.equal(bottom(off._cards[0]), "var(--stack-bottom)", "the first card is now in the last row");
  const on = stack({ cards }, { "switch.a": "on" });
  on.drawn();
  assert.equal(bottom(on._cards[0]), "4px");
  off.preview = true;
  off.drawn();
  assert.equal(off._cards[1].classes.has("off"), false, "the preview of the editor shows all cards");
});

test("a card that hides itself has no place either", () => {
  const card = stack({ cards: [{ type: "a" }, { type: "b" }, { type: "c" }] });
  card._cards[2].hidden = true;
  card.drawn();
  assert.equal(bottom(card._cards[0]), "var(--stack-bottom)");
});

test("only a card that cannot read its corners gets them in another way", () => {
  const card = stack({ cards: [{ type: "tile" }, { type: "custom:materia-card" }] });
  card.drawn();
  assert.deepEqual(card._cards.map((el) => el.classes.has("surface")), [true, false]);
});

test("a grid without a group has the same places, its own space and no inside corners", () => {
  const cards = [{ type: "a" }, { type: "b" }, { type: "c" }];
  const card = stack({ cards, joined: false, gap: 8 });
  const { class: names, style } = find(card.drawn(), ".stack").attrs;
  assert.match(names, /\bgrid\b/);
  assert.match(style, /gap:8px;.*repeat\(2,/);
  assert.deepEqual(card._cards.map((el) => el.style.gridColumn), ["span 1", "span 1", "span 2"]);
  assert.equal(bottom(card._cards[0]), undefined);
  assert.deepEqual(card._cards.map((el) => el.classes.has("grow")), [false, false, false]);
  const row = stack({ cards, joined: false, direction: "row" });
  assert.doesNotMatch(find(row.drawn(), ".stack").attrs.class, /\bgrid\b/, "a row does not read `columns`");
});

const tile = (state, config) => find(openCard("glance-tile", { variant: "binary", entity: "binary_sensor.a", ...config }, { "binary_sensor.a": state }).drawn(), ".rect-tile");

test("a status tile with `neutral` keeps its color, and the word and the star show the state", () => {
  assert.match(tile("on").attrs.class, /active/);
  const on = tile("on", { neutral: true });
  assert.doesNotMatch(on.attrs.class, /active/);
  assert.equal(text(find(on, ".big")), "on");
  assert.equal(findAll(on, ".spin").length, 1);
  assert.match(find(on, ".binary-star").attrs.class, /\bon\b/);
  assert.doesNotMatch(find(tile("off", { neutral: true }), ".binary-star").attrs.class, /\bon\b/);
});

test("an unavailable status tile has the layout of the others", () => {
  const gone = tile("unavailable");
  assert.match(gone.attrs.class, /binary/);
  assert.equal(text(find(gone, ".word")), "Unavailable");
});

test("the second line of a switch has the quiet color, unless the row has its own color", async () => {
  await import("../src/cards/switch/index.js");
  const quiet = (config) => find(openCard("switch", { entity: "switch.a", ...config }, { "switch.a": "on" }).drawn(), ".row").attrs.class.includes("quiet");
  assert.deepEqual([{}, { color: "transparent" }, { color: "red" }, { color_on: "white" }].map(quiet), [true, true, false, false]);
});
