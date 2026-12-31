import assert from "node:assert/strict";
import test from "node:test";
import { keepView, keptView, viewKey } from "../src/utils/kept-view.js";

const memory = () => {
  const data = new Map();
  return { getItem: (k) => data.get(k) ?? null, setItem: (k, v) => data.set(k, v) };
};
const config = { type: "custom:materia-tabs", items: ["Home", "Solar"] };

test("a card built again finds the tab that was chosen", () => {
  const store = memory();
  keepView(viewKey(config, "/lovelace/energy"), "Solar", store);
  assert.equal(keptView(viewKey(structuredClone(config), "/lovelace/energy"), config.items, store), "Solar");
});

test("another page, another card and a removed tab start fresh", () => {
  const store = memory();
  keepView(viewKey(config, "/a"), "Solar", store);
  assert.equal(keptView(viewKey(config, "/b"), config.items, store), null);
  assert.equal(keptView(viewKey({ ...config, fill: true }, "/a"), config.items, store), null);
  assert.equal(keptView(viewKey(config, "/a"), ["Home"], store), null);
});

test("without storage nothing breaks", () => {
  const full = { getItem: () => null, setItem: () => { throw new Error("quota"); } };
  keepView("k", "a", full);
  keepView("k", "a", null);
  assert.equal(keptView("k", ["a"], null), null);
});
