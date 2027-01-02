// Checks that each option of a card has a field in its visual editor, and a
// description in the README.
//
//   node scripts/check-options.mjs
//
// It compares the source of each card with the source of its editor:
// - no-field: the card reads an option that the editor does not have.
// - no-effect: the editor has a field for an option that the card does not read.
// - template: the card and the editor do not agree about templates in a field.
// - no-section: the card has no section in README.md.
// - no-readme: the section of the card in README.md does not name the option.
// - no-card: the list of all cards in README.md does not name the card.
//
// It also checks the options of an item in a list, such as the label of one row.
// It finds them by the name of the variable: use a name from ITEM for an item.
// ITEM_FACTS holds the facts that a card adds to an item itself.
// KNOWN holds the faults from before this check. Do not add to it: add the field.
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));

/** Options of Home Assistant, which has its own fields for them. */
const HOME_ASSISTANT = new Set(["type", "view_layout", "grid_options", "layout_options", "visibility"]);

/** Elements that are only a part of other cards. */
const NO_EDITOR = new Set(["media-source", "menu-list", "shape-morph"]);

/** Options that need no field, with the reason. */
const NO_FIELD = {
  "climate-panel on_target": "a function from the card around it",
  "climate-panel look": "the option slider, for the control inside the card",
  "clock squiggle": "old name of cookie",
  "panel-host layout": "the kiosk is hidden until it is ready",
  "panel-host fill": "the kiosk is hidden until it is ready",
  "media-header variant": "the kiosk is hidden until it is ready",
  "button connected": "set by the split button",
  ...Object.fromEntries(["grass", "tree", "weed"].flatMap((kind) => [`${kind}_entity`, `${kind}_label`]).map((option) => [`weather-metric ${option}`, "old name of an item of entities"])),
  "schedule schedule_kind": "set by the card for its own panel",
  "schedule manage_schedules": "old name of presentation: manager",
  "weekly-scheduler start_day": "set by the card for its own panel",
  "weekly-scheduler rooms": "old name of groups",
  "button disabled": "old name of disabled_when",
  "schedule schedule_modes": "old name of schedule_types",
};

/** Names of the variable for one item of a list. */
const ITEM = ["item", "row", "opt", "option", "btn", "chip", "group", "zone", "marker", "tab", "member", "alert"];

/** What a card adds to an item itself, so it is not an option. */
const ITEM_FACTS = {
  attention: ["key", "index", "later_key", "critical", "tap_action", "reset", "off"],
  bars: ["index", "st", "i", "unknown"],
  "button-group": ["on_select", "colors"],
  "forecast-daily": ["scrollLeft"],
  "glance-tile": ["status"],
  list: ["i"],
  "media-header": ["length"],
  schedule: ["groupTag"],
  "weekly-scheduler": ["backend", "roommind_area"],
  hero: ["s", "t", "reset", "lu", "lc", "last_updated", "last_changed", "state"],
};

/** Names of fields that the editor changes to another option, and fields for another card. */
const NOT_AN_OPTION = new Set(["climate-panel source", "panel-host colors", "panel-host close_itself", "hero use_vacuum_card"]);

const KNOWN = {};

const read = (file) =>
  readFileSync(file, "utf8")
    .replace(/css`[\s\S]*?`/g, "")
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/(^|\s)\/\/.*$/gm, "");

/** The file and all files that it imports. */
function withImports(file, found = new Set()) {
  if (found.has(file) || !existsSync(file)) return found;
  found.add(file);
  for (const [, path] of read(file).matchAll(/(?:from|import)\s+"(\.[^"]+)"/g)) withImports(resolve(dirname(file), path), found);
  return found;
}
const source = (files) => files.map(read).join("\n");
const matches = (text, ...patterns) => new Set(patterns.flatMap((pattern) => [...text.matchAll(pattern)].map((match) => match[1])));

const readme = readFileSync(join(root, "README.md"), "utf8");

