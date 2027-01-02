import assert from "node:assert/strict";
import test from "node:test";
import { harmonized } from "../src/utils/art-palette.js";
import { customColors, parseColors } from "../src/utils/custom-colors.js";

const FILE = JSON.stringify({ light: { colors: { light: "#FEE082", "--short": "#abc", wrong: "red" } }, dark: { colors: { light: "#504625" } } });

test("the file gives the colors of light or dark mode, and only real colors", () => {
  assert.deepEqual(parseColors(FILE, false), { light: "#FEE082", short: "#aabbcc" });
  assert.deepEqual(parseColors(FILE, true), { light: "#504625" });
  assert.deepEqual(parseColors("no json", true), {});
});

test("the colors move to the main color, and stay near their own color", () => {
  const green = harmonized({ light: "#FEE082" }, "#1B8A3A").light;
  const red = harmonized({ light: "#FEE082" }, "#B3261E").light;
  assert.notEqual(green, red);
  const channels = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  for (const hex of [green, red]) assert.ok(channels(hex)[0] > 200 && channels(hex)[1] > 190 && channels(hex)[2] < 190, hex);
});

test("the file loads one time, and then the cards hear it", async () => {
  let loads = 0;
  let told = 0;
  const hass = { fetchWithAuth: async () => (loads++, { ok: true, text: async () => FILE }) };
  const ask = () => customColors("/api/colors.json", false, hass, () => told++);
  assert.deepEqual(ask(), {});
  assert.deepEqual(ask(), {});
  await new Promise((done) => setTimeout(done, 20));
  assert.deepEqual([loads, told], [1, 2]);
  assert.equal(ask().light, "#FEE082");
  assert.deepEqual(customColors("", false, hass), {});
});
