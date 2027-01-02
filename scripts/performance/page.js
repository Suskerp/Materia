// The checks. Each one finds a cause of slow cards that Materia had before.
import { ALLOWED, HOSTS, OPENED, OPTION_CASES, PREVIEWS, cases } from "./cases.js";
import { TESTS } from "./browser-tests.js";
import { OTHER_STATES, brokenValues, look, otherValues } from "./patterns.js";
import { UNUSED, change, connection, newHass, states } from "./home.js";

window.started = true;
const send = (path, body) => fetch(path, { method: "POST", body });

const CHECKS = {
  "own-entities": "no update when another entity changes",
  follows: "an update when its own entity changes",
  "same-dom": "an update without a change writes nothing to the page",
  "no-rework": "an update without a change does not go through its history again",
  "no-layout-read": "an update without a change does not measure the page",
  "off-screen": "no animation loop while the card is off screen",
  "hidden-page": "no requests while the page is hidden",
  "failed-request": "a failed request keeps the content",
  recovers: "a forecast that failed starts again with a new state",
  "clean-up": "no timer, subscription or listener remains after removal",
  "first-load": "no animation and no temporary text while the first data arrives",
  "same-height": "the same height before and after the first data arrives",
  editor: "the visual editor opens without an error, a missing text or a change of the config",
  lists: "the menu of a list in the editor copies, moves and removes a row, and undoes the removal",
  nested: "a change of a card inside another card stays, also when the editor updates at the same time",
  preview: "the preview scrolls to the card that is open in the editor, and stays there after a change. What the user opens stays open",
  "new-config": "a card that gets a new config looks the same as a new card",
  "grid-size": "the card asks for the same size in the grid before and after its data arrives",
  "broken-values": "the card shows no broken value when an entity has no value",
  refused: "the card shows the real state after a refused action",
  "options-work": "each option in the editor changes the card, and the card accepts it",
  "keeps-config": "another choice in the editor and back again loses nothing",
  fits: "nothing sticks out of the card at a small width",
  browser: "the unit tests that need a browser pass",
  example: "the card accepts its own picker example",
  errors: "no error during the checks",
};
/** All subscriptions except the one that the cards share while the page is open. */
const cardSubscriptions = () => {
  const all = [...connection.subscriptions.values()];
  const shared = all.findIndex((message) => message.event_type === "lovelace_updated");
  return all.length - (shared < 0 ? 0 : 1);
};
const problems = [];
const tested = Object.fromEntries(Object.keys(CHECKS).map((check) => [check, new Set()]));
let current = "start";
function report(check, detail) {
  tested[check].add(current);
  if (detail && !ALLOWED[check]?.[current] && !problems.some((p) => p.check === check && p.name === current)) problems.push({ check, name: current, detail: String(detail) });
}
addEventListener("error", (event) => event.message.includes("ResizeObserver loop") || report("errors", event.message));
addEventListener("unhandledrejection", (event) => report("errors", event.reason?.message ?? event.reason));

// --- Instruments, in place before the cards load ---

// A timer of one second or more runs only when a check asks for it.
// So no result depends on the speed of the computer.
const LONG_MS = 1000;
const native = { setTimeout: window.setTimeout.bind(window), clearTimeout: window.clearTimeout.bind(window), raf: window.requestAnimationFrame.bind(window) };
const wait = (ms) => new Promise((done) => native.setTimeout(done, ms));
const frame = () => new Promise((done) => native.raf(done));
const timers = new Map();
let timerId = 1e9;
window.setTimeout = (run, ms = 0, ...args) => {
  if (ms < LONG_MS) return native.setTimeout(run, ms, ...args);
  timers.set(++timerId, { run: () => run(...args), repeat: false });
  return timerId;
};
window.setInterval = (run, ms, ...args) => {
  timers.set(++timerId, { run: () => run(...args), repeat: true });
  return timerId;
};
window.clearTimeout = window.clearInterval = (id) => void (timers.delete(id) || native.clearTimeout(id));
function runTimers(repeat) {
  for (const [id, timer] of [...timers]) {
    if (timer.repeat !== repeat) continue;
    if (!repeat) timers.delete(id);
    timer.run();
  }
}

// While `frozen` is set, the time does not change. So a position or a clock
// that follows the time does not count as a change.
let frozen = 0;
const RealDate = Date;
const realNow = performance.now.bind(performance);
let frozenNow = 0;
window.Date = class extends RealDate {
  constructor(...args) {
    super(...(args.length || !frozen ? args : [frozen]));
  }
  static now() {
    return frozen || RealDate.now();
  }
};
performance.now = () => (frozen ? frozenNow : realNow());
function freeze(on) {
  frozenNow = realNow();
  frozen = on ? RealDate.now() : 0;
}

let frames = 0;
window.requestAnimationFrame = (run) => {
  frames++;
  return native.raf(run);
};

const listeners = new Set();
for (const target of [window, document]) {
  const { addEventListener: add, removeEventListener: remove } = target;
  const key = (type, run, options) => `${type} ${typeof options === "object" ? !!options?.capture : !!options} ${idOf(run)}`;
  target.addEventListener = function (type, run, options) {
    if (run && !options?.once) listeners.add(key(type, run, options));
    options?.signal?.addEventListener("abort", () => listeners.delete(key(type, run, options)));
    return add.call(this, type, run, options);
  };
  target.removeEventListener = function (type, run, options) {
    if (run) listeners.delete(key(type, run, options));
    return remove.call(this, type, run, options);
  };
}
const ids = new WeakMap();
let lastId = 0;
function idOf(object) {
  if (!ids.has(object)) ids.set(object, ++lastId);
  return ids.get(object);
}

