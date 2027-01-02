/**
 * Touch-visible pressed state. A tap releases faster than a painted :active
 * frame, so the pressed shape never shows on touch. This controller sets
 * `data-pressed` on the pressed element (the nearest match of `selector` in the
 * host's own shadow root) on pointerdown and keeps it at least HOLD_MS after
 * pointerup. Style it without a plain :active, and with the keyboard:
 *
 *   .chip:is([data-pressed], :where(:focus-visible):active) { border-radius: 8px; }
 *
 * One pointerdown and one click listener per host; the window up/cancel listeners only live
 * while a press is held.
 */
const HOLD_MS = 120;

/** On a part with controls of its own: a press there does not change the card around it. */
const OWN_PRESS = "data-own-press";

/** An element that shows a choice. Its color changes on the click, and the shape must go with it. */
const CHOICE = "[aria-pressed], [aria-selected], [aria-checked], [role='tab'], [role='radio'], [role='switch']";

export class PressController {
  constructor(host, selector) {
    this.host = host;
    this.selector = selector;
    this.el = null;
    this.timer = null;
    this.down = (e) => this._down(e);
    this.up = (e) => this._up(e);
    this.click = () => this.el?.matches(CHOICE) && this.release();
    host.addController(this);
  }

  hostConnected() {
    this.host.addEventListener("pointerdown", this.down);
    this.host.addEventListener("click", this.click);
  }

  hostDisconnected() {
    this.host.removeEventListener("pointerdown", this.down);
    this.host.removeEventListener("click", this.click);
    this._unlisten();
    this._clear();
  }

  _down(e) {
    if (e.button > 0) return;
    const root = this.host.renderRoot ?? this.host.shadowRoot;
    const path = e.composedPath().filter((n) => n instanceof Element);
    const at = path.findIndex((n) => n.getRootNode() === root && n.matches(this.selector));
    const el = path[at];
    // A control inside the card answers the press itself.
    if (!el || path.slice(0, at).some((n) => n.hasAttribute(OWN_PRESS)) || el.matches(":disabled, [aria-disabled='true']")) return;
    this._clear();
    this.el = el;
    el.setAttribute("data-pressed", "");
    window.addEventListener("pointerup", this.up);
    window.addEventListener("pointercancel", this.up);
  }

  _up(e) {
    this._unlisten();
    // The browser took the touch over for a scroll, so this is not a press.
    if (e?.type === "pointercancel") return this._clear();
    const el = this.el;
    this.timer = setTimeout(() => {
      if (this.el === el) this._clear();
    }, HOLD_MS);
  }

  /** Ends the pressed shape now, so that it changes together with the color of a new choice. */
  release() {
    this._unlisten();
    this._clear();
  }

  _unlisten() {
    window.removeEventListener("pointerup", this.up);
    window.removeEventListener("pointercancel", this.up);
  }

  _clear() {
    clearTimeout(this.timer);
    this.el?.removeAttribute("data-pressed");
    this.el = null;
  }
}
