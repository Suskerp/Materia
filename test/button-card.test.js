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
