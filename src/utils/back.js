/**
 * "Back" closes a full screen, and the layers on top of it, one at a time.
 *
 * Each layer has an entry in the browser history with its number in `materiaLayer`.
 * Home Assistant does the same for its dialogs, with `dialog` in the state. It goes back
 * from a `dialog` entry without a dialog of its own, so these layers have their own key.
 * - An entry of Home Assistant on top is not ours: it closes its dialog first.
 * - A layer that closes itself goes back over its entry, so nothing stays behind.
 * - An entry without an open layer, after a reload or a navigation, is skipped.
 */
const KEY = "materiaLayer";
/** As long as Home Assistant waits for its own entries. */
const WAIT = 500;

/** The close functions of the open layers, the lowest one first. */
const layers = [];
/** The number of layers with an entry, at or below the current entry. */
let entries = 0;
/** The timer while the browser goes back at our request. */
let going = null;
let waiting = [];

const level = () => history.state?.[KEY] ?? 0;
const ofDialog = () => !!(history.state?.dialog || history.state?.dialogData);

/** Makes the history agree with the open layers. */
function settle() {
  if (going || ofDialog()) return;
  const at = level();
  if (at > layers.length) {
    going = setTimeout(arrive, WAIT, true);
    history.go(layers.length - at);
    return;
  }
  // `opensDialog` belongs to the entry below a dialog of Home Assistant.
  const { opensDialog, ...state } = history.state ?? {};
  for (let i = at + 1; i <= layers.length; i++) history.pushState({ ...state, [KEY]: i }, "");
  entries = layers.length;
}

/** The browser went back at our request, or did not within the time (`late`). */
function arrive(late) {
  clearTimeout(going);
  going = null;
  if (late === true && level() > layers.length) {
    const { [KEY]: _, ...state } = history.state;
    history.replaceState({ ...state, ...(layers.length && { [KEY]: layers.length }) }, "");
  }
  settle();
  if (!going) for (const done of waiting.splice(0)) done();
}

/** The user went back, or a card or Home Assistant navigated. */
function moved() {
  if (ofDialog()) return;
  const at = level();
  if (at < entries) while (layers.length > at) layers.pop()();
  entries = Math.min(entries, at);
  settle();
}

/**
 * Registers a layer that "back" closes with `close`. Only a `full` screen starts a stack;
 * any other layer counts only on top of one. Returns a function for when the layer closes.
 */
export function openLayer(close, full = false) {
  if (!full && !layers.length) return () => {};
  layers.push(close);
  // In a microtask: a layer that replaces another one takes over its entry.
  queueMicrotask(settle);
  return () => {
    const at = layers.indexOf(close);
    if (at < 0) return;
    layers.length = at;
    queueMicrotask(settle);
  };
}

/**
 * Closes all layers before a navigation, so that the new page comes directly after the page
 * below them. A promise while the browser goes back, or null when there is nothing to do.
 */
export function leaveLayers() {
  while (layers.length) layers.pop()();
  if (globalThis.history?.state) settle();
  return going ? new Promise((done) => waiting.push(done)) : null;
}

globalThis.window?.addEventListener?.("popstate", () => (going ? arrive() : moved()));
globalThis.window?.addEventListener?.("location-changed", () => going || moved());
// After a reload, the page can be on the entry of a layer that is no longer open.
if (globalThis.history?.state) settle();
