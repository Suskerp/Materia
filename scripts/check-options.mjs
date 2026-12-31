// Checks that each option of a card has a field in its visual editor.
//
//   node scripts/check-options.mjs
//
// It compares the source of each card with the source of its editor:
// - no-field: the card reads an option that the editor does not have.
// - no-effect: the editor has a field for an option that the card does not read.
// - template: the card and the editor do not agree about templates in a field.
//
// It reads the options of the card itself. It does not check the options of an
// item in a list, such as the label of one row.
// KNOWN holds the faults from before this check. Do not add to it: add the field.
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));

/** Options of Home Assistant, which has its own fields for them. */
const HOME_ASSISTANT = new Set(["type", "view_layout", "grid_options", "layout_options", "visibility"]);

/** Elements that are only a part of other cards. */
const NO_EDITOR = new Set(["menu-list", "shape-morph"]);

/** Options that need no field, with the reason. */
const NO_FIELD = {
  "climate-panel on_target": "a function from the card around it",
  "carousel wrap": "old name of carousel",
  "clock squiggle": "old name of cookie",
  "button disabled": "old name of disabled_when",
  "schedule schedule_modes": "old name of schedule_types",
  "glance-tile metrics": "the editor writes the same facts as metric_1_entity and so on",
};

const KNOWN = {
  alarm: { "no-field": ["zone_pending_timeout_ms"] },
  "art-scope": { "no-field": ["attributes"] },
  card: { "no-field": ["brand"] },
  "climate-panel": { "no-field": ["mode_size", "show_current", "current_label"] },
  confirm: { "no-field": ["deactivate_aria"] },
  "glance-tile": { "no-field": ["markers", "unit", "ramp", "active_states", "brand"] },
  hero: { "no-field": ["locked_state"] },
  lock: { "no-field": ["shape_style"] },
  "media-header": { "no-field": ["device_name"] },
  schedule: { "no-field": ["pending", "schedule_kind", "show_time", "default_mode", "time_tab_label", "trigger_tab_label", "clear_label", "pending_sub", "pending_label", "clear_action", "repeat_label", "repeat_sub_on", "repeat_sub_off", "close_label", "save_label"] },
  switcher: { "no-field": ["aria_label"] },
  "vacuum-hero": { "no-field": ["consumable_entities", "idle_states", "no_progress_states", "eta_min_progress", "error_label", "dock_error_label", "progress_caption", "battery_caption"] },
  "weather-glance": { "no-field": ["pollen_label", "no_pollen_label", "show_chevron"] },
  "weather-hero": { "no-field": ["separator", "feels_like_label"] },
  "weather-metric": { "no-field": ["grass_entity", "grass_label", "tree_entity", "tree_label", "weed_entity", "weed_label"] },
  button: { "no-field": ["subtitle", "layout", "aria_label", "connected"] },
  "button-group": { "no-field": ["gap", "padding", "aria_label", "active_shape"] },
  media: { "no-field": ["off_animation"] },
  "split-button": { "no-field": ["preset_entity", "entity", "preset_attribute", "attribute", "menu_aria_label"] },
};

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
    const cardFiles = [...withImports(index)].filter((file) => !/editor|i18n/.test(file));
    const own = source(cardFiles.filter((file) => file.startsWith(join(root, group, name))));
    const all = source(cardFiles);
    const editorOwn = read(editor);
    const editorAll = source([...withImports(editor)].filter((file) => !/i18n/.test(file)));

    const resolved = matches(own, /_resolveField\("([a-z]\w*)"/g);
    const options = new Set([...resolved, ...matches(own, /(?:this\.|[^\w.]|_)config\??\.([a-z]\w*)/g, /_(?:field|line)\("([a-z]\w*)"/g)]);
    for (const option of options) {
      if (HOME_ASSISTANT.has(option) || NO_FIELD[`${name} ${option}`]) continue;
      if (!new RegExp(`["'\`]${option}["'\`]|\\.${option}\\b`).test(editorAll)) report("no-field", option);
    }

    // `metric_${i}_label` in the card reads metric_1_label.
    const computed = [...all.matchAll(/`(\w*)\$\{\w+\}(\w*)`/g)].filter(([, a, b]) => a || b).map(([, a, b]) => new RegExp(`^${a}\\w+${b}$`));
    const fields = [...editorOwn.matchAll(/\bname: "([a-z]\w*)"([\s\S]*?)(?=\bname: "|$)/g)];
    for (const option of new Set(fields.map((field) => field[1]))) {
      const own = fields.filter((field) => field[1] === option);
      // An editor that uses the name in other places too converts the value to another option.
      const converted = [...editorOwn.matchAll(new RegExp(`\\b${option}\\b`, "g"))].length > own.length;
      if (!converted && !new RegExp(`\\b${option}\\b`).test(all) && !computed.some((pattern) => pattern.test(option))) report("no-effect", option);
      if (resolved.has(option) && !own.some((field) => /template: true/.test(field[2]))) report("template", option);
    }
  }
}

const found = [...new Set(faults)];
const known = Object.entries(KNOWN).flatMap(([name, rules]) => Object.entries(rules).flatMap(([rule, options]) => options.map((option) => `${name} ${rule} ${option}`)));
const TEXT = { "no-field": "has no field in the editor", "no-effect": "has a field, but the card does not read it", template: "takes a template in the card, but not in the editor" };
const fresh = found.filter((fault) => !known.includes(fault));
const solved = known.filter((fault) => !found.includes(fault));
for (const fault of fresh) {
  const [name, rule, ...option] = fault.split(" ");
  console.error(`✖ ${name}: ${option.join(" ")} ${TEXT[rule]}`);
}
for (const fault of solved) console.error(`✖ ${fault}: solved, remove it from KNOWN in scripts/check-options.mjs`);
if (fresh.length || solved.length) process.exit(1);
console.log(`Options and editors agree for ${cards} cards, with ${known.length} known faults.`);