// Work on long lists, and reads of the layout, while `watching` is on.
let watching = false;
let longLists = 0;
let layoutReads = {};
const LONG_LIST = 300;
for (const name of ["sort", "filter", "map", "reduce", "forEach"]) {
  const original = Array.prototype[name];
  Object.defineProperty(Array.prototype, name, {
    configurable: true,
    writable: true,
    value: function (...args) {
      if (watching && this.length > LONG_LIST) longLists++;
      return original.apply(this, args);
    },
  });
}
const noteRead = (name) => watching && (layoutReads[name] = (layoutReads[name] || 0) + 1);
for (const [prototype, names] of [
  [HTMLElement.prototype, ["offsetWidth", "offsetHeight", "offsetTop", "offsetLeft"]],
  [Element.prototype, ["clientWidth", "clientHeight", "scrollWidth", "scrollHeight"]],
]) {
  for (const name of names) {
    const property = Object.getOwnPropertyDescriptor(prototype, name);
    Object.defineProperty(prototype, name, { ...property, get() { noteRead(name); return property.get.call(this); } });
  }
}
const { getBoundingClientRect } = Element.prototype;
Element.prototype.getBoundingClientRect = function () {
  noteRead("getBoundingClientRect");
  return getBoundingClientRect.call(this);
};

let hidden = false;
Object.defineProperty(document, "hidden", { get: () => hidden });
Object.defineProperty(document, "visibilityState", { get: () => (hidden ? "hidden" : "visible") });
function setHidden(value) {
  hidden = value;
  document.dispatchEvent(new Event("visibilitychange"));
}

// --- Stubs for elements of Home Assistant ---

for (const tag of ["ha-card", "ha-icon", "ha-state-icon"]) {
  customElements.define(tag, class extends HTMLElement {
    constructor() {
      super();
      this.attachShadow({ mode: "open" }).innerHTML = "<style>:host{display:block}</style><slot></slot>";
    }
  });
}
const createCardElement = (config) => {
  if (!config.type.startsWith("custom:")) return document.createElement("div"); // a card of Home Assistant
  const element = document.createElement(config.type.replace("custom:", ""));
  element.setConfig(config);
  return element;
};
window.loadCardHelpers = async () => ({ createCardElement, createRowElement: createCardElement });

await import("/dist/materia.js");

// Count the updates of each element. `update` runs only after `shouldUpdate`.
let updates = {};
{
  let prototype = customElements.get("materia-card").prototype;
  let base;
  for (; prototype; prototype = Object.getPrototypeOf(prototype)) if (Object.hasOwn(prototype, "update")) base = prototype;
  const { update } = base;
  base.update = function (...args) {
    updates[this.localName] = [updates[this.localName], [...args[0].keys()].join(" + ") || "requestUpdate"].filter(Boolean).join(", ");
    return update.apply(this, args);
  };
}

// --- Helpers ---

const root = document.getElementById("root");
let mark = 0;

function* elementsIn(node) {
  for (const element of (node.shadowRoot ?? node).querySelectorAll("*")) {
    yield element;
    if (element.shadowRoot) yield* elementsIn(element);
  }
  if (node.shadowRoot) for (const child of node.querySelectorAll("*")) if (child.shadowRoot) yield* elementsIn(child);
}
/** Lit updates run in microtasks. No timer or frame can run between them. */
async function microtasks() {
  for (let i = 0; i < 60; i++) await null;
}
async function settle(ms = 60) {
  await frame();
  await frame();
  await wait(ms);
}
/** The text and the number of drawn parts. */
function contentOf(card) {
  let text = "";
  let drawn = 0;
  for (const element of elementsIn(card)) {
    if (["path", "rect", "circle", "line"].includes(element.localName)) drawn++;
    for (const node of element.childNodes) if (node.nodeType === Node.TEXT_NODE && element.localName !== "style") text += node.data.trim();
  }
  return { size: text.length, drawn };
}
/** Each text that the user can see. */
function visibleTexts(card) {
  const texts = new Set();
  for (const element of elementsIn(card)) {
    if (element.localName === "style" || getComputedStyle(element).visibility === "hidden") continue;
    for (const node of element.childNodes) if (node.nodeType === Node.TEXT_NODE && node.data.trim()) texts.add(node.data.trim());
  }
  return texts;
}
/** Transitions that run now, as "element property". */
function transitionsIn(card) {
  const found = new Set();
  for (const element of [card, ...elementsIn(card)]) {
    for (const animation of element.getAnimations()) if (animation instanceof CSSTransition) found.add(`${element.className?.baseVal ?? (element.className || element.localName)} ${animation.transitionProperty}`);
  }
  return found;
}
function entitiesOf(config, found = new Set()) {
  for (const [key, value] of Object.entries(config ?? {})) {
    if (/action|conditions|cards|items|sections/.test(key)) continue;
    if (typeof value === "string" && value in states) found.add(value);
    else if (typeof value === "object") entitiesOf(value, found);
  }
  return found;
}
/** The records that changed something. Writing the same value again costs almost nothing. */
function changesIn(records) {
  const seen = new Set();
  const changes = {};
  const count = (what) => (changes[what] = (changes[what] || 0) + 1);
  const textOf = (nodes) => [...nodes].map((node) => node.textContent).join("");
  for (const { target, type, attributeName, oldValue, addedNodes, removedNodes } of records) {
    if (type === "childList") {
      const elements = [...addedNodes, ...removedNodes].some((node) => node.nodeType === Node.ELEMENT_NODE);
      if (elements || textOf(addedNodes) !== textOf(removedNodes)) count(`${target.localName ?? "root"} content`);
      continue;
    }
    // The first record of an attribute or a text has the value from before all writes.
    const key = `${idOf(target)} ${attributeName}`;
    if (seen.has(key)) continue;
    seen.add(key);
    const value = type === "attributes" ? target.getAttribute(attributeName) : target.data;
    if (value !== oldValue) count(`${target.localName ?? "text"} ${attributeName ?? ""}`.trim());
  }
  return changes;
}
/** Push a new hass and give the updates that follow. */
async function push(card) {
  updates = {};
  card.hass = newHass();
  await microtasks();
  return updates;
}
const list = (object) => Object.entries(object).map(([name, count]) => `${name} ${count}×`).join(", ");

