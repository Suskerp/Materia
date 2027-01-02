import test from "node:test";
import assert from "node:assert/strict";
import { find, homeAssistant, openCard, text, tree } from "./helpers/card.js";
await import("../src/elements/split-button/index.js");

const HOME = { "vacuum.robot": ["docked", { friendly_name: "Robot" }] };

test("a templated `disabled` accepts each way to say yes and no", () => {
  for (const key of ["disabled", "disabled_when"]) {
    const button = openCard("button", { icon: "mdi:stop", [key]: "{{ is_state('vacuum.robot', 'docked') }}" }, HOME);
    for (const value of [true, "True", "true", " true\n", "1", 1]) {
      button._resolvedDisabled = value;
      assert.equal(find(button.drawn(), "button").attrs.disabled, "", `${key}: ${JSON.stringify(value)}`);
    }
    for (const value of [false, "False", "false", "0", 0, "", null, undefined]) {
      button._resolvedDisabled = value;
      assert.equal(find(button.drawn(), "button").attrs.disabled, undefined, `${key}: ${JSON.stringify(value)}`);
    }
  }
});

test("a button without a text never has its icon code as its name", () => {
  const nameOf = (config) => find(openCard("button", { icon: "m3o:stop", ...config }, HOME).drawn(), "button").attrs["aria-label"];
  const stop = { action: "perform-action", perform_action: "vacuum.stop", target: { entity_id: "vacuum.robot" } };
  assert.equal(nameOf({}), "Action");
  assert.equal(nameOf({ tap_action: stop }), "Robot");
  assert.equal(nameOf({ tap_action: { ...stop, target: { entity_id: ["vacuum.robot"] } } }), "Robot");
  assert.equal(nameOf({ tap_action: stop, aria_label: "Stop" }), "Stop");
});

test("the menu of a split button has the result of a templated label as its name", () => {
  const split = openCard("split-button", { label: "{{ 'Clean' }}", options: [{ label: "Quiet" }] }, HOME);
  const name = () => find(tree(split.render()), ".trailing").attrs["aria-label"];
  assert.doesNotMatch(name(), /\{\{/);
  const connection = { subscribeMessage: async (send) => send({ result: "Clean" }) };
  split.hass = homeAssistant(HOME, { connection });
  split.updated(new Map([["hass"]]));
  assert.match(name(), /Clean/);
});

test("a hold shows the text a second time, in the colors of the filled part", () => {
  const card = openCard("button", { label: "Open", confirm: "hold" }, {});
  assert.equal(find(card.drawn(), ".commit-fill"), undefined);
  card._gesture.setProgress(0.5);
  const face = find(card.drawn(), ".commit-fill");
  assert.equal(text(face), "Open");
  assert.equal(face.attrs["aria-hidden"], "true");
});

/** A button that got its hold, in a home with this state of the pump. */
function held(config = {}, more) {
  const home = { "switch.pump": "off" };
  const card = openCard("button", { entity: "switch.pump", label: "Start", confirm: "hold", ...config }, home, more);
  card._gesture.setProgress(1);
  card._onConfirmed();
  card.answer = (state) => {
    card.hass = homeAssistant({ "switch.pump": state });
    card.updated(new Map([["hass"]]));
  };
  return card;
}
const fillOf = (card) => text(find(card.drawn(), ".commit-fill") ?? { children: [] });
const settled = () => new Promise((done) => setTimeout(done, 20));

test("after a hold, the button waits for its entity", async () => {
  const card = held();
  assert.equal(fillOf(card), "Working…");
  assert.equal(find(card.drawn(), "button").attrs["aria-busy"], "true");
  card._handleTap();
  card.__suppressNextClick = false;
  card._handleTap();
  assert.equal(card.calls.length, 1);
  card.answer("off");
  assert.equal(fillOf(card), "Working…");
  card.answer("on");
  // The fill stays full for a moment, and then fades out. It does not run back.
  assert.equal(card.__gesture.p, 1);
  await new Promise((done) => setTimeout(done, 1000));
  assert.equal(fillOf(card), "");
  assert.equal(find(card.drawn(), "button").attrs["aria-busy"], undefined);
  clearTimeout(card.__suppressClickTimer);
});

test("the button stops waiting when Home Assistant refuses the action", async () => {
  const card = held({}, { refuse: true });
  await settled();
  assert.equal(card._waitsFrom, null);
  clearTimeout(card.__suppressClickTimer);
});

test("a button without an entity waits for nothing", async () => {
  const card = held({ entity: undefined, tap_action: { action: "perform-action", perform_action: "button.press" } });
  assert.equal(card._waitsFrom, undefined);
  assert.equal(fillOf(card), "Start");
  await settled();
  clearTimeout(card.__suppressClickTimer);
});

test("a cookie is a large shape with the icon above the text, and it stands still while active", () => {
  const draw = (state) => openCard("button", { entity: "switch.door", shape: "cookie", turn: true, label: "Open", icon: "mdi:door" }, { "switch.door": state }).drawn();
  assert.match(find(draw("off"), ".btn").attrs.class, /shape-cookie/);
  assert.match(find(draw("off"), ".btn").attrs.class, /stacked/);
  assert.match(find(draw("off"), ".blob").attrs.class, /turn/);
  assert.doesNotMatch(find(draw("on"), ".blob").attrs.class, /turn/);
});
