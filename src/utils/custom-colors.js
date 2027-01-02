/**
 * The custom colors of the home, such as the yellow of a light: the JSON file of
 * the Material You theme, before the theme tunes them to its own main color.
 */
const STORED = "material-you-custom-colors"; // the copy that the theme keeps on this device
const files = new Map(); // path -> text, or a promise of it

const isHex = (value) => /^#[0-9a-f]{6}$/i.test(value);

/** {name: hex} for light or dark, from the text of the file. */
export function parseColors(text, dark) {
  let root;
  try {
    root = JSON.parse(text) ?? {};
  } catch {
    return {};
  }
  const section = ("light" in root || "dark" in root ? root[dark ? "dark" : "light"] : root) ?? {};
  const named = Object.entries(section.colors ?? section).map(([name, value]) => [name.trim().replace(/^--/, ""), String(value).trim().replace(/^#(.)(.)(.)$/, "#$1$1$2$2$3$3")]);
  return Object.fromEntries(named.filter(([name, value]) => /^[\w-]+$/.test(name) && isHex(value)));
}

function stored(path) {
  try {
    const copy = JSON.parse(globalThis.localStorage?.getItem(STORED) ?? "null");
    return copy?.path === path ? copy.text : undefined;
  } catch {
    return undefined;
  }
}

async function load(path, hass) {
  try {
    const response = await (/:\/\/|^\/(local|hacsfiles)\//.test(path) ? fetch(path) : hass.fetchWithAuth(path));
    return response.ok ? await response.text() : "";
  } catch {
    return "";
  }
}

/** The colors at once. While the file loads they are empty, and `loaded` runs when it is there. */
export function customColors(path, dark, hass, loaded) {
  if (!path) return {};
  const text = stored(path) ?? files.get(path);
  if (typeof text === "string") return parseColors(text, dark);
  if (!text) {
    const request = load(path, hass);
    files.set(path, request);
    request.then((result) => files.set(path, result));
  }
  files.get(path).then(loaded);
  return {};
}
