import { readdir, readFile } from "node:fs/promises";
import { gzipSync } from "node:zlib";

const dist = new URL("../dist/", import.meta.url);
const packageJson = JSON.parse(await readFile(new URL("../package.json", import.meta.url), "utf8"));

// History of the single-file budget, kept for context: 1_050_000 / 260_000,
// raised for the expressive media family (0.72.0; material-color-utilities
// alone is ~127 KB raw / ~23 KB gzip and must not be replaced), the composable
// media parts (0.74.0, ~300 KB gzip), editor i18n with a Dutch twin plus the
// card list / panels / power-row editors (0.75, ~329 KB gzip), and the schedule
// editor without YAML (~336 KB gzip): last 1_380_000 / 345_000.
//
// The visual editors (and their editor-only strings) now load lazily from
// materia-editors-<hash>.js, so a dashboard that is only viewed downloads the
// main bundle alone. The main budget is what every page load pays; it sits
// just above the main bundle at the split (~1.05 MB raw / ~261 KB gzip).
const limits = {
  // 0.76.11: +1 KB for the attention carousel's "Later" and the shared drag helper (last 1_065_000 / 264_000).
  // and +1 KB for its put-off copy (mode: later, shared rules, live sync).
  // and +1 KB for its rules' "for at least N minutes".
  // 0.76.12: +1 KB for the attention heading and the vacuum's "due now / 3 h left".
  // 0.76.14: +1 KB for the attention detail that names what triggered a rule.
  // 0.76.17: +1.5 KB for the attention editor previewing the open rule (and its vacuum sample).
  // 0.77.0: +61 KB / +16 KB gzip for the weekly scheduler card (overview, group,
  // period/copy/preset/plan sheets) and +7 KB for its editor (last 1_071_500 / 267_000, 320_000 / 76_000).
  // and +2 KB for switching days on the overview and the group page.
  // and +6 KB for the button group's touch selection spring, equal widths and the scheduler's M3 motion.
  // and +1.5 KB for the Tabs card's selected tab, primary preset and secondary variant.
  // and +1.5 KB for the fix pack (picker examples, matching days, focus return, motion fixes).
  // and +10 KB for drag-to-edit on the day bar, swipe-to-close, the period growing into its sheet, ±15 min and Undo.
  // and +15 KB / +3 KB gzip for the motion audit fixes (shared press controller, pressed states, tokenised curves).
  // and +7.5 KB / +2.5 KB gzip for how long a manual change holds on a RoomMind room (climate panel).
  // 0.79.0: +5.5 KB / +1.5 KB gzip for a dehumidifier's water tank between the climate panel's + and − and the dial ring's tap-on-lift (last 1_181_500 / 295_000).
  // 0.80.0: +2.5 KB / +1 KB gzip for the attention card's vertical layout (a page in a swipe card) and rules from a card on another view (last 1_186_500 / 296_500).
  // 0.80.1: +1 KB for the schedule card's Clear turning a Scheduler schedule off and saving turning it on (last 1_189_000 / 297_500).
  // 0.81.0: +4 KB / +1.5 KB gzip for child cards inside the hero, Ecovacs consumable chores and vacuum rows following the hero (last 1_190_000 / 297_500).
  // 0.89.0: +3 KB / +1 KB gzip for the spacer card (last 1_229_000 / 310_000, editors 342_000 / 81_500).
  // 0.90.0: +0.5 KB gzip for the page following an unfolding room or expander card (last 1_232_000 / 311_000).
  // 0.91.0: +4 KB / +1.5 KB gzip for the weekly scheduler carried out by the Scheduler integration, +5 KB / +2 KB for editing its presets in the card (last 1_232_000 / 311_500, editors 343_500 / 82_000).
  // 0.92.0: +1 KB for the count on tabs (last 1_238_000).
  // 0.93.0: +2 KB / +0.5 KB gzip for tabs and tile rows that open on the selection (last 1_239_000 / 313_500).
  // 0.94.0: +1.5 KB for buttons at the end of the tabs bar (last 1_241_000 / 314_000).
  // Glance tile zones and forecast: +11.5 KB / +3.5 KB gzip (last 1_242_500 / 314_500).
  // Hero and panel host at full height from the first frame, seven-day detail bars, spark without its number: +1.5 KB / +0.5 KB gzip (last 1_254_000 / 318_000).
  // Hours of the forecast tile that can be tapped: +1.5 KB / +0.5 KB gzip (last 1_255_500 / 318_500).
  // The climate panel's sections in a pop-up and their card check: +4.5 KB / +1.5 KB gzip (last 1_257_000 / 319_000).
  // Expander: size large and a templated icon: +1.5 KB (last 1_261_500).
  // 0.101.0: large sheets and tabs that fill the bar: +1.5 KB / +0.5 KB gzip (last 1_265_000 / 321_000).
  // 0.102.0: the expander's wavy progress ring: +3 KB / +1 KB gzip (last 1_266_500 / 321_500).
  // 0.102.3: the ring glides between reports: +1 KB / +0.5 KB gzip (last 1_270_500 / 323_000).
  // 0.104.0: button rows in the climate panel, tabs that keep their choice, bars that open their entity, headings in the bars, energy row, bar colors by value, color templates that wait: +10 KB / +3 KB gzip (last 1_271_500 / 323_500).
  // 0.104.0: updates only for entities a card uses, number and time formats of the profile, animations that stop off screen: +3 KB / +1.5 KB gzip (last 1_282_500 / 326_500).
  // 0.104.0: cards that load without animations and temporary values: +3 KB / +1 KB gzip (last 1_285_500 / 328_000).
  // 0.104.0: cards that use the options of the vacuum card: +2 KB / +0.5 KB gzip (last 1_288_500 / 329_000).
  // 0.104.0: colors and icons by state on eight cards: +2.5 KB / +1 KB gzip (last 1_292_000 / 329_500).
  // 0.104.0: cards that keep the cards inside them after a change, and follow the editor: +5 KB / +2.5 KB gzip (last 1_293_000 / 330_500).
  // 0.104.0: about 60 repairs after a test of every option of every card: +9.5 KB / +3.5 KB gzip (last 1_298_000 / 333_000).
  // Climate panel on one surface, with names for its modes and a small dial, and readable unavailable tiles:
  // +6 KB / +1.5 KB gzip (last 1_307_500 / 336_500).
  // Climate cards as one group, with a labeled target, a row for a full tank and a level beside its number:
  // +11 KB / +3 KB gzip (last 1_313_500 / 338_000).
  main: { size: 1_324_500, gzipSize: 341_000 },
  // +1.5 KB / +0.5 KB gzip for the climate panel's hold option.
  // 0.79.0: +1.5 KB / +0.5 KB gzip for its water tank fields (last 329_000 / 78_000).
  // 0.80.0: +1.5 KB / +0.5 KB gzip for the attention card's layout and rules source fields (last 330_500 / 78_500).
  // 0.81.0: +0.5 KB for the hero's child cards and the row card's active state field (last 332_000 / 79_000).
  // 0.92.0: +5 KB / +1 KB gzip for panels in every action field (last 349_500 / 84_500).
  // Glance tile zone list and forecast fields: +7 KB / +1 KB gzip (last 351_000 / 84_500).
  // Colour picker with translated names and text colour pairs, colour steps for bars: +8.5 KB / +2.5 KB gzip (last 358_000 / 85_500).
  // 0.101.0: their fields: +1 KB (last 366_500).
  // 0.104.0: their fields: +4.5 KB / +1.5 KB gzip (last 367_500 / 88_000).
  // 0.104.0: text fields on ha-selector, with a draft: +2 KB / +0.5 KB gzip (last 372_500 / 89_500).
  // 0.104.0: fields for the lists of chips, pill and bar select: +2.5 KB / +0.5 KB gzip (last 374_500 / 90_000).
  // 0.104.0: fields for all options that had none: +6 KB (last 377_000).
  // 0.104.0: looks with pictures for the glance tile, one list of values for the weather glance: +3 KB gzip (last 92_000).
  // 0.104.0: colors by name for the badge, a page for each row of the list: +1.5 KB gzip (last 95_000).
  // 0.104.0: one editor for a button inside and outside a group, colors with a sample: +0.5 KB gzip (last 96_500).
  // 1.0.0: period, colors, timeline and parts of a whole in the editor of the glance tile: +5 KB gzip (last 97_000).
  editors: { size: 383_000, gzipSize: 102_000 },
};

