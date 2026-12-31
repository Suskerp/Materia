/**
 * The card that is open in the visual editor. The preview shows that card,
 * also when it is in one of these:
 * - another tab
 * - a panel
 * - a closed row
 *
 * The editor gives the place of the card as a path in the config, for example
 * ["items", 0, "cards", 2]. Each card that holds cards opens the part in the
 * path, and gives the rest of the path to the card inside it.
 */
const EDITED = "materia-edited-card";
let edited = null;
let reveal = null;

/** For the editor: the path of the open card (null: none), and a function that
 *  scrolls the preview to an element. */
export function showEdited(path, scroll) {
  reveal = scroll;
  if (JSON.stringify(path) === JSON.stringify(edited)) return;
  edited = path;
  window.dispatchEvent(new CustomEvent(EDITED));
}

/** False for a card on the dashboard. In edit mode it also has `preview`. */
function inDialog(el) {
  for (let node = el; node; node = node.assignedSlot ?? node.parentNode ?? node.host) if (node.localName === "hui-view") return false;
  return true;
}

/** For a card that holds cards. `children` gives [element, its path in the config] for each card inside. */
export class EditedCard {
  constructor(host, children) {
    this.host = host;
    this.children = children;
    this.update = () => host.requestUpdate();
    host.addController(this);
  }

  hostConnected() {
    window.addEventListener(EDITED, this.update);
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
