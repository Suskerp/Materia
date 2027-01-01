/** The rules for the fields of a visual editor. They hold for all editors, so there are no exceptions per card. */

const ARTICLES = { en: ["the", "a", "an"], nl: ["de", "het", "een"] };
/** Words in a label that belong in the control, not in its name. */
const NOT_A_NAME = /\(|\b(default|optional|standaard|optioneel)\b/i;
/** An option as it is in the config, such as `tap_action`. */
const CONFIG_KEY = /[a-z0-9]_[a-z0-9]/i;
/** "Number of the card" asks for an index. "Number of cards" is an amount. */
const INDEX = { en: /\b(number|index|position) of (the|a|an)\b|\bindex\b/i, nl: /\b(nummer|index|volgnummer) van (de|het|een)\b|\bindex\b/i };

/** The standard sections say where a field is, not what it is about. */
const STANDARD = ["e_content", "e_behavior", "e_appearance", "e_interactions", "e_more"];

/** The words of a label without its articles. A text between quotes is the name of something else. */
const words = (text, language) =>
  String(text).replace(/"[^"]*"/g, " ").toLowerCase().split(/[^\p{L}\p{N}%]+/u).filter((word) => word && !ARTICLES[language].includes(word));
const sorted = (text, language) => words(text, language).sort().join(" ");
const holds = (list, part) => list.some((_, i) => part.every((word, n) => list[i + n] === word));

/**
 * The faults of one page of fields. `title(key)` gives the text of a section.
 * Two fields can have the same name only when a heading or the section of a
 * part, such as "When on", says which of the two it is.
 */
export function labelFaults({ name, fields }, language, title) {
  const standard = STANDARD.map(title);
  const part = ({ heading, section }) => heading || (standard.includes(section) ? "" : section);
  const faults = [];
  const named = fields.filter((field) => field.label);
  const where = name === "editor" ? "" : "on the page of an item: ";
  const add = (text) => faults.push(where + text);
  for (const field of named) {
    const { label } = field;
    if (NOT_A_NAME.test(label)) add(`"${label}" holds more than a name`);
    if (CONFIG_KEY.test(label)) add(`"${label}" holds an option of the config`);
    if (INDEX[language].test(label)) add(`"${label}" asks for a number. Show the names`);
    if (field.section && sorted(label, language) === sorted(field.section, language)) add(`"${label}" repeats the title of its section`);
  }
  named.forEach((one, i) => {
    for (const other of named.slice(i + 1)) {
      if (sorted(one.label, language) === sorted(other.label, language) && part(one) === part(other)) add(`"${one.label}" and "${other.label}" have the same name`);
    }
  });
  // "Below each other | Beside each other" with a field "Cards beside each other": the two seem to be one setting.
  for (const choice of named.filter((field) => field.options && !Array.isArray(field.value))) {
    for (const option of choice.options) {
      const text = words(option.label ?? "", language);
      if (text.length < 2 || option.value === choice.value) continue;
      for (const field of named) {
        if (field !== choice && holds(words(field.label, language), text)) add(`"${field.label}" has the words of "${option.label}", an option of "${choice.label}" that is not chosen`);
      }
    }
  }
  return faults;
}

/**
 * The settings above the list of a card that is about its list. Only what
 * decides the list may stand there: an entity, a title, and a field with
 * `top: true`. `top`: the labels of those fields.
 */
export function aboveList({ fields }, top) {
  const at = fields.findIndex((field) => field.kind === "list");
  const free = ["entity", "attribute", "text", "template"];
  return fields.slice(0, Math.max(at, 0)).filter((field) => !(free.includes(field.kind) && !field.section) && !top.includes(field.label)).map((field) => field.label);
}
