import test from "node:test";
import assert from "node:assert/strict";
import { followSelected, tabNames } from "../src/cards/tabs/model.js";

test("a tab without a text, or with the text of an earlier tab, uses its place", () => {
  assert.deepEqual(tabNames(["Rooms", { label: "Map", value: "map" }, { label: "D", value: 0 }]), ["Rooms", "map", "0"]);
  assert.deepEqual(tabNames([{ label: "" }, {}, { label: "A" }, { label: "B", value: "A" }]), ["#1", "#2", "A", "#4"]);
});

test("the tab that opens first stays the same tab", () => {
  const [a, b, c] = [{ label: "A" }, { label: "B" }, { icon: "mdi:map" }];
  assert.equal(followSelected("B", [a, b], [a, { label: "Bee" }]), "Bee");
  assert.equal(followSelected("B", [a, b], [a, { label: "" }]), "#2");
  assert.equal(followSelected("#2", [a, { label: "" }], [a, { label: "Bee" }]), "Bee");
  assert.equal(followSelected("#3", [a, b, c], [c, a, b]), "#1");
  assert.equal(followSelected("B", [a, b], [a]), "B");
  assert.equal(followSelected("C", [a, b], [a, { label: "Bee" }]), "C");
});
