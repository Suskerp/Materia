// An example of a scenario: it changes one option in an editor, also when the
// card is inside other cards. Run it with:
//   node scripts/testing/lab.mjs scripts/testing/lab/example.js
import { card, controls, done, edit, effect, find, out, press, types, wait } from "/lab/lab.js";

await out(types().length, "cards");
const tile = { type: "custom:materia-glance-tile", entity: "sensor.power", variant: "scale", min: 0, max: 3000 };
const wrong = [];
for (const within of [[], ["materia-stack"], ["materia-tabs"], ["materia-tabs", "materia-stack"], ["materia-switcher"], ["materia-panel-host"]]) {
  const open = await edit(tile, { within, updates: true });
  const name = within.join(" > ") || "alone";
  const fields = controls(open.editor).length;
  find(open.editor, "materia-look-field")[0]._open();
  await wait(80);
  await press(open.top, "Bar for each day");
  await wait(150);
  const saved = JSON.stringify(open.config()).match(/"variant":"(\w+)"/)?.[1];
  await out(`${name}: ${fields} fields, saved variant: ${saved}`);
  if (saved === tile.variant) wrong.push(name);
  open.close();
}
await out("differences without the icon:", (await effect(tile, { ...tile, show_icon: false })).length);
await card(tile);
await done(wrong.length ? `The editor did not save the choice: ${wrong.join(", ")}` : "");
