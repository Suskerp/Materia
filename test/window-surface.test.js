import test from "node:test";
import assert from "node:assert/strict";
import { meltIntoWindow } from "../src/utils/window-surface.js";

const surface = (localName) => {
  const set = {};
  meltIntoWindow({ getRootNode: () => ({ host: localName && { localName } }), style: { setProperty: (name, value) => (set[name] = value) } });
  return set["--ha-card-background"];
};

test("only a card directly in a Browser Mod window gets the surface of the window", () => {
  assert.equal(surface("browser-mod-popup"), "transparent");
  assert.equal(surface("materia-stack"), undefined);
  assert.equal(surface(), undefined);
});