// --- The checks for one card ---

async function check(name, config) {
  current = name;
  const before = { timers: timers.size, listeners: listeners.size, subscriptions: cardSubscriptions() };
  const card = createCardElement(config);
  card.hass = newHass();
  root.append(card);
  await settle(150);
  await push(card); // the first new hass can start template subscriptions
  await settle();
  const usesForecast = [...connection.subscriptions.values()].some((message) => message.type === "weather/subscribe_forecast");

  // first-load
  const giveAnswers = connection.slow();
  const slowCard = createCardElement(config);
  slowCard.hass = newHass();
  root.append(slowCard);
  await settle();
  await push(slowCard);
  await settle();
  const early = visibleTexts(slowCard);
  const heightBefore = slowCard.offsetHeight;
  const moving = new Set();
  giveAnswers();
  for (let i = 0; i < 6; i++) {
    await frame();
    for (const what of transitionsIn(slowCard)) moving.add(what);
  }
  await settle();
  const final = visibleTexts(slowCard);
  // A running time such as "0:40" changes by itself.
  const isRunningTime = (text) => /^-?\d+(:\d\d)+$/.test(text);
  const replaced = [...early].filter((text) => !isRunningTime(text) && ![...final].some((last) => last === text || last.startsWith(`${text} · `)));
  report("first-load", (moving.size || replaced.length) && [
    moving.size && `animates ${[...moving].join(", ")}`,
    replaced.length && `replaces the text ${replaced.map((text) => JSON.stringify(text)).join(", ")}`,
  ].filter(Boolean).join("; "));
  const heightAfter = slowCard.offsetHeight;
  report("same-height", Math.abs(heightAfter - heightBefore) > 1 && `${heightBefore} px became ${heightAfter} px`);
  slowCard.remove();
  await settle(20);

  // own-entities. The check knows only the name of an element, so a card in a card with cards is not checked here.
  const withCards = [card, ...elementsIn(card)].some((element) => element.localName === "materia-card" && element._ownCards.length);
  await push(card);
  change(UNUSED, ++mark, mark);
  const other = Object.fromEntries(Object.entries(await push(card)).filter(([element]) => !HOSTS[element] && !(element === "materia-card" && withCards && HOSTS["materia-card with cards"])));
  report("own-entities", Object.keys(other).length && Object.entries(other).map(([element, why]) => `${element} updates for ${why}`).join(", "));

  // follows
  for (const id of entitiesOf(config)) {
    change(id, ++mark);
    const own = await push(card);
    report("follows", !Object.keys(own).length && `no update after a change of ${id}`);
  }
  await settle();

  // same-dom, no-rework, no-layout-read
  const all = [card, ...elementsIn(card)].filter((element) => element.requestUpdate);
  let records = [];
  const observer = new MutationObserver((list) => records.push(...list));
  const observed = { subtree: true, childList: true, attributes: true, characterData: true, attributeOldValue: true, characterDataOldValue: true };
  for (const element of all) if (element.shadowRoot) observer.observe(element.shadowRoot, observed);
  freeze(true);
  for (const element of all) element.requestUpdate();
  await microtasks(); // gives every part the frozen time
  observer.takeRecords();
  records = [];
  longLists = 0;
  layoutReads = {};
  watching = true;
  for (const element of all) element.requestUpdate();
  await microtasks();
  watching = false;
  const writes = changesIn([...records, ...observer.takeRecords()]);
  observer.disconnect();
  freeze(false);
  report("same-dom", Object.keys(writes).length && list(writes));
  report("no-rework", longLists && `${longLists} passes over a list of more than ${LONG_LIST} rows`);
  report("no-layout-read", Object.keys(layoutReads).length && list(layoutReads));

  // off-screen
  root.style.marginTop = "5000px";
  await settle(100);
  frames = 0;
  for (let i = 0; i < 10; i++) await frame();
  report("off-screen", frames && `${frames} loop steps in 10 frames`);
  root.style.marginTop = "";
  await settle(100);

  // hidden-page
  setHidden(true);
  connection.requests.length = 0;
  runTimers(true);
  await settle();
  report("hidden-page", connection.requests.length && `${connection.requests.length} requests, for example ${connection.requests[0]?.type}`);
  setHidden(false);
  await settle();

  // failed-request
  const full = contentOf(card);
  connection.fail = true;
  connection.requests.length = 0;
  runTimers(true);
  await settle();
  if (connection.requests.length) {
    const left = contentOf(card);
    report("failed-request", (left.drawn < full.drawn || left.size < full.size / 2) && `${full.drawn} drawn parts became ${left.drawn}, ${full.size} characters became ${left.size}`);
  }
  connection.fail = false;
  runTimers(false);
  await settle();

  // clean-up
  card.remove();
  await settle();
  const left = Object.entries({ timers: timers.size, listeners: listeners.size, subscriptions: cardSubscriptions() })
    .map(([what, count]) => [what, count - before[what]])
    .filter(([, count]) => count > 0);
  report("clean-up", left.length && left.map(([what, count]) => `${count} ${what}`).join(", "));

  // recovers
  if (usesForecast) {
    connection.fail = true;
    const late = createCardElement(config);
    late.hass = newHass();
    root.append(late);
    for (let i = 0; i < 6; i++) {
      await settle(20);
      runTimers(false);
    }
    connection.fail = false;
    change("weather.home", ++mark, "sunny");
    await push(late);
    await settle();
    change("weather.home", ++mark, "cloudy");
    await push(late);
    await settle();
    report("recovers", ![...connection.subscriptions.values()].some((message) => message.type === "weather/subscribe_forecast") && "no new forecast request");
    late.remove();
    await settle(20);
    change("weather.home", ++mark, "partlycloudy");
  }
  report("errors");
}

