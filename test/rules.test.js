import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { COLOR_GROUPS } from "../src/utils/palette.js";
import { RulesMixin, inkOn, ruleFits, ruleKind, withRule } from "../src/utils/rules.js";

test("each kind of rule", () => {
  assert.ok(ruleFits({ below: 18 }, "17.9") && !ruleFits({ below: 18 }, "18"));
  assert.ok(ruleFits({ above: 24 }, "24.1") && !ruleFits({ above: 24 }, "24"));
  for (const n of ["18", "20", "24"]) assert.ok(ruleFits({ above: 18, below: 24 }, n));
  assert.ok(!ruleFits({ above: 18, below: 24 }, "24.1"));
  assert.ok(ruleFits({ state: "on" }, "on") && !ruleFits({ state: "on" }, "off"));
  assert.ok(ruleFits({ template: "" }, "x", true) && ruleFits({ template: "" }, "x", "True"));
  for (const answer of [undefined, false, "False", "", "18"]) assert.ok(!ruleFits({ template: "" }, "x", answer));
  assert.deepEqual([{ below: null }, { above: 1, below: null }, { template: "" }, {}, null].map(ruleKind), ["below", "between", "custom", "", ""]);
});

test("a rule without a value, or a state that is not a number, does not fit", () => {
  for (const rule of [{ below: null }, { above: "" }, { above: 1, below: null }, { state: "" }, { state: null }, {}, null]) {
    for (const state of ["0", "", undefined, "unavailable"]) assert.ok(!ruleFits(rule, state), JSON.stringify([rule, state]));
  }
  assert.ok(!ruleFits({ below: 18 }, "unavailable") && !ruleFits({ below: 18 }, undefined) && !ruleFits({ below: 18 }, ""));
});

test("a rule brings its color, its icon and a text color", () => {
  assert.equal(inkOn("transparent"), undefined);
  assert.match(inkOn("var(--md-sys-color-surface-container)"), /^var\(--md-sys-color-on-surface-container, var\(--md-sys-color-on-surface, oklch/);
  assert.deepEqual(withRule({ color: "a", color_on: "b", icon: "c" }, { icon: "d" }), { color: "a", color_on: "b", icon: "d" });
  assert.deepEqual(withRule({ color: "a", color_on: "b" }, { color: "#000" }), { color: "#000", color_on: inkOn("#000") });
});

test("the text is readable on each color of the palette, in light and in dark mode", async () => {
  const custom = JSON.parse(await readFile(new URL("../src/custom_colors.json", import.meta.url), "utf8"));
  const linear = (hex) => hex.slice(1).match(/../g).map((p) => parseInt(p, 16) / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  const luminance = (hex) => linear(hex).reduce((sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i], 0);
  // The lightness of the color in OKLCH, as the browser computes it.
  const lightness = (hex) => {
    const rgb = linear(hex);
    const mix = (...weights) => Math.cbrt(weights.reduce((sum, w, i) => sum + w * rgb[i], 0));
    return 0.2104542553 * mix(0.4122214708, 0.5363325363, 0.0514459929) + 0.793617785 * mix(0.2119034982, 0.6806995451, 0.1073969566) - 0.0040720468 * mix(0.0883024619, 0.2817188376, 0.6299787005);
  };
  const poor = [];
  for (const { value, ink } of COLOR_GROUPS.flatMap((group) => group.options)) {
    const key = /--md-sys-cust-color-([\w-]+)/.exec(value)?.[1];
    if (!key || ink) continue;
    for (const mode of ["light", "dark"]) {
      const { colors } = custom[mode];
      // The browser takes the first text color that the theme has.
      const text = [...inkOn(value).split("oklch")[0].matchAll(/--md-sys-cust-color-([\w-]+)/g)].map((m) => colors[m[1]]).find(Boolean) ?? (lightness(colors[key]) < 0.6 ? "#FFFFFF" : "#1B1B1B");
      const [hi, lo] = [luminance(colors[key]), luminance(text)].sort((a, b) => b - a);
      const ratio = (hi + 0.05) / (lo + 0.05);
      if (ratio < 4) poor.push(`${key} ${mode} ${ratio.toFixed(1)}`);
    }
  }
  assert.deepEqual(poor, []);
});

class Card extends RulesMixin(Object) {
  _tplResults = {};
  asked = [];
  _resolveTemplateValue(key, template) { if (template) this.asked.push(key); else delete this._tplResults[key]; }
  _resolveField() {}
  update(state) {
    this.hass = { states: { "sensor.a": { state } } };
    this.willUpdate(new Map());
    return this.config.color;
  }
}

test("the first rule that fits is used, and the config of the card comes back", () => {
  const card = new Card();
  const own = { entity: "sensor.a", color: "#111111", rules: [{ below: 18, color: "#0000ff" }, { template: "{{ x }}", color: "#00ff00" }, { below: 30, color: "#ff0000" }] };
  card.config = own;
  assert.equal(card.update("10"), "#0000ff");
  assert.equal(card.update("20"), "#ff0000");
  card._tplResults.rule1 = true;
  assert.equal(card.update("20"), "#00ff00");
  assert.equal(card._ruleColor, "#00ff00");
  card._tplResults.rule1 = false;
  assert.equal(card.update("40"), "#111111");
  assert.equal(card.config, own);
  card.update("10");
  card.config = { entity: "sensor.a", color: "#222222" };
  assert.equal(card.update("10"), "#222222");
  assert.equal(card._ruleColor, undefined);
});
