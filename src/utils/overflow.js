import { css, html, nothing } from "lit";
import { t } from "./i18n.js";
import "../primitives/options-menu.js";

const GAP = 2;

/**
 * Which options of a connected group are in the row, and which are in the menu behind its
 * last button. `widths`: the own width of each option. `active`: the indexes of the selected
 * options. They are always in the row, in place of the last visible one. At least two
 * options stay in the row. `tight`: even those do not fit, so their texts end in an ellipsis.
 */
export function splitOptions(widths, available, menu, active = []) {
  const n = widths.length;
  const all = widths.map((_, i) => i);
  const width = (row) => row.reduce((sum, i) => sum + widths[i] + GAP, -GAP);
  if (width(all) <= available + 0.5) return { row: all, rest: [], tight: false };
  if (n <= 2) return { row: all, rest: [], tight: true };
  for (let k = n - 1; ; k--) {
    const chosen = active.slice(0, k);
    const others = all.filter((i) => !chosen.includes(i)).slice(0, k - chosen.length);
    const row = all.filter((i) => chosen.includes(i) || others.includes(i));
    const tight = width(row) + GAP + menu > available + 0.5;
    if (!tight || k === 2) return { row, rest: all.filter((i) => !row.includes(i)), tight };
  }
}

/** The corners of button `i` of `n`, clockwise from the top at the start: true for a corner of the group. */
export const outerCorners = (i, n) => [i === 0, i === n - 1, i === n - 1, i === 0];

/**
 * Keeps a connected group on one line. The host renders `sizer()` next to the group: an
 * invisible row with each option and the menu button at their own width. So the measured
 * widths do not depend on what the group shows, and there is no loop. An observer reports
 * before the first paint, so there is no jump.
 */
export class OverflowController {
  constructor(host) {
    this.host = host;
    host.addController(this);
  }

  /** Until the options are measured, all of them are in the row. */
  split(n, active) {
    const widths = this._options;
    return widths?.length === n ? splitOptions(widths, this._available, this._menu, active) : { row: Array.from({ length: n }, (_, i) => i), rest: [], tight: false };
  }

  get menu() {
    return this.host.renderRoot?.querySelector("materia-options-menu");
  }

  hostUpdated() {
    const row = this.host.renderRoot?.querySelector?.(".sizer");
    const parts = row ? [row, ...row.children] : [];
    if (parts.length === (this._parts?.length ?? 0) && parts.every((el, i) => el === this._parts[i])) return;
    this.observer ??= new ResizeObserver((entries) => this._measure(entries));
    this.observer.disconnect();
    this._parts = parts;
    this._widths = new Map();
    for (const el of parts) this.observer.observe(el);
  }

  hostDisconnected() {
    this.observer?.disconnect();
    this._parts = null;
  }

  hostConnected() {
    if (this.host.hasUpdated) this.host.requestUpdate();
  }

  _measure(entries) {
    for (const { target, borderBoxSize } of entries) this._widths.set(target, borderBoxSize[0].inlineSize);
    const [available, ...widths] = this._parts.map((el) => this._widths.get(el) ?? 0);
    if (!available) return; // not visible
    const menu = widths.pop();
    const before = JSON.stringify([this._available, this._menu, this._options]);
    Object.assign(this, { _available: available, _menu: menu, _options: widths });
    if (before !== JSON.stringify([available, menu, widths])) this.host.requestUpdate();
  }

  /** The last button of the group, and its menu. `items`: { label, icon, active, disabled, pick }. */
  button(items, { cls = "", style = "", disabled = false, content = (icon) => icon } = {}) {
    if (!items.length) return nothing;
    const { hass } = this.host;
    return html`<button
        type="button"
        class="more ${cls}"
        style=${style}
        aria-haspopup="menu"
        aria-expanded=${this.menu?.open ? "true" : "false"}
        aria-label=${t("more_options", hass)}
        ?disabled=${disabled}
        @click=${(e) => this.menu.toggle(e)}
        @keydown=${(e) => this._onKey(e)}
      >${content(html`<ha-icon icon="mdi:dots-vertical"></ha-icon>`)}</button
      ><materia-options-menu .hass=${hass} .items=${items} .owner=${this.host} @menu-changed=${() => this.host.requestUpdate()}></materia-options-menu>`;
  }

  _onKey(e) {
    if (!["ArrowDown", "ArrowUp"].includes(e.key) || this.menu.open) return;
    e.preventDefault();
    e.stopPropagation();
    this.menu.toggle(e);
  }

  /** After a choice from the menu, the focus is on that option in the row. */
  async focus(selector) {
    await this.host.updateComplete;
    this.host.renderRoot.querySelector(selector)?.focus();
  }
}

/** Moves the focus over `buttons` with the arrow keys. */
export function walk(e, buttons) {
  const at = buttons.indexOf(e.target.closest("button"));
  const last = buttons.length - 1;
  const next = { ArrowRight: at + 1, ArrowLeft: at - 1, Home: 0, End: last }[e.key];
  if (next === undefined || at < 0) return;
  e.preventDefault();
  buttons[Math.max(0, Math.min(last, next))].focus();
}

export const sizer = (buttons, more) => html`<div class="sizer" aria-hidden="true">${buttons}${more}</div>`;

export const overflowStyles = css`
  .sizer {
    display: flex;
    height: 0;
    overflow: hidden;
    visibility: hidden;
  }

  /* The double class wins over the styles of the buttons. */
  .sizer.sizer > * {
    flex: none;
  }
`;
