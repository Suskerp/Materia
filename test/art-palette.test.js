import assert from "node:assert/strict";
import test from "node:test";
import { ART_OTHER_VARS, ART_TOKENS, ART_VARIABLES, artPalette, artPaletteNow, warmArt } from "../src/utils/art-palette.js";

const SETTINGS = { scheme: "tonalspot", contrast: 0, spec: "2025", platform: "phone" };
let loads = 0;

globalThis.window = { requestIdleCallback: (fn) => setTimeout(fn, 0) };
globalThis.Image = class {
  set src(url) {
    loads += 1;
    setTimeout(() => (url.includes("broken") ? this.onerror() : this.onload()), 5);
  }
};
globalThis.document = {
  createElement: () => ({
    getContext: () => ({
      drawImage() {},
      getImageData: (_x, _y, w, h) => {
        const data = new Uint8ClampedArray(w * h * 4);
        for (let i = 0; i < data.length; i += 4) data.set([30, 110, 200, 255], i);
        return { data };
      },
    }),
  }),
};

const player = (url) => ({ attributes: { entity_picture: url } });
const wait = () => new Promise((r) => setTimeout(r, 200));

test("a warmed cover has its colours at once, the same ones the page would compute", async () => {
  assert.equal(artPaletteNow("/a", SETTINGS, true), undefined);
  warmArt(player("/a"));
  await wait();
  const now = artPaletteNow("/a", SETTINGS, true);
  assert.match(now.primary, /^#[0-9a-f]{6}$/);
  assert.deepEqual(now, await artPalette("/a", SETTINGS, true));
  assert.notEqual(now.primary, artPaletteNow("/a", SETTINGS, false).primary);
});

test("a cover is loaded once, however often its card updates", async () => {
  loads = 0;
  warmArt(player("/b"));
  await wait();
  warmArt(player("/b"));
  await artPalette("/b", SETTINGS, true);
  assert.equal(loads, 1);
});

test("no cover does nothing, an unreadable one keeps the theme", async () => {
  loads = 0;
  warmArt(undefined);
  warmArt(player(null));
  warmArt(player("/broken"));
  await wait();
  assert.equal(loads, 1);
  assert.equal(artPaletteNow("/broken", SETTINGS, true), null);
});

test("a device that is on follows the cover, also in a pop-up", () => {
  for (const name of ["device", "on-device", "device-container"]) {
    const variable = `--md-sys-cust-color-${name}`;
    assert.ok(ART_OTHER_VARS[variable] in ART_TOKENS, name);
    assert.ok(ART_VARIABLES.includes(variable), name);
  }
});
