import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { TONES, lookOf, variantFor } from "../src/elements/badge/look.js";
import { isTextRow, listRows, withRows } from "../src/cards/list/rows.js";

const card = readFileSync(new URL("../src/elements/badge/index.js", import.meta.url), "utf8");
const styles = readFileSync(new URL("../src/elements/badge/styles.js", import.meta.url), "utf8");

test("the editor knows when the badge shows the color of each variant", () => {
  const always = JSON.parse(/alwaysColoredVariants = (\[[^\]]+\])/.exec(card)[1]);
  const variants = [...styles.slice(0, styles.indexOf("};")).matchAll(/^ {2}"?([\w-]+)"?:/gm)].map((match) => match[1]);
  assert.equal(variants.length, 15);
  for (const variant of variants) {
    const look = lookOf(variant);
    assert.equal(look.tone, variant.replace(/-(container|state)$/, ""), variant);
    assert.equal(look.when, always.includes(variant) ? "always" : "active", variant);
  }
});

test("a choice in the editor saves a variant with the same look", () => {
  for (const tone of TONES.filter((name) => name !== "battery")) {
    for (const when of ["always", "active"]) {
      assert.deepEqual(lookOf(variantFor({ tone, when, soft: false })), { tone, when, soft: false });
    }
  }
  assert.equal(variantFor({ tone: "error", when: "always", soft: true }), "error-container");
  assert.equal(variantFor({ tone: "tertiary", when: "always" }), "tertiary");
  assert.equal(variantFor({ tone: "battery", when: "always" }), "battery");
  assert.deepEqual(lookOf(undefined), lookOf("secondary"));
});

test("one list shows the rows, also those of the older option", () => {
  const old = { entities: ["sensor.a", { entity: "sensor.b", name: "B" }] };
  assert.deepEqual(listRows(old), [{ entity: "sensor.a" }, { entity: "sensor.b", name: "B" }]);
  assert.deepEqual(listRows({ ...old, rows: [] }), listRows(old));
  assert.deepEqual(listRows({ ...old, rows: [{ text: "Hi" }] }), [{ text: "Hi" }]);
  assert.deepEqual(listRows({}), []);
  assert.deepEqual(withRows({ title: "T", ...old }, [{ entity: "sensor.a" }]), { title: "T", rows: [{ entity: "sensor.a" }] });
});

test("a new row for a text stays a row for a text while it is empty", () => {
  assert.ok(isTextRow({ text: "" }));
  assert.ok(!isTextRow({ entity: "" }));
});