// --- The visual editor of one card ---

for (const tag of ["ha-selector", "ha-form", "ha-expansion-panel", "ha-icon-button", "ha-button", "ha-sortable", "ha-svg-icon"]) {
  if (!customElements.get(tag)) customElements.define(tag, class extends HTMLElement {});
}
// The editor of Home Assistant for a card inside a card. Like the real one, it
// reports a change a moment later, with the value that it has at that time.
customElements.define("hui-card-picker", class extends HTMLElement {});
customElements.define("hui-card-element-editor", class extends HTMLElement {
  get value() {
    return this._value;
  }
  set value(value) {
    if (JSON.stringify(value) === JSON.stringify(this._value)) return;
    const first = !this._value;
    this._value = value;
    this._show(first);
  }
  async _show(first) {
    if (first) {
      const type = customElements.get(this._value.type.replace("custom:", ""));
      if (!type) return; // a card of Home Assistant
      this.editor = await type.getConfigElement();
      this.editor.hass = this.hass;
      this.editor.addEventListener("config-changed", (event) => {
        event.stopPropagation();
        this.value = event.detail.config;
      });
    }
    this.editor.setConfig(this._value);
    if (first) return this.append(this.editor);
    await wait(10);
    this.dispatchEvent(new CustomEvent("config-changed", { detail: { config: this._value }, bubbles: true, composed: true }));
  }
});
/** Changes a card in a stack, while each part of the editor updates. */
async function checkNested(name, config) {
  if (!customElements.get(config.type.replace("custom:", "")).getConfigElement) return;
  current = name;
  const editor = await customElements.get("materia-stack").getConfigElement();
  let written;
  editor.addEventListener("config-changed", (event) => (written = event.detail.config));
  editor.hass = newHass();
  editor.setConfig({ type: "custom:materia-stack", cards: [{ type: "custom:materia-stack", cards: [structuredClone(config)] }] });
  root.append(editor);
  await settle(20);
  for (let depth = 0; depth < 2; depth++) {
    listsIn(editor).at(-1).renderRoot.querySelector(".open").click();
    await settle(20);
  }
  const inner = [...elementsIn(editor)].filter((element) => element.localName === "hui-card-element-editor").at(-1).editor;
  inner.dispatchEvent(new CustomEvent("config-changed", { detail: { config: { ...config, probe: 1 } }, bubbles: true, composed: true }));
  for (let i = 0; i < 8; i++) {
    for (const element of elementsIn(editor)) element.requestUpdate?.();
    await wait(5);
  }
  await settle(20);
  report("nested", written?.cards[0].cards[0].probe !== 1 && "the change is lost");
  editor.remove();
}
/** Each label and help text in the editor, also those that Home Assistant draws. */
function editorTexts(editor) {
  const texts = [];
  for (const element of elementsIn(editor)) {
    for (const node of element.childNodes) if (node.nodeType === Node.TEXT_NODE && element.localName !== "style") texts.push(node.data.trim());
    // An element of Materia translates its own texts.
    if (!element.localName.startsWith("materia-")) texts.push(element.label, element.helper, element.header);
    // A list gives its schema to the form on the page of a row.
    if (element.localName === "materia-item-list-editor") continue;
    for (const field of Array.isArray(element.schema) ? element.schema : []) {
      texts.push(element.computeLabel?.(field), element.computeHelper?.(field));
      if (field.helper && !element.computeHelper?.(field)) texts.push(`e_hidden_help_of_${field.name}`);
    }
  }
  return texts.filter((text) => typeof text === "string");
}
const listsIn = (editor) => [...elementsIn(editor)].filter((element) => element.localName === "materia-item-list-editor" && element.checkVisibility());
/** Uses each list in the editor as a user does: with its buttons. */
async function checkLists(editor, texts, depth = 0) {
  for (let at = 0; at < listsIn(editor).length; at++) {
    const list = listsIn(editor)[at];
    const click = async (selector, row = 0) => {
      list.renderRoot.querySelectorAll(selector)[row].click();
      await settle(20);
    };
    const choose = async (row, icon) => {
      await click(".row > ha-icon-button", row);
      list.renderRoot.querySelector(`.menu ha-icon[icon="${icon}"]`).closest("button").click();
      await settle(20);
    };
    const now = () => JSON.stringify(list.items ?? []);
    const back = async () => {
      const page = [...elementsIn(editor)].filter((element) => element.localName === "materia-item-page").at(-1);
      page?.renderRoot.querySelector(".head ha-icon-button").click();
      await settle(20);
      return !!page;
    };
    const faults = [];
    if (!list.items?.length && !list.fixed && !list.noAdd) {
      await click(".add");
      if (!(await back())) faults.push("a new row does not open");
    }
    const count = list.items?.length ?? 0;
    if (!count) continue;
    if (!list.fixed && !list.flat && !list.noCopy) {
      const before = now();
      await choose(0, "mdi:content-copy");
      if (list.items.length !== count + 1) faults.push("Duplicate");
      const copied = now();
      await choose(0, "mdi:arrow-down");
      await choose(1, "mdi:arrow-up");
      if (now() !== copied) faults.push("Move");
      await choose(1, "mdi:delete");
      if (now() !== before) faults.push("Remove");
      await click(".undo button");
      if (now() !== copied) faults.push("Undo");
      await choose(1, "mdi:delete");
    }
    for (let row = 0; row < count && !list.flat; row++) {
      await click(".open", row);
      if (list.checkVisibility()) faults.push("the list stays on the page of a row");
      texts.push(...editorTexts(editor));
      if (depth < 2) await checkLists(editor, texts, depth + 1);
      if (!(await back()) || !list.checkVisibility()) faults.push("Back");
    }
    report("lists", faults.length && `${list.addLabel}: ${[...new Set(faults)].join(", ")}`);
  }
}
async function checkEditor(name, config) {
  const type = customElements.get(config.type.replace("custom:", ""));
  if (!type.getConfigElement) return;
  current = name;
  const editor = await type.getConfigElement();
  const written = [];
  editor.addEventListener("config-changed", (event) => written.push(event.detail.config));
  editor.hass = newHass();
  editor.setConfig(structuredClone(config));
  root.append(editor);
  await settle(20);
  const texts = editorTexts(editor);
  const opened = written.length;
  await checkLists(editor, texts);
  const missing = texts.filter((text) => /^(e|ed|f)_[a-z0-9_]+$/.test(text));
  report("editor", (missing.length || opened || !editor.shadowRoot?.childElementCount) && [
    missing.length && `shows no text for ${[...new Set(missing)].join(", ")}`,
    opened && "changes the config when it opens",
    !editor.shadowRoot?.childElementCount && "is empty",
  ].filter(Boolean).join("; "));
  editor.remove();
}

