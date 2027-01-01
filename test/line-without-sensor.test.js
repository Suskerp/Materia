import test from "node:test";
import assert from "node:assert/strict";
import { find, findAll, openCard, text } from "./helpers/card.js";
await import("../src/cards/glance-tile/index.js");

const HOUR = 3_600_000;
const tile = (variant, state, past) => {
  const card = openCard("glance-tile", { variant, entity: "sensor.panel", precision: 0 }, { "sensor.panel": [state, { unit_of_measurement: "W" }] });
  card._hist = past.map((v, i) => ({ t: Date.now() - (past.length - i) * HOUR, v }));
  return card.drawn();
};

test("a line keeps the past hours while the sensor is unavailable", () => {
  for (const variant of ["spark", "sparkline"]) {
    const night = tile(variant, "unavailable", [0, 300, 100]);
    assert.equal(findAll(night, ".spark-stroke").length, 1, variant);
    assert.equal(text(find(night, ".value-row")), "Unavailable");
    assert.match(text(find(tile(variant, "120", [0, 300, 100]), ".value-row")), /^120/);
    const never = tile(variant, "unavailable", []);
    assert.equal(findAll(never, ".spark-stroke").length, 0);
    assert.equal(text(find(never, ".word")), "Unavailable");
  }
});
