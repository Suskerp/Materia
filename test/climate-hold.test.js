import test from "node:test";
import assert from "node:assert/strict";
import { findAll, openCard } from "./helpers/card.js";
await import("../src/cards/climate-panel/index.js");

test("the held time and the chosen mode have the same colors", () => {
  for (const mode of ["heat", "cool", "heat_cool"]) {
    const attributes = { hvac_modes: ["off", mode], temperature: 17.5, current_temperature: 17, preset_mode: "boost", override_until: "2027-01-01T22:00:00+01:00" };
    const card = openCard("climate-panel", { entity: "climate.roommind_bedroom" }, { "climate.roommind_bedroom": [mode, attributes] });
    const groups = findAll(card.drawn(), "materia-button-group").map((group) => group.props.config);
    assert.equal(groups.length, 2, mode);
    const [modes, hold] = groups.map(({ variant, color_active, color_on_active }) => ({ variant, color_active, color_on_active }));
    assert.deepEqual(hold, modes, mode);
    assert.match(modes.color_active, /-accent/, "the strong color of the mode");
  }
});