/** The content of a card as text, without the numbers that differ for each element. */
function drawn(node, nodesOf = (node) => (node.shadowRoot ?? node).childNodes) {
  let text = "";
  for (const child of nodesOf(node)) {
    if (child.nodeType === Node.TEXT_NODE) text += child.data.trim();
    if (child.nodeType !== Node.ELEMENT_NODE || child.localName === "style") continue;
    const names = [...child.attributes].map(({ name, value }) => `${name}=${value.replace(/\s+/g, " ").trim()}`).map((name) => name.replace(/--mm-auto-size: [\d.]+px;?/, "")).filter((name) => !/^(id|aria-labelledby|aria-controls|aria-describedby|for|clip-path|mask|fill)=.*\d/.test(name));
    text += `<${child.localName} ${names.sort().join(" ")}>${drawn(child, nodesOf)}`;
  }
  return text;
}
/** A card with a new config must show the same as a new card. The editor gives a card a new config many times. */
async function checkNewConfig(name, config) {
  current = name;
  const type = config.type.replace("custom:", "");
  const first = { ...(await customElements.get(type).getStubConfig?.(newHass(), Object.keys(states), [])), type: config.type };
  const size = (card) => JSON.stringify(card.getGridOptions?.());
  let asked;
  freeze(true); // the position in a song must not move between the two cards
  const cards = [first, config].map((start) => {
    const card = document.createElement(type);
    card.setConfig(structuredClone(start));
    asked = size(card);
    card.hass = newHass();
    root.append(card);
    return card;
  });
  await settle();
  cards[0].setConfig(structuredClone(config));
  await settle(20);
  for (const card of cards) await push(card);
  await settle(400);
  report("grid-size", asked !== size(cards[1]) && `${asked} became ${size(cards[1])}`);
  const [used, fresh] = cards.map(shown);
  freeze(false);
  let at = 0;
  while (used[at] === fresh[at] && at < used.length) at++;
  report("new-config", used !== fresh && `"${used.slice(at - 60, at + 60)}" and not "${fresh.slice(at - 60, at + 60)}"`);
  for (const card of cards) card.remove();
}

/** New cards on the page at the same time and in the same place. So one wait is enough for all of them.
 *  `variants`: [{ config, change }]. A card that does not accept its config gives { error }. */
async function showAll(variants) {
  root.style.cssText = "display:grid;align-items:start";
  const cards = variants.map(({ config, change = (hass) => hass }) => {
    try {
      const card = document.createElement(config.type.replace("custom:", ""));
      card.setConfig(structuredClone(config));
      card.style.gridArea = "1 / 1";
      card.hass = change(newHass());
      return card;
    } catch (error) {
      return { error };
    }
  });
  root.append(...cards.filter((card) => !card.error));
  await settle(80);
  return cards;
}
function clearRoot() {
  root.replaceChildren();
  root.style.cssText = "";
}

/** The cards that a check removed must not leave an animation loop. */
async function checkLoops(check) {
  clearRoot();
  await frame();
  await frame();
  frames = 0;
  for (let i = 0; i < 5; i++) await frame();
  report("clean-up", frames > 5 && `an animation loop remains after the check "${check}"`);
}
async function checkBrokenValues(name, config) {
  current = name;
  const variants = [{ config, text: "each entity has a value" }].concat([...entitiesOf(config)].slice(0, 8).flatMap((id) => ["unavailable", "unknown", undefined].map((state) => ({
    config,
    text: `${id} ${state ?? "missing"}`,
    change: (hass) => {
      const { [id]: old, ...others } = hass.states;
      return { ...hass, states: state ? { ...others, [id]: { ...old, state, attributes: { friendly_name: old.attributes.friendly_name } } } : others };
    },
  }))));
  const cards = await showAll(variants);
  const faults = cards.map((card, at) => [variants[at].text, card.error?.message ?? brokenValues(card, elementsIn)]).filter(([, found]) => found);
  report("broken-values", faults.slice(0, 4).map((fault) => fault.join(": ")).join(" / "));
  clearRoot();
}