/** The README section of each card: a heading with the name of the card, below "Card Reference". */
const chapter = readme.slice(readme.indexOf("\n## Card Reference"), readme.indexOf("\n## Features"));
const described = new Map();
for (const part of chapter.split(/^(?=#{2,4} )/m)) {
  for (const [, card] of part.split("\n")[0].matchAll(/`materia-([\w-]+)`/g)) described.set(card, part);
}

const faults = [];
let cards = 0;
for (const group of ["src/cards", "src/elements"]) {
  for (const name of readdirSync(join(root, group))) {
    const index = join(root, group, name, "index.js");
    const editor = join(root, group, name, "editor.js");
    if (!existsSync(index) || NO_EDITOR.has(name)) continue;
    cards++;
    const report = (rule, option) => faults.push(`${name} ${rule} ${option}`);
    if (!existsSync(editor)) {
      report("no-field", "(no editor)");
      continue;
    }
    const cardFiles = [...withImports(index)].filter((file) => !/editor|i18n/.test(relative(root, file)));
    // Without the imports: "./row.js" is not an option.
    const own = source(cardFiles.filter((file) => file.startsWith(join(root, group, name)))).replace(/from "[^"]+"/g, "");
    const all = source(cardFiles);
    const editorOwn = source([...withImports(editor)].filter((file) => file.startsWith(join(root, group, name)) && /editor|field/.test(relative(root, file))));
    const editorAll = source([...withImports(editor)].filter((file) => !/i18n/.test(file)));

    const resolved = matches(own, /_resolveField\("([a-z]\w*)"/g);
    const options = new Set([...resolved, ...matches(own, /(?:this\.|[^\w.]|_)config\??\.([a-z]\w*)/g, /_(?:field|line)\("([a-z]\w*)"/g)]);
    for (const option of options) {
      if (HOME_ASSISTANT.has(option) || NO_FIELD[`${name} ${option}`]) continue;
      if (!new RegExp(`["'\`]${option}["'\`]|\\.${option}\\b`).test(editorAll)) report("no-field", option);
    }

    if (!readme.includes(`custom:materia-${name}`) && !readme.includes(`\`materia-${name}\``)) report("no-card", "(the list of all cards)");
    const section = described.get(name);
    if (!section) report("no-section", "(the options)");
    const missing = (option) => !new RegExp(`\\b${option}\\b`).test(section ?? "");
    for (const option of options) {
      if (!HOME_ASSISTANT.has(option) && !NO_FIELD[`${name} ${option}`] && missing(option)) report("no-readme", option);
    }

    const facts = ITEM_FACTS[name] ?? [];
    for (const [, item, option] of own.matchAll(new RegExp(`(?<![\\w.$])(${ITEM.join("|")})\\??\\.([a-z]\\w*)(?!\\w*\\()`, "g"))) {
      if (!facts.includes(option) && !new RegExp(`\\b${option}\\b`).test(editorAll)) report("no-field", `${item}.${option}`);
      if (!facts.includes(option) && missing(option)) report("no-readme", `${item}.${option}`);
    }

    // `metric_${i}_label` in the card reads metric_1_label.
    const computed = [...all.matchAll(/`(\w*)\$\{\w+\}(\w*)`/g)].filter(([, a, b]) => a || b).map(([, a, b]) => new RegExp(`^${a}\\w+${b}$`));
    const fields = [...editorOwn.matchAll(/\bname: "([a-z]\w*)"([\s\S]*?)(?=\bname: "|$)/g)];
    for (const option of new Set(fields.map((field) => field[1]))) {
      const own = fields.filter((field) => field[1] === option);
      // An editor that uses the name in other places too converts the value to another option.
      const converted = [...editorOwn.matchAll(new RegExp(`\\b${option}\\b`, "g"))].length > own.length;
      if (!converted && !NOT_AN_OPTION.has(`${name} ${option}`) && !new RegExp(`\\b${option}\\b`).test(all) && !computed.some((pattern) => pattern.test(option))) report("no-effect", option);
      if (resolved.has(option) && !own.some((field) => /template: true/.test(field[2]))) report("template", option);
    }
  }
}

const found = [...new Set(faults)];
const known = Object.entries(KNOWN).flatMap(([name, rules]) => Object.entries(rules).flatMap(([rule, options]) => options.map((option) => `${name} ${rule} ${option}`)));
const TEXT = { "no-field": "has no field in the editor", "no-effect": "has a field, but the card does not read it", template: "takes a template in the card, but not in the editor", "no-readme": "has no description in README.md", "no-section": "have no section in README.md", "no-card": "is not in README.md" };
const fresh = found.filter((fault) => !known.includes(fault));
const solved = known.filter((fault) => !found.includes(fault));
for (const fault of fresh) {
  const [name, rule, ...option] = fault.split(" ");
  console.error(`✖ ${name}: ${option.join(" ")} ${TEXT[rule]}`);
}
for (const fault of solved) console.error(`✖ ${fault}: solved, remove it from KNOWN in scripts/check-options.mjs`);
if (fresh.length || solved.length) process.exit(1);
console.log(`Options and editors agree for ${cards} cards, with ${known.length} known faults.`);
