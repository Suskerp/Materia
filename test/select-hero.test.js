import test from "node:test";
import assert from "node:assert/strict";
import { find, openCard } from "./helpers/card.js";
await import("../src/cards/select-hero/index.js");

const blurb = (options, state) => find(openCard("select-hero", { entity: "select.mode", options }, { "select.mode": state }).drawn(), ".blurb");

test("the line below the name has its place only when an option has a text", () => {
  assert.equal(blurb([{ value: "Fast" }, { value: "Deep" }], "Fast"), undefined);
  const options = [{ value: "Fast", secondary: "One pass" }, { value: "Deep" }];
  assert.ok(blurb(options, "Fast"));
  assert.ok(blurb(options, "Deep"));
});