const files = (await readdir(dist)).filter((name) => /^materia(-.+)?\.js$/.test(name)).sort();
const editorChunks = files.filter((name) => /^materia-editors-[\w-]+\.js$/.test(name));
const unknown = files.filter((name) => name !== "materia.js" && !editorChunks.includes(name));
let failed = false;
const fail = (message) => {
  console.error(message);
  failed = true;
};

if (!files.includes("materia.js")) fail("dist/materia.js is missing.");
if (editorChunks.length !== 1) fail(`Expected one dist/materia-editors-<hash>.js, found ${editorChunks.length}: ${editorChunks.join(", ") || "none"}.`);
if (unknown.length) fail(`Unexpected bundle files in dist/ (stale or a new chunk): ${unknown.join(", ")}.`);

async function measure(label, name, limit) {
  const source = await readFile(new URL(name, dist));
  const size = source.byteLength;
  const gzipSize = gzipSync(source).byteLength;
  console.log(`${label}: ${name} ${size} bytes (${gzipSize} bytes gzip); budget ${limit.size} / ${limit.gzipSize}.`);
  if (size > limit.size || gzipSize > limit.gzipSize) fail(`${label} exceeds its budget.`);
  return source;
}

if (files.includes("materia.js")) {
  const main = await measure("Main bundle", "materia.js", limits.main);
  if (!main.includes(Buffer.from(`v${packageJson.version}`))) {
    fail(`Built bundle does not contain package version ${packageJson.version}.`);
  }
  for (const chunk of editorChunks) {
    if (!main.includes(Buffer.from(`"./${chunk}"`))) fail(`materia.js does not import ./${chunk} (stale chunk?).`);
  }
}
for (const chunk of editorChunks) await measure("Editors chunk", chunk, limits.editors);

if (failed) process.exit(1);
