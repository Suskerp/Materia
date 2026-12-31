import { showEdited } from "./edited-card.js";

/**
 * Tells the preview which card is open in the editor. Each list and each card
 * field reports what it has open. This module turns that into a path.
 */

const up = (node) => node.assignedSlot ?? node.parentNode ?? node.host;
const has = (outer, node) => {
  for (; node; node = up(node)) if (node === outer) return true;
  return false;
};

/** The path of a value in a config: the same object, or else a value that `same` accepts. */
export function pathOf(config, value, same = (a, b) => a === b) {
  if (same(config, value)) return [];
  if (!config || typeof config !== "object") return null;
  for (const [key, child] of Object.entries(config)) {
    const rest = pathOf(child, value, same);
    if (rest) return [Array.isArray(config) ? Number(key) : key, ...rest];
  }
  return null;
}

/** The path of item `index` of `items`. An editor can show a copy of its list, so
 *  an equal list is good too. */
export function itemPath(config, items, index) {
  const item = items[index];
  const equal = (a, b) => typeof a === typeof b && JSON.stringify(a) === JSON.stringify(b);
  const list = pathOf(config, items) ?? null;
  if (list) return [...list, index];
  for (const value of [item, item?.entry]) {
    const path = value && typeof value === "object" ? pathOf(config, value) : null;
    if (path) return path;
  }
  const copy = pathOf(config, items, equal);
  return copy ? [...copy, index] : pathOf(config, item?.entry ?? item, equal);
}

const opened = new Map(); // field -> { items, index }, from the outside in

/** The editor around a field. The page of an item can be in another editor than its list. */
function editorOf(field) {
  let node = up(field);
  while (node && !node._config) node = node.localName === "materia-item-page" ? node.list : up(node);
  return node;
}

/** null: nothing is open. undefined: a change is not complete, and the fields do not match yet. */
function currentPath() {
  const paths = new Map(); // editor -> the path inside its config
  for (const [field, { items, index }] of opened) {
    const editor = editorOf(field);
    const path = editor && itemPath(editor._config, items, index);
    if (!path) return undefined;
    paths.set(editor, path);
  }
  return paths.size ? [...paths.values()].flat() : null;
}

/** For a list or a card field: the item that is open, or no `items` when none is open. */
export function reportOpen(field, items, index) {
  if (items) opened.set(field, { items, index });
  else if (!opened.delete(field)) return;
  if (!opened.size) target = null;
  const path = currentPath();
  if (path !== undefined) showEdited(path, reveal);
}

/* ---- the scroll position of the preview ---- */

const MARGIN = 16;
/** What is around the card opens with an animation, so the card can still move. */
const FOLLOW_MS = 800;
let target = null;
let until = 0;
let running = false;

function scrollerOf(el) {
  for (let node = up(el); node; node = up(node)) {
    if (!(node instanceof Element)) continue;
    // Preview and editor in one scrolling area: the editor must stay in its place.
    if ([...opened.keys()].some((field) => has(node, field))) return null;
    if (node.scrollHeight > node.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(node).overflowY)) return node;
  }
  return null;
}

function show(el, onlyWhenVisible = false) {
  const scroller = scrollerOf(el);
  if (!scroller) return null;
  const card = el.getBoundingClientRect();
  const view = scroller.getBoundingClientRect();
  if (!card.height || (onlyWhenVisible && (card.bottom < view.top || card.top > view.bottom))) return scroller;
  const above = card.top - MARGIN - view.top;
  const below = card.bottom + MARGIN - view.bottom;
  if (above < 0 || card.height + 2 * MARGIN > view.height) scroller.scrollTop += above;
  else if (below > 0) scroller.scrollTop += below;
  return scroller;
}

let sizes = null;

function follow() {
  running = !!target?.isConnected && performance.now() < until;
  if (!running) return;
  const scroller = show(target);
  // The user scrolls: stop.
  scroller?.addEventListener("wheel", () => (until = 0), { once: true, passive: true });
  scroller?.addEventListener("touchmove", () => (until = 0), { once: true, passive: true });
  requestAnimationFrame(follow);
}

/** Scrolls the preview to `el`. A card inside that card has priority. */
function reveal(el) {
  if (el === target || (target?.isConnected && target.editedPath && has(el, target))) return;
  target = el;
  sizes ??= new ResizeObserver(() => target && performance.now() > until && show(target, true));
  sizes.disconnect();
  sizes.observe(el);
  until = performance.now() + FOLLOW_MS;
  if (!running) follow();
}
