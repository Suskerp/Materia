import { test } from "node:test";
import assert from "node:assert/strict";
import { evalCustomStyles } from "../src/utils/custom-styles.js";

const scope = { hass: {}, entity: "switch.tree", state: "on", stateObj: { state: "on" }, active: true, card: {} };

test("plain CSS passes through", () => {
  assert.equal(evalCustomStyles(".container { color: red; }", scope), ".container { color: red; }");
});

test("${ } runs JavaScript with the card's state in scope", () => {
  const src = ".a { opacity: ${state === 'on' ? 1 : 0.4}; } /* ${entity} ${active} */";
  assert.equal(evalCustomStyles(src, scope), ".a { opacity: 1; } /* switch.tree true */");
  assert.equal(evalCustomStyles(src, { ...scope, state: "off", active: false }), ".a { opacity: 0.4; } /* switch.tree false */");
});

test("a nested template literal can switch a whole block on and off", () => {
  const src = "${active ? `.a { color: gold; }` : ''}";
  assert.equal(evalCustomStyles(src, scope), ".a { color: gold; }");
  assert.equal(evalCustomStyles(src, { ...scope, active: false }), "");
});

test("nothing, a parse error or a throwing template gives no styles", () => {
  const warn = console.warn;
  console.warn = () => {};
  try {
    assert.equal(evalCustomStyles("", scope), "");
    assert.equal(evalCustomStyles(undefined, scope), "");
    assert.equal(evalCustomStyles(".a { x: ${ ( }; }", scope), "");
    assert.equal(evalCustomStyles(".a { x: ${missing.thing}; }", scope), "");
  } finally {
    console.warn = warn;
  }
});
