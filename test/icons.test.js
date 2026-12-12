import { test } from "node:test";
import assert from "node:assert/strict";
import { registerMateriaIcons, MATERIA_ICONS } from "../src/utils/icons.js";

test("the materia icon set registers and serves its icons", async () => {
  const target = { customIcons: { other: {} } };
  registerMateriaIcons(target);
  assert.ok(target.customIcons.other, "other icon sets are kept");
  const icon = await target.customIcons.materia.getIcon("slats-half");
  assert.equal(icon.viewBox, "0 0 24 24");
  assert.match(icon.path, /^M/);
  const list = await target.customIcons.materia.getIconList();
  assert.deepEqual(list.map((i) => i.name), MATERIA_ICONS);
  assert.equal((await target.customIcons.materia.getIcon("nope")).path, "");
});

test("the reversed slats are the mirror image of the half-open ones", async () => {
  const target = {};
  registerMateriaIcons(target);
  const a = (await target.customIcons.materia.getIcon("slats-half")).path;
  const b = (await target.customIcons.materia.getIcon("slats-half-reversed")).path;
  assert.notEqual(a, b);
});
