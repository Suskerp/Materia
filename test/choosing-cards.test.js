import test from "node:test";
import assert from "node:assert/strict";
import { click, find, findAll, openCard, text } from "./helpers/card.js";
for (const path of ["cards/list", "cards/bar-select", "elements/button-group", "elements/menu", "elements/clock"]) await import(`../src/${path}/index.js`);

test("button group: an option without its own action selects its value", () => {
  const group = openCard("button-group", { entity: "input_select.scene", options: [{ label: "Evening", value: "Evening" }] }, { "input_select.scene": ["Day", { options: ["Day", "Evening"] }] });
  group._playSelectionMotion = () => {};
  click(findAll(group.drawn(), "button")[0], group);
  clearTimeout(group._optimisticTimer);
  assert.deepEqual(group.calls.map(({ service, data }) => [service, data.option]), [["input_select.select_option", "Evening"]]);
});

test("bar select: the options can be in `fan_modes`", () => {
  const card = openCard("bar-select", { entity: "climate.living", attribute: "fan_mode" }, { "climate.living": ["heat", { fan_mode: "low", fan_modes: ["low", "high"] }] });
  assert.equal(findAll(card.drawn(), ".bar").length, 2);
});

test("bar select: an entity that does not answer keeps its name", () => {
  const card = openCard("bar-select", { entity: "select.mode" }, { "select.mode": ["unavailable", { friendly_name: "Mode" }] });
  assert.equal(text(find(card.drawn(), ".label")), "Mode");
});

test("menu: a list takes a template for its color", async () => {
  const connection = { subscribeMessage: async (answer, { template }) => (answer({ result: template === "{{ color }}" ? "rgb(10, 90, 160)" : "" }), () => {}) };
  const menu = openCard("menu-list", { items: ["switch.pump"], color: "{{ color }}" }, { "switch.pump": "on" }, { connection });
  Object.defineProperty(menu, "renderRoot", { value: { querySelector: () => null } });
  menu.updated(new Map([["hass"]]));
  await null;
  assert.equal(find(menu.drawn(), "button").attrs.style, "color:rgb(10, 90, 160)");
});

test("list: a row without a text yet is a row for text", () => {
  const card = openCard("list", { rows: [{ text: "" }] }, {});
  assert.ok(find(card.drawn(), ".text"));
});

test("clock: a size between two sizes", () => {
  const card = openCard("clock", { size: 2.5 }, {});
  assert.doesNotMatch(find(card.drawn(), "ha-card").attrs.style, /undefined/);
});