const firstDifference = (before, after) => {
  let at = 0;
  while (before[at] === after[at]) at++;
  return `"${before.slice(Math.max(0, at - 15), at + 15)}" became "${after.slice(Math.max(0, at - 15), at + 15)}"`;
};
/** The widths of a card on a phone: 6, 9 and 12 columns of the grid. A card does not have to fit in less than its smallest number of columns. */
async function checkFits(name, config) {
  current = name;
  const faults = new Set();
  for (const [columns, width] of [[6, 172], [9, 262], [12, 352]]) {
    const [card] = await showAll([{ config }]);
    if (columns < (card.getGridOptions?.().min_columns ?? 0)) {
      clearRoot();
      continue;
    }
    card.style.width = `${width}px`;
    await settle(60);
    const start = root.getBoundingClientRect().left;
    for (const element of elementsIn(card)) {
      if (!element.matches("button, [role=button], input, ha-icon, ha-state-icon") || !element.checkVisibility({ visibilityProperty: true, opacityProperty: true })) continue;
      const { left, right, width: size } = element.getBoundingClientRect();
      if (size && (right > start + width + 1 || left < start - 1) && !scrolls(element, card)) faults.add(`${width} px: ${element.getAttribute("aria-label") || element.className || element.localName} ends at ${Math.round(right - start)}`);
    }
    clearRoot();
  }
  report("fits", [...faults].slice(0, 4).join(", "));
}
/** Whether the user can scroll to this element, sideways. */
function scrolls(element, card) {
  for (let node = element; node && node !== card; node = node.assignedSlot ?? node.parentElement ?? node.getRootNode().host) if (/auto|scroll/.test(getComputedStyle(node).overflowX)) return true;
  return false;
}

/** Runs each action of the card. Home Assistant refuses them all. */
async function checkRefused(name, config) {
  current = name;
  const targets = (card) => [...elementsIn(card)].filter((element) => element.checkVisibility() && element.matches("button, [role=button], [role=switch], [role=option], [role=radio], [role=slider], .interactive"));
  const words = (card) => [...visibleTexts(card)].sort().join("|") + targets(card).map((element) => ["aria-pressed", "aria-checked", "aria-valuenow"].map((attribute) => element.getAttribute(attribute))).join();
  const [sample] = await showAll([{ config }]);
  const count = Math.min(12, targets(sample).length);
  clearRoot();
  const refused = Array(count).fill(0);
  const cards = await showAll(refused.map((_, at) => ({ config, change: (hass) => ({ ...hass, callService: async () => { refused[at]++; throw new Error("refused"); } }) })));
  freeze(true);
  const before = cards.map(words);
  const names = cards.map((card, at) => {
    const target = targets(card)[at];
    if (!target) return "";
    target.dispatchEvent(new MouseEvent("click", { bubbles: true, composed: true }));
    const key = target.matches("[role=slider]") ? "ArrowRight" : "Enter";
    if (!refused[at]) for (const type of ["keydown", "keyup"]) target.dispatchEvent(new KeyboardEvent(type, { key, bubbles: true, composed: true }));
    return target.getAttribute("aria-label") || target.innerText.trim() || target.className;
  });
  if (count) await settle(600);
  const faults = names.map((name, at) => refused[at] && words(cards[at]) !== before[at] && `${name}: ${firstDifference(before[at], words(cards[at]))}`).filter(Boolean);
  freeze(false);
  report("refused", [...new Set(faults)].slice(0, 4).join(", "));
  clearRoot();
}

