/**
 * The card that is open in the visual editor. The preview shows that card,
 * also when it is in one of these:
 * - another tab
 * - a panel
 * - a closed row
 *
 * The editor gives the place of the card as a path in the config, for example
 * ["items", 0, "cards", 2]. Each card that holds cards opens the part in the
 * path. It gives the rest of the path to the card inside that part.
 */
const EDITED = "materia-edited-card";
let edited = null;
let reveal = null;

/** For the editor. It gives the path of the open card (null: none). It also gives
 *  a function that scrolls the preview to an element. */
export function showEdited(path, scroll) {
  reveal = scroll;
  if (JSON.stringify(path) === JSON.stringify(edited)) return;
  edited = path;
  window.dispatchEvent(new CustomEvent(EDITED));
}

const up = (node) => node.assignedSlot ?? node.parentNode ?? node.host;

/** False for a card on the dashboard. In edit mode it also has `preview`. */
function inDialog(el) {
  for (let node = el; node; node = up(node)) if (node.localName === "hui-view") return false;
  return true;
}

/**
 * What the user opened in the preview. Home Assistant builds the preview again
 * after each change, and only the element around the preview stays. So the
 * values belong to that element, and they are gone when the dialog closes.
 */
const views = new WeakMap(); // the element around the preview -> { place of a card: its values }

/** The values of a card in the preview of the edit dialog, or null for a card outside a preview. */
function viewOf(card) {
  const below = new Set();
  const steps = [];
  let found = null;
  for (let node = card; node; node = up(node)) {
    if (node.localName === "hui-view") return null;
    if (node.preview === true) found = { around: up(node), place: steps.join() };
    const inside = node._edited?.children().find(([el]) => below.has(el));
    below.add(node);
    steps.push(node.localName, [...(node.parentNode?.children ?? [])].indexOf(node), ...(inside?.[1] ?? []));
  }
  if (!found?.around) return null;
  if (!views.has(found.around)) views.set(found.around, {});
  return (views.get(found.around)[found.place] ??= {});
}

/**
 * For a card that holds cards, or that opens and closes. `children` gives
 * [element, its path in the config] for each card inside. `kept` are the names
 * of the properties that hold what the user opened.
 */
export class EditedCard {
  constructor(host, children, ...kept) {
    this.host = host;
    this.children = children;
    this.kept = kept;
    this.update = () => host.requestUpdate();
    host.addController(this);
  }

  hostConnected() {
    window.addEventListener(EDITED, this.update);
    const { host, kept } = this;
    if (kept.length && !host.hasUpdated) {
      const view = viewOf(host);
      if (view) this._restore(view);
    }
    this._last = kept.map((name) => host[name]);
  }

  /** Gives the new card the values of the card that it replaces. */
  _restore(view) {
    const { host, kept } = this;
    for (const name of kept) if (name in view) host[name] = view[name];
    // The user must see a card that the editor adds, duplicates or removes.
    const count = host.config?.cards?.length ?? 0;
    if (view.count != null && view.count !== count) host._showCards?.();
    view.count = count;
    for (const name of kept) view[name] = host[name];
  }

  _keep() {
    this.kept.forEach((name, i) => {
      const value = this.host[name];
      if (value === this._last[i]) return;
      this._last[i] = value;
      const view = viewOf(this.host);
      if (view) view[name] = value;
    });
  }

  hostDisconnected() {
    window.removeEventListener(EDITED, this.update);
  }

  /** The path from this card to the open card. Empty: none. */
  get path() {
    const { editedPath, preview } = this.host;
    return editedPath ?? (edited && preview && inDialog(this.host) ? edited : []);
  }

  hostUpdated() {
    this._keep();
    const path = this.path;
    if (!path.length && !this._given) return;
    this._given = path.length > 0;
    for (const [el, at] of this.children()) {
      if (!el) continue;
      const open = path.length >= at.length && at.every((key, i) => String(key) === String(path[i]));
      const rest = open ? path.slice(at.length) : null;
      if (JSON.stringify(rest) !== JSON.stringify(el.editedPath ?? null)) {
        el.editedPath = rest;
        el.requestUpdate?.();
      }
      if (open) reveal?.(el);
    }
  }
}
