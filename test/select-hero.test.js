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

test("the small card without texts has the name and the buttons only", () => {
  const drawn = (variant, option) => openCard("select-hero", { entity: "select.mode", name: "Mode", variant, options: [option] }, { "select.mode": "low" }).drawn();
  const option = { value: "low", label: "Low" };
  const small = drawn("sidekick", option);
  assert.ok(find(small, ".name") && !find(small, ".head"));
  assert.ok(find(drawn("sidekick", { ...option, secondary: "Text" }), ".head"));
  assert.ok(find(drawn("hero", option), ".head"));
});

test("the small variant has the background of the cards around it", async () => {
  const { SHELL_PAIR } = await import("../src/cards/select-hero/shell.js");
  assert.match(SHELL_PAIR.sidekick.bg, /^var\(--ha-card-background/);
});
