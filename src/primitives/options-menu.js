import { html, css, nothing } from "lit";
import { MenuButton } from "../elements/menu-list/index.js";
import { menuPlacement } from "../elements/menu-list/model.js";

const ROW = 48;

/**
 * <materia-options-menu>: the menu with the options that do not fit in a connected button
 * group (see utils/overflow.js). Not a dashboard card. The group draws the button.
 *
 *   items: { label, icon, active, disabled, pick }
 *   width: the width of the menu, by default 248 px. At least 112 px
 *   owner: the card with the button, so that a tap on it does not close the menu first
 */
class MateriaOptionsMenu extends MenuButton {
  static properties = { items: { attribute: false }, width: { attribute: false } };

  static styles = [
    MenuButton.styles,
    css`
      .box {
        display: contents;
      }
      .prow[disabled] {
        opacity: 0.38;
        cursor: default;
      }
      .prow:focus-visible {
        outline: 3px solid var(--md-sys-color-secondary, currentColor);
        outline-offset: -3px;
        border-radius: 12px;
      }
      .above {
        transform-origin: bottom right;
      }
    `,
  ];

  get open() {
    return !!this._menu;
  }

  /** Opens below the button, or above it when there is more room. */
  toggle(e) {
    const { top, bottom } = e.currentTarget.getBoundingClientRect();
    this._from = e.currentTarget;
    const height = Math.min(this.items.length * ROW + 12, innerHeight * 0.6, 432);
    this._toggleMenu(e);
    if (this._menu && this.width) this._menu = menuPlacement(e.currentTarget.getBoundingClientRect(), innerWidth, Math.max(112, this.width));
    if (this._menu && bottom + 8 + height > innerHeight && top > innerHeight - bottom) this._menu = { ...this._menu, top: Math.max(8, top - 8 - height), above: true };
    // A long menu scrolls itself. Only a scroll of the page closes it.
    if (this._menu) {
      window.removeEventListener("scroll", this._onMove, true);
      this._onScroll ??= (ev) => ev.composedPath()[0] !== this.renderRoot.querySelector(".pmenu") && this._closeMenu();
      window.addEventListener("scroll", this._onScroll, true);
    }
  }

  _closeMenu() {
    const was = this.open;
    super._closeMenu();
    window.removeEventListener("scroll", this._onScroll, true);
    if (was) this.dispatchEvent(new Event("menu-changed"));
  }

  updated(changed) {
    super.updated(changed);
    if (!changed.has("_menu") || !this._menu) return;
    if (!changed.get("_menu")) this._rows[0]?.focus({ preventScroll: true });
    this.dispatchEvent(new Event("menu-changed"));
  }

  get _rows() {
    return [...this.renderRoot.querySelectorAll(".prow:not([disabled])")];
  }

  _onKeydown(e) {
    const rows = this._rows;
    const at = rows.indexOf(e.target);
    const next = { ArrowDown: at + 1, ArrowUp: at - 1, Home: 0, End: rows.length - 1 }[e.key];
    const close = e.key === "Escape" || e.key === "Tab";
    if (next === undefined && !close) return;
    // A sheet or a group around the menu does not get these keys.
    e.stopPropagation();
    if (e.key !== "Tab") e.preventDefault();
    if (close) {
      this._from?.focus();
      this._closeMenu();
    } else rows[(next + rows.length) % rows.length]?.focus();
  }

  _pick(item) {
    this._closeMenu();
    item.pick();
  }

  render() {
    const { above } = this._menu ?? {};
    return html`<div class="box" @keydown=${this._onKeydown}>${this._popover(
      (this.items ?? []).map(
        (item) => html`<button
          type="button"
          class="prow"
          role="menuitemradio"
          aria-checked=${item.active ? "true" : "false"}
          ?disabled=${item.disabled}
          @click=${() => this._pick(item)}
        >
          ${item.icon ? html`<ha-icon .icon=${item.icon}></ha-icon>` : nothing}
          <span class="pname">${item.label}</span>
          ${item.active ? html`<ha-icon icon="m3of:check"></ha-icon>` : nothing}
        </button>`
      ),
      `scroll ${above ? "above" : ""}`
    )}</div>`;
  }
}

customElements.define("materia-options-menu", MateriaOptionsMenu);
