import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { COLOR_GROUPS, INK, findColor, withColor } from "../src/utils/palette.js";
import { STRINGS } from "../src/utils/i18n.js";
import "../src/utils/i18n-editor.js";

const custom = JSON.parse(await readFile(new URL("../src/custom_colors.json", import.meta.url), "utf8"));
const options = COLOR_GROUPS.flatMap((g) => g.options);
const byLabel = (label) => options.find((o) => o.label === label);

const luminance = (hex) => {
  const [r, g, b] = hex.slice(1).match(/../g).map((p) => Number.parseInt(p, 16) / 255)
    .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a, b) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

test("every colour paired with the dark ink is readable in both modes", () => {
  const paired = options.filter((o) => o.on === INK);
  assert.ok(paired.length > 0);
  for (const o of paired) {
    const key = /--md-sys-cust-color-([\w-]+)/.exec(o.value)[1];
    for (const mode of ["light", "dark"]) {
      const ratio = contrast(custom[mode].colors[key], custom[mode].colors["on-scale"]);
      assert.ok(ratio >= 4.5, `${key} (${mode}): ${ratio.toFixed(2)}`);
    }
  }
});

test("fallbacks match the light palette, and tokens are listed once", () => {
  const seen = new Set();
  for (const o of options) {
    const m = /^var\(--md-sys-(cust-)?color-([\w-]+)(?:, (#\w+))?\)$/.exec(o.value);
    assert.ok(m, o.value);
    assert.ok(!seen.has(m[1] + m[2]), `${m[2]} twice`);
    seen.add(m[1] + m[2]);
    if (m[1]) assert.equal(m[3].toUpperCase(), custom.light.colors[m[2]].toUpperCase(), m[2]);
  }
});

test("every option and group has a translated name", () => {
  for (const key of [...COLOR_GROUPS.map((g) => g.title), ...options.map((o) => o.label)]) {
    assert.ok(STRINGS[key]?.en && STRINGS[key]?.nl, key);
  }
});

test("a colour saved without its fallback is still recognised", () => {
  assert.equal(findColor("var(--md-sys-cust-color-weather-sun)"), byLabel("e_pal_sun"));
  assert.equal(findColor(INK), byLabel("e_pal_dark_ink"));
  assert.equal(findColor("#1F1A12"), byLabel("e_pal_dark_ink"), "as older configs have it");
  assert.equal(findColor("#ff8800"), null);
  assert.equal(findColor("color-mix(in srgb, var(--md-sys-cust-color-weather-sun) 50%, white)"), null);
  assert.equal(findColor(undefined), null);
});

test("a background brings its ink, and takes it along when it changes", () => {
  const sun = byLabel("e_pal_sun");
  const heat = byLabel("e_pal_heat");
  let c = withColor({ entity: "sensor.x" }, "color", sun.value);
  assert.deepEqual(c, { entity: "sensor.x", color: sun.value, color_on: INK });
  c = withColor(c, "color", heat.value);
  assert.equal(c.color_on, heat.on);
  c = withColor(c, "color", "");
  assert.deepEqual(c, { entity: "sensor.x" });
});

test("an ink saved the old way still counts as the one the background brought", () => {
  const old = { color: "var(--md-sys-cust-color-device)", color_on: "var(--md-sys-cust-color-on-device)" };
  assert.equal(withColor(old, "color", byLabel("e_pal_sun").value).color_on, INK);
});

test("a chosen or templated ink stays", () => {
  const sun = byLabel("e_pal_sun").value;
  for (const chosen of ["#ffffff", "{{ 'red' }}"]) {
    assert.equal(withColor({ color: byLabel("e_pal_heat").value, color_on: chosen }, "color", sun).color_on, chosen);
    assert.equal(withColor({ color_on: chosen }, "color", "").color_on, chosen);
  }
});