/** Each field of an editor, with for each case if it changed the card. */
const fields = {};
/** Changes each field of the editor, one at a time, and looks at the card. */
async function checkOptions(name, config) {
  const type = customElements.get(config.type.replace("custom:", ""));
  if (!type.getConfigElement) return;
  current = name;
  const editor = await type.getConfigElement();
  let saved = config;
  editor.addEventListener("config-changed", (event) => editor.setConfig((saved = event.detail.config)));
  const reset = async () => {
    editor.setConfig((saved = structuredClone(config)));
    await microtasks();
  };
  editor.hass = newHass();
  await reset();
  root.append(editor);
  await settle(20);
  const lost = [];
  const variants = [{ config }];
  /** Tries the other values of a field. `set` gives it one. */
  const attempt = async (field, value, others, set, isChoice) => {
    for (const other of others) {
      await reset();
      set(other);
      await microtasks();
      variants.push({ config: saved, field, other });
      if (!isChoice) continue;
      set(value);
      await microtasks();
      const gone = Object.keys(config).filter((key) => JSON.stringify(saved[key]) !== JSON.stringify(config[key]));
      if (gone.length) lost.push(`${field} ${JSON.stringify(other)}: ${gone.join(" + ")}`);
    }
    await reset();
  };
  const { top = [], sections = [] } = editor._sectionsMemo ?? {};
  for (const field of [...top, ...sections.flatMap((section) => section.fields)].flatMap((field) => field.pair ?? [field])) {
    if (!field.selector) continue;
    const value = editor._formData()[field.name];
    await attempt(field.name, value, otherValues(field, value), (next) => editor._fieldChanged(field.name, { stopPropagation() {}, detail: { value: next } }), !!field.selector.select);
  }
  const choices = () => [...elementsIn(editor)].filter((element) => element.localName === "materia-choice-field" && !element.multiple);
  for (const [at, { label, options = [], value }] of choices().entries()) {
    if (value === undefined) continue;
    const others = options.map((option) => option.value).filter((other) => other !== value);
    await attempt(label || `choice ${at + 1}`, value, others, (next) => {
      const now = label ? choices().find((element) => element.label === label) : choices()[at];
      now?.dispatchEvent(new CustomEvent("value-changed", { detail: { value: next }, bubbles: true, composed: true }));
    }, true);
  }
  editor.remove();
  freeze(true);
  const works = {};
  const errors = [];
  const domain = config.entity?.split(".")[0];
  for (const state of [undefined, ...(OTHER_STATES[domain] ?? [])]) {
    const change = (hass) => (state ? { ...hass, states: { ...hass.states, [config.entity]: { ...hass.states[config.entity], state } } } : hass);
    // A field that already changed the card needs no other state.
    const left = variants.slice(1).filter(({ field }) => !works[field]);
    for (let at = 0; at < left.length; at += 40) {
      const group = left.slice(at, at + 40);
      // The first config is in each group, to compare with a card that got the same wait.
      const [sample, ...cards] = await showAll([variants[0], ...group].map((variant) => ({ ...variant, change })));
      const first = look(sample, elementsIn);
      group.forEach(({ field, other }, index) => {
        const card = cards[index];
        if (card.error && !state) errors.push(`${field} ${JSON.stringify(other)}: ${card.error.message}`);
        works[field] ||= !!card.error || look(card, elementsIn) !== first;
      });
      clearRoot();
    }
  }
  freeze(false);
  for (const field in works) (fields[`${config.type.replace("custom:", "")}: ${field}`] ??= []).push(works[field]);
  report("options-work", errors.join(" / "));
  report("keeps-config", lost.join(" / "));
}

/** The preview must show the open card, also after a change. The test builds the dialog of
 *  Home Assistant: the editor and the preview, each with its own scroll bar. */
async function checkPreview(name, { config: shared, open }) {
  current = name;
  const config = JSON.parse(JSON.stringify(shared)); // no object twice, as in a saved dashboard
  const [left, right] = ["editor", "preview"].map(() => {
    const side = document.createElement("div");
    side.style.cssText = "float: left; width: 400px; height: 500px; overflow: auto";
    side.append(document.createElement("div"));
    return side;
  });
  const dialog = document.createElement("div");
  dialog.style.width = "900px";
  dialog.append(left, right);
  root.append(dialog);
  const type = config.type.replace("custom:", "");
  const card = document.createElement(type);
  card.preview = true;
  card.setConfig(config);
  card.hass = newHass();
  right.firstChild.append(card);
  const editor = await customElements.get(type).getConfigElement();
  editor.hass = newHass();
  editor.setConfig(config);
  editor.addEventListener("config-changed", (event) => {
    editor.setConfig(event.detail.config);
    card.setConfig(event.detail.config);
  });
  left.firstChild.append(editor);
  await settle();
  for (const step of open) {
    if (step === "card") [...elementsIn(editor)].filter((element) => element.localName === "materia-card-slot-editor").at(-1)._open = true;
    else {
      const lists = [...elementsIn(editor)].filter((element) => element.localName === "materia-item-list-editor" && element._open == null);
      lists.findLast((list) => (typeof step === "string" ? list.items.some((item) => item.id === step) : list.items.length > step)).open(typeof step === "string" ? 0 : step);
    }
    await settle(60);
  }
  await wait(900);
  const cards = [...elementsIn(card)].filter((element) => element.localName === "materia-hero");
  const target = () => [...elementsIn(card)].find((element) => element.config?.name === "Target" && element.checkVisibility({ visibilityProperty: true }));
  const seen = () => {
    const box = target()?.getBoundingClientRect();
    const view = right.getBoundingClientRect();
    return box?.height > 0 && box.top >= view.top - 1 && box.bottom <= view.bottom + 1;
  };
  const faults = [];
  if (!seen()) faults.push("does not show the card that opens");
  const place = right.scrollTop;
  let lowest = place;
  right.addEventListener("scroll", () => (lowest = Math.min(lowest, right.scrollTop)));
  const inner = [...elementsIn(editor)].filter((element) => element.localName === "hui-card-element-editor").at(-1).editor;
  for (const icon of ["mdi:fan", "mdi:door"]) {
    inner._commit({ ...inner._config, icon });
    await settle(80);
    if (target()?.config.icon !== icon) faults.push("does not show the change");
  }
  await frame();
  if (!seen() || lowest < place - 40) faults.push("moves after a change");
  if (cards.some((element) => !element.isConnected)) faults.push("builds the other cards again");
  report("preview", [...new Set(faults)].join(", "));
  dialog.remove();
}

/** Also what is inside ha-card. Without the paths, because a wave moves all the time. */
const shown = (card) => drawn(card, (node) => [...(node.shadowRoot?.childNodes ?? []), ...node.childNodes].filter((child) => child.localName !== "path"));

