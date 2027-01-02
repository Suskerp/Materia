import test from "node:test";
import assert from "node:assert/strict";
import { click, findAll, openCard, text } from "./helpers/card.js";
await import("../src/cards/chips/index.js");

const chips = [{ label: "Day", value: "day" }, { label: "Link", value: "day", entity: "switch.link" }, { entity: "switch.gone" }];
const open = (link) => openCard("chips", { entity: "input_select.a", chips }, { "input_select.a": "day", "switch.link": link });
const pressed = (card) => findAll(card.drawn(), ".chip").map((chip) => chip.attrs["aria-pressed"]);

test("a chip with its own entity follows that entity, not the selection", () => {
  assert.deepEqual(pressed(open("off")), ["true", "false", "false"]);
  assert.deepEqual(pressed(open("on")), ["true", "true", "false"]);
});

test("a tap on that chip switches its entity", () => {
  const card = open("off");
  click(findAll(card.drawn(), ".chip")[1]);
  assert.match(card.calls[0]?.service, /\.toggle$/);
  assert.equal(card.calls[0]?.entity, "switch.link");
});

test("a chip without a label has the name of its entity", () => {
  assert.match(text(findAll(open("on").drawn(), ".chip")[2]), /switch\.gone/);
});
