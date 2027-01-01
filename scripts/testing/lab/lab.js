// The test lab: Materia in a made-up home, with replacements for the elements of
// Home Assistant. They are not the real ones. Find the cause of a fault in the
// source of Materia before you report it.
import { states, change, newHass, connection } from "/performance/home.js";
import { look } from "/performance/patterns.js";

export { states, change, connection };
export const wait = (ms) => new Promise((done) => setTimeout(done, ms));
const post = (path, body) => fetch(path, { method: "POST", body });
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

/** Errors that no code caught. */
export const errors = [];
addEventListener("error", ({ message }) => message.includes("ResizeObserver loop") || errors.push(message));
addEventListener("unhandledrejection", ({ reason }) => errors.push(String(reason?.stack ?? reason?.message ?? reason).slice(0, 300)));

/** Prints one line. */
export const out = (...values) => post("/out", values.map((value) => (typeof value === "string" ? value : JSON.stringify(value))).join(" "));
/** Ends the scenario. It fails when `problem` has a text, or when there are errors that no code caught. */
export const done = (problem = "") => post("/done", [problem, ...new Set(errors)].filter(Boolean).join("\n"));

/** Each service call of the cards: { domain, service, data, target }. */
export const calls = [];
/** A new hass object that records the service calls. */
export const home = () => ({
  ...newHass(),
  callService: async (domain, service, data, target) => void calls.push({ domain, service, data, target }),
});

// The elements of Home Assistant that only show their content.
for (const tag of ["ha-card", "ha-icon", "ha-state-icon", "ha-expansion-panel", "ha-icon-button", "ha-button", "ha-sortable", "ha-svg-icon", "hui-card-picker"]) {
  customElements.define(tag, class extends HTMLElement {
    constructor() {
      super();
      this.attachShadow({ mode: "open" }).innerHTML = "<style>:host { display: block; }</style><slot></slot>";
    }
  });
}

/** A field of Home Assistant. It shows its settings as text. `pick(value)` does what a user does. */
class Field extends HTMLElement {
  pick(value) {
    this.dispatchEvent(new CustomEvent("value-changed", { detail: { value }, bubbles: true, composed: true }));
  }
  connectedCallback() {
    this.style.cssText = "display:block;padding:10px;margin:4px 0;background:#eee;border-bottom:1px solid gray;white-space:pre-line";
    this._show();
    this._timer = setInterval(() => this._show(), 100);
  }
  disconnectedCallback() {
    clearInterval(this._timer);
  }
  _show() {
    const text = this.text();
    if (text !== this.textContent) this.textContent = text;
  }
}
const kindOf = (selector) => Object.keys(selector ?? {})[0];
customElements.define("ha-selector", class extends Field {
  text() {
    return `[${kindOf(this.selector)}] ${this.label ?? ""} = ${JSON.stringify(this.value)}${this.placeholder ? ` (${this.placeholder})` : ""}${this.helper ? `: ${this.helper}` : ""}`;
  }
});
customElements.define("ha-form", class extends Field {
  text() {
    return (this.schema ?? []).map((field) => `[${kindOf(field.selector)}] ${this.computeLabel?.(field) ?? field.name} = ${JSON.stringify(this.data?.[field.name])}`).join("\n");
  }
});
customElements.define("ha-switch", class extends HTMLElement {
  checked = false;
  connectedCallback() {
    this.onclick = () => {
      this.checked = !this.checked;
      this.dispatchEvent(new Event("change", { bubbles: true, composed: true }));
    };
  }
});

// The editor of a card inside another card. Like the real one, it reports a
// change after about 14 ms, with the value that it has at that moment.
customElements.define("hui-card-element-editor", class extends HTMLElement {
  get value() {
    return this._value;
  }
  set value(value) {
    if (same(value, this._value)) return;
    const first = !this._value;
    this._value = value;
    if (first) this._open();
    else this._report();
  }
  get hass() {
    return this._hass;
  }
  set hass(hass) {
    this._hass = hass;
    if (this.editor) this.editor.hass = hass;
  }
  async _open() {
    const card = customElements.get(this._value.type.replace("custom:", ""));
    if (!card?.getConfigElement) return;
    this.editor = await card.getConfigElement();
    this.editor.hass = this._hass;
    this.editor.lovelace = this.lovelace;
    this.editor.addEventListener("config-changed", (event) => {
      event.stopPropagation();
      this.value = event.detail.config;
    });
    this.editor.setConfig(this._value);
    this.append(this.editor);
  }
  async _report() {
    this.editor?.setConfig(this._value);
    await wait(14);
    this.dispatchEvent(new CustomEvent("config-changed", { detail: { config: this._value }, bubbles: true, composed: true }));
  }
});