/** What the user opens in the preview must stay open. Home Assistant makes a new element after each change. */
async function checkOpened(name, { config, tap: [selector, at = 0], more }) {
  current = name;
  const dialog = () => {
    const around = document.createElement("div");
    root.append(around);
    const build = async (config) => {
      const card = document.createElement(config.type.replace("custom:", ""));
      card.preview = true;
      card.setConfig(structuredClone(config));
      card.hass = newHass();
      around.replaceChildren(card);
      await settle(400);
      return card;
    };
    return { build, around };
  };
  const tap = async (card) => {
    [...elementsIn(card)].filter((element) => element.matches(selector))[at].click();
    await settle(500);
    return shown(card);
  };
  sessionStorage.clear();
  const faults = [];
  const { build, around } = dialog();
  const card = await build(config);
  const closed = shown(card);
  const opened = await tap(card);
  if (opened === closed) faults.push("the tap opens nothing");
  sessionStorage.clear(); // tabs also keep their choice there
  for (let i = 0; i < 2; i++) if (shown(await build(config)) !== opened) faults.push("closes what the user opened");
  const other = dialog();
  if (shown(await other.build(config)) !== closed) faults.push("also opens in another dialog");
  if (more) {
    const grown = shown(await other.build(more));
    const third = dialog();
    if (grown !== (await tap(await third.build(more)))) faults.push("stays closed when the editor adds a card");
    third.around.remove();
  }
  report("preview", [...new Set(faults)].join(", "));
  around.remove();
  other.around.remove();
}

// --- All cards ---

const query = new URLSearchParams(location.search);
const filter = query.get("filter");
const [part, parts] = query.get("part").split("/").map(Number);
const todo = { ...cases };
for (const { type } of window.customCards) {
  const stub = await customElements.get(type).getStubConfig?.(newHass(), Object.keys(states), []);
  try {
    if (part === 0) tested.example.add(type);
    document.createElement(type).setConfig({ ...stub, type: `custom:${type}` });
  } catch (error) {
    current = type;
    report("example", `the card refuses its picker example: ${error.message}`);
  }
  if (Object.values(cases).some((config) => config.type === `custom:${type}`)) continue;
  todo[`${type.replace("materia-", "")} (picker example)`] = { ...stub, type: `custom:${type}` };
}
const chosen = Object.entries(todo).filter(([name]) => name.includes(filter));
for (const [index, [name, config]] of chosen.entries()) {
  if (index % parts !== part) continue;
  try {
    await check(name, config);
    await checkEditor(name, config);
    await checkNested(name, config);
    await checkNewConfig(name, config);
    await checkBrokenValues(name, config);
    await checkLoops("broken-values");
    await checkFits(name, config);
    await checkRefused(name, config);
    await checkLoops("refused");
    await checkOptions(name, config);
    await checkLoops("options-work");
  } catch (error) {
    current = name;
    report("errors", error.stack);
  }
  root.replaceChildren();
}
for (const [index, [name, config]] of Object.entries(OPTION_CASES).filter(([name]) => name.includes(filter)).entries()) {
  if (index % parts !== part) continue;
  try {
    await checkOptions(name, config);
  } catch (error) {
    report("errors", error.stack);
  }
  clearRoot();
}
for (const [index, [name, preview]] of Object.entries(PREVIEWS).filter(([name]) => name.includes(filter)).entries()) {
  if (index % parts !== part) continue;
  try {
    await checkPreview(name, preview);
  } catch (error) {
    report("preview", error.stack);
  }
}
for (const [index, [name, opened]] of Object.entries(OPENED).filter(([name]) => name.includes(filter)).entries()) {
  if (index % parts !== part) continue;
  try {
    await checkOpened(name, opened);
  } catch (error) {
    report("preview", error.stack);
  }
}

/** Runs one test of browser-tests.js. */
async function runTest(name, run) {
  current = name;
  const before = { ...states };
  const calls = [];
  const withCalls = (hass) => ({ ...hass, callService: async (domain, service, data, target) => void calls.push({ domain, service, data, target }) });
  const find = (element, selector) => (element.shadowRoot ?? element).querySelector(selector);
  const mount = async (element) => {
    element.hass = withCalls(newHass());
    root.append(element);
    await settle(30);
    return element;
  };
  const fault = await run({
    calls,
    wait: settle,
    find,
    text: (element, selector = "ha-card") => find(element, selector)?.innerText.replace(/\s+/g, " ").trim() ?? "",
    set: (id, state, attributes = {}) => {
      const old = states[id] ?? states["sensor.power"];
      states[id] = { ...old, entity_id: id, state, attributes: { ...(states[id] ? old.attributes : {}), ...attributes } };
    },
    refuse: (card) => (card.hass = { ...card.hass, callService: () => Promise.reject(new Error("refused")) }),
    card: async (config) => {
      const card = document.createElement(config.type.replace("custom:", ""));
      card.setConfig(config);
      return mount(card);
    },
    editor: async (config) => {
      const editor = await customElements.get(config.type.replace("custom:", "")).getConfigElement();
      const page = {
        config,
        last: (tag) => [...elementsIn(editor)].filter((element) => element.localName === tag).at(-1),
        open: async (accepts) => {
          [...elementsIn(editor)].findLast((element) => element.localName === "materia-item-list-editor" && element.items?.length && accepts(element)).open(0);
          await settle(40);
        },
      };
      editor.addEventListener("config-changed", (event) => editor.setConfig((page.config = event.detail.config)));
      editor.setConfig(config);
      await mount(editor);
      return page;
    },
  });
  report("browser", fault);
  for (const id of Object.keys(states)) delete states[id];
  Object.assign(states, before);
  root.replaceChildren();
}
for (const [index, [name, run]] of Object.entries(TESTS).filter(([name]) => name.includes(filter)).entries()) {
  if (index % parts !== part) continue;
  try {
    await runTest(name, run);
  } catch (error) {
    report("browser", error.stack);
  }
}
await send("/result", JSON.stringify({
  problems,
  fields,
  checks: Object.fromEntries(Object.entries(CHECKS).map(([check, text]) => [check, { text, cards: tested[check].size }])),
}));
