import test from "node:test";
import assert from "node:assert/strict";
import { arrangeSections } from "../src/utils/editor-sections.js";

const section = (title, ...names) => ({ title, fields: names.map((name) => ({ name })) });
const short = ({ top, sections, listAt }) => [top.map((f) => f.name).join(" "), ...sections.map((s) => `${s.title}: ${s.fields.map((f) => f.name).join(" ")}`), listAt];

test("the sections get the standard order and names", () => {
  assert.deepEqual(
    short(arrangeSections([
      section("e_setup", "entity", "size", "name"),
      section("e_disabled", "disabled_when"),
      section("e_actions", "tap_action", "hold_action"),
      section("e_appearance", "color"),
      section("e_ranges", "ranges"),
      section("e_custom_styles", "styles"),
    ])),
    ["entity name", "e_content: size", "e_ranges: ranges", "e_appearance: color", "e_interactions: tap_action hold_action", "e_more: disabled_when styles", 1],
  );
});

test("a tap action in another section goes to Interactions", () => {
  assert.deepEqual(short(arrangeSections([section("e_content", "entity", "unit"), section("e_behavior", "step", "tap_action")])), [
    "entity", "e_content: unit", "e_behavior: step", "e_interactions: tap_action", 1,
  ]);
});

test("one section shows without a heading, but More keeps its own", () => {
  assert.deepEqual(short(arrangeSections([section("e_heading", "heading", "icon", "tap_action")])), ["heading icon tap_action", 0]);
  assert.deepEqual(short(arrangeSections([section("e_content", "entity"), section("e_ma_title", "attributes")])), ["entity", "e_more: attributes", 0]);
  assert.deepEqual(short(arrangeSections([])), ["", 0]);
});

test("an only section stays below the list of a card that is a list", () => {
  const { top, sections, listAt } = arrangeSections([{ ...section("ed_layout", "joined"), belowList: true }]);
  assert.deepEqual([top, sections.map(({ title, expanded }) => [title, expanded]), listAt], [[], [["ed_layout", true]], 0]);
});

test("no field gets lost, and the first section is open only without fields above it", () => {
  const own = [section("e_scale", "max"), section("e_appearance", "color")];
  assert.deepEqual(arrangeSections(own).sections.map((s) => s.expanded), [true, false]);
  assert.deepEqual(arrangeSections([section("e_content", "entity", "a"), ...own]).sections.map((s) => s.expanded), [false, false, false]);
});