/** Makes a card. A card that is not from Materia becomes an empty element. */
export function make(config) {
  if (!config.type.startsWith("custom:materia-")) return document.createElement("div");
  const element = document.createElement(config.type.slice("custom:".length));
  element.setConfig(config);
  return element;
}
window.loadCardHelpers = async () => ({ createCardElement: make, createRowElement: make });
await import("/dist/materia.js");
export const root = document.getElementById("root");

/** All elements inside `node`, also those in shadow roots. */
export function* inside(node) {
  for (const part of [node.shadowRoot, node]) {
    for (const element of part?.querySelectorAll("*") ?? []) {
      yield element;
      if (element.shadowRoot) yield* inShadow(element);
    }
  }
}
function* inShadow(element) {
  for (const inner of element.shadowRoot.querySelectorAll("*")) {
    yield inner;
    if (inner.shadowRoot) yield* inShadow(inner);
  }
}
/** The visible elements with this tag name. */
export const find = (node, tag) => [...inside(node)].filter((element) => element.localName === tag && element.checkVisibility());

/** The type of each card in the card picker. */
export const types = () => window.customCards.map(({ type }) => type);
/** The config that the card picker gives to a new card. */
export const stub = async (type) => ({ ...(await customElements.get(type).getStubConfig?.(home(), Object.keys(states), [])), type: `custom:${type}` });

/** Puts a card on the page. */
export async function card(config, ms = 150) {
  const element = make(structuredClone(config));
  element.hass = home();
  root.append(element);
  await wait(ms);
  return element;
}
/** Removes all cards from the page. */
export const clear = () => root.replaceChildren();

/** What a user or a screen reader notices when `before` becomes `after`. An empty list means no difference. */
export async function effect(before, after) {
  const looks = [];
  for (const config of [before, after]) {
    const element = await card(config);
    looks.push(look(element, inside).split("\n"));
    element.remove();
  }
  const [old, now] = looks;
  const less = old.length - now.length;
  return [...now.filter((line, i) => line !== old[i]), ...(less > 0 ? [`${less} fewer elements`] : [])];
}

const HOSTS = {
  "materia-stack": (config) => ({ cards: [config] }),
  "materia-tabs": (config) => ({ items: [{ label: "A", value: "a", cards: [config] }] }),
  "materia-switcher": (config) => ({ items: [{ name: "A", card: config }] }),
  "materia-panel-host": (config) => ({ cards: [config], panels: {} }),
};

/**
 * Opens the editor of a card. `within` puts the card inside other cards, for
 * example ["materia-tabs", "materia-stack"]. With `updates`, the editor receives
 * a new hass object each 7 ms, as in a home where many entities change.
 *
 * Gives:
 * - top: the editor of the outer card
 * - editor: the editor of the card itself
 * - writes: each config that the editor reported
 * - config(): the config that Home Assistant saves
 * - close()
 */
export async function edit(config, { within = [], updates = false } = {}) {
  let whole = structuredClone(config);
  for (const host of [...within].reverse()) whole = { type: `custom:${host}`, ...HOSTS[host](whole) };
  const writes = [];
  const top = await customElements.get(whole.type.slice("custom:".length)).getConfigElement();
  top.hass = home();
  top.lovelace = { config: { views: [{ cards: [whole] }] } };
  top.setConfig(whole);
  top.addEventListener("config-changed", ({ detail }) => {
    writes.push(detail.config);
    top.setConfig(detail.config);
  });
  root.append(top);
  await wait(60);

  let editor = top;
  for (const host of within) {
    // An outer editor is not visible while an inner one is open.
    const seen = new Set(find(top, "hui-card-element-editor"));
    let inner;
    for (let step = 0; step < 4 && !inner?.editor; step++) {
      const slot = find(editor, "materia-card-slot-editor").find((element) => element.card && !element._open);
      if (slot) slot._open = true;
      else find(top, "materia-item-list-editor").find((list) => list.items?.length)?.renderRoot.querySelector(".open")?.click();
      await wait(80);
      inner = find(top, "hui-card-element-editor").find((element) => !seen.has(element));
    }
    if (!inner?.editor) throw new Error(`The card inside ${host} did not open.`);
    editor = inner.editor;
  }
  const timer = updates && setInterval(() => (top.hass = home()), 7);
  return {
    top,
    editor,
    writes,
    config: () => writes.at(-1) ?? whole,
    close() {
      clearInterval(timer);
      top.remove();
    },
  };
}

/** The fields that a user sees now. */
export const controls = (node) => [...inside(node)].filter((element) => element.checkVisibility()
  && /^(ha-selector|ha-form|materia-(choice|tone|look|color|action|conditions|template|seconds|state|rules|toolbar)[a-z-]*|materia-item-list-editor)$/.test(element.localName));

/** Clicks the visible button with this text. */
export async function press(node, text) {
  const button = find(node, "button").find((element) => element.textContent.trim() === text);
  if (!button) throw new Error(`There is no button "${text}".`);
  button.click();
  await wait(60);
}
