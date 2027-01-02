import { artPalette, artPaletteNow, harmonized, themeSettings, ART_OTHER_VARS, ART_TOKENS, shareNames } from "./art-palette.js";
import { customColors } from "./custom-colors.js";

/** The last palette per source in localStorage: only the colors, never the image. */
function readCache(key) {
  try {
    const value = JSON.parse(localStorage.getItem(key) || "null");
    return value && typeof value === "object" ? value : null;
  } catch {
    return null;
  }
}

function writeCache(key, tokens) {
  try {
    if (tokens) localStorage.setItem(key, JSON.stringify(tokens));
  } catch {
    /* storage full or blocked */
  }
}

/**
 * Gives an element, and all cards inside it, the colors of an image:
 * - the color roles of M3, and the variables of Home Assistant
 * - the custom colors of the theme, tuned to the main color of the image
 *
 * An image without a clear color, such as one in black and white, changes nothing.
 */
export class ImageColors {
  constructor(host) {
    this.host = host;
    this._set = [];
  }

  /** `source` names the image for the cache, for example the entity that it belongs to. */
  update(hass, url, source) {
    const dark = hass.themes?.darkMode ?? window.matchMedia?.("(prefers-color-scheme: dark)").matches ?? false;
    const settings = themeSettings(hass);
    const key = JSON.stringify([url, dark, settings]);
    if (key === this._key) return;
    this._key = key;
    const again = () => {
      if (key !== this._key) return;
      this._key = null;
      this.update(hass, url, source);
    };
    // Without an image, no custom colors are needed.
    const own = url ? customColors(settings.customColors, dark, hass, again) : {};
    const apply = (tokens) => {
      if (key === this._key) this._apply(tokens, own);
    };
    if (!url) return apply(null);
    const cacheKey = `materia-art-palette:${source}:${dark ? "dark" : "light"}`;
    const settle = (tokens) => {
      apply(tokens);
      if (key === this._key) writeCache(cacheKey, tokens);
    };
    // An image that is already analysed (see warmArt) gives its colors on the first frame.
    const now = artPaletteNow(url, settings, dark);
    if (now !== undefined) settle(now);
    else {
      // Otherwise the colors of the last time, so the page does not start in other colors.
      const cached = readCache(cacheKey);
      if (cached && !this._applied) apply(cached);
      artPalette(url, settings, dark).then(settle, () => apply(null));
    }
    this._applied = true;
  }

  _apply(tokens, own) {
    const next = {};
    if (tokens) {
      for (const [name, hex] of Object.entries(harmonized(own, tokens.primary))) next[`--md-sys-cust-color-${name}`] = hex;
      for (const token of Object.keys(ART_TOKENS)) next[`--md-sys-color-${token}`] = tokens[token];
      for (const [name, token] of Object.entries(ART_OTHER_VARS)) next[name] = tokens[token];
    }
    shareNames(Object.keys(next));
    for (const name of this._set) if (!(name in next)) this.host.style.removeProperty(name);
    for (const [name, value] of Object.entries(next)) if (value) this.host.style.setProperty(name, value);
    this._set = Object.keys(next);
    this.host.toggleAttribute("tinted", !!tokens);
  }
}
