import { LitElement, html, css, nothing } from "lit";
import { computeHelper, computeLabel, sortableList, stable } from "./editor-helpers.js";
import { actionKind } from "./action-model.js";
import { localize, t, tr } from "./i18n.js";
import { reportOpen } from "./edited-path.js";
import "./i18n-editor.js";

/**
 * The list that all editors use.
 *
 *   <materia-item-list-editor .hass .items .schema addLabel>
 *       one row for each item, with a menu; value-changed { value: items }
 *   <materia-item-page .hass .list>
 *       the form of the open item, in the place of the editor
 *   PageHost
 *       the part of an editor that shows the page of a list inside it
 */

const fire = (el, value) =>
  el.dispatchEvent(new CustomEvent("value-changed", { detail: { value }, bubbles: true, composed: true }));

const isTemplate = (value) => typeof value === "string" && /\{\{|\{%/.test(value);
const plain = (value) => (value == null || typeof value === "object" || isTemplate(value) ? "" : String(value));
const friendlyName = (hass, entity) => hass?.states?.[entity]?.attributes?.friendly_name || entity || "";

/** The name of the tap action, for the second line of a row. */
function actionName(hass, action) {
  const kind = actionKind(action);
  if (kind === "default") return "";
  if (kind === "panel") return t("ed_action_panel", hass);
  return hass.localize?.(`ui.panel.lovelace.editor.action-editor.actions.${kind}`) || kind;
}

/** An item that is only a text in the config: the text is its label. */
export const labelItem = (item) => (typeof item === "string" ? { label: item } : item ?? {});

/** A copy with a new key, when the items of the list have one. */
export function copyItem(item, fresh) {
  const copy = structuredClone(item);
  if (fresh?.key != null && copy?.key != null) copy.key = fresh.key;
  return copy;
}

/** The list with one item in another place. */
export function moveItem(items, from, to) {
  const next = [...items];
  next.splice(to, 0, ...next.splice(from, 1));
  return next;
}

/** True when `el` is inside the page of an item. */
function insidePage(el) {
  for (let node = el.assignedSlot ?? el.parentNode ?? el.host; node; node = node.assignedSlot ?? node.parentNode ?? node.host) {
    if (node.localName === "materia-item-page") return true;
  }
  return false;
}

/** Shows the page of a list in the place of the content of `host`. */
export class PageHost {
  /** `accepts`: false when the host cannot show a page now. */
  constructor(host, accepts = () => true) {
    this.host = host;
    this.list = null;
    host.addController(this);
    host.addEventListener("materia-item-page", (e) => {
      if (!accepts()) return;
      e.stopPropagation();
      e.detail.host = this;
      this.show(e.detail.list);
    });
  }

  show(list) {
    this.list = list;
    this.host.requestUpdate();
  }

  render(content) {
    return html`<div ?hidden=${!!this.list}>${content}</div>
      ${this.list ? html`<materia-item-page .hass=${this.host.hass} .list=${this.list}></materia-item-page>` : nothing}`;
  }
}

/** The host for an editor. When an editor is inside a page, that page shows the
 *  pages of the editor's lists. */
export const editorPages = (editor, accepts = () => true) => new PageHost(editor, () => !insidePage(editor) && accepts());

class MateriaItemPage extends LitElement {
  static properties = {
    hass: { attribute: false },
    list: { attribute: false },
  };

  static styles = css`
    :host {
      display: block;
    }
    [hidden] {
      display: none !important;
    }
    .head {
      display: flex;
      align-items: center;
      gap: 4px;
      margin: 0 0 12px -12px;
    }
    .head span {
      min-width: 0;
      font-size: 16px;
      line-height: 24px;
      font-weight: 500;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .body {
      display: flex;
      flex-direction: column;
      gap: 16px;
    }
    materia-form {
      display: block;
      width: 100%;
    }
  `;

  constructor() {
    super();
    this._pages = new PageHost(this);
  }

  willUpdate() {
    if (this.list) this.list.page = this;
  }

  firstUpdated() {
    this.scrollIntoView({ block: "start" });
    this.renderRoot.querySelector("ha-icon-button")?.focus();
  }

  render() {
    if (!this.hass || !this.list) return nothing;
    return this._pages.render(html`
      <div class="head">
        <ha-icon-button .label=${t("ed_back", this.hass)} @click=${() => this.list.close(true)}><ha-icon icon="mdi:arrow-left"></ha-icon></ha-icon-button>
        <span>${this.list.openName}</span>
      </div>
      <div class="body">${this.list.renderOpen()}</div>
    `);
  }
}

class MateriaItemListEditor extends LitElement {
  static properties = {
    hass: { attribute: false },
    items: { attribute: false },
    /** an ha-form schema, or item -> schema when items differ in kind */
    schema: { attribute: false },
    /** (item, index) -> the name of the row */
    itemLabel: { attribute: false },
    /** item -> the second line of the row (without it: the action or the entity) */
    itemText: { attribute: false },
    /** item -> the color that the row shows */
    itemColor: { attribute: false },
    /** item -> form data / (item, formValue) -> item: for legacy shapes */
    toForm: { attribute: false },
    fromForm: { attribute: false },
    newItem: { attribute: false },
    /** (item, update(nextItem)) -> extra controls under the form (a card slot …) */
    itemExtra: { attribute: false },
    /** (item, update(nextItem), index) -> the page of the item, instead of a form */
    itemBody: { attribute: false },
    /** the heading of the list */
    addLabel: { type: String },
    /** the text of the add button */
    addText: { type: String },
    /** more add buttons: [{ text, icon, item() }] */
    moreAdds: { attribute: false },
    /** the items are chosen elsewhere: no add, copy or remove here */
    fixed: { type: Boolean },
    /** the list around it adds the items */
    noAdd: { type: Boolean },
    /** no copy: each item can be in the list one time */
    noCopy: { type: Boolean },
    /** rows without a page */
    flat: { type: Boolean },
    /** the card needs at least this many items */
    min: { type: Number },
    /** the card shows at most this many items */
    max: { type: Number },
    _open: { state: true },
    _menu: { state: true },
    _removed: { state: true },
    _inline: { state: true },
  };

  static styles = css`
    :host {
      display: block;
    }
    [hidden] {
      display: none !important;
    }
    .title {
      padding-top: 8px;
      margin-bottom: 8px;
      font-weight: 500;
      font-size: 14px;
      line-height: 20px;
    }
    .row {
      display: flex;
      align-items: center;
      min-height: 56px;
      margin-bottom: 4px;
      border-radius: 12px;
      background: var(--secondary-background-color, rgba(0, 0, 0, 0.04));
    }
    .drag-handle {
      flex: none;
      padding: 12px 8px 12px 12px;
      cursor: grab;
      opacity: 0.6;
      --mdc-icon-size: 20px;
    }
    .drag-handle:active {
      cursor: grabbing;
    }
    button {
      font: inherit;
      color: inherit;
      background: none;
      border: 0;
      cursor: pointer;
    }
    button:focus-visible {
      outline: 2px solid var(--primary-color);
      outline-offset: -2px;
    }
    .open {
      flex: 1;
      min-width: 0;
      min-height: 56px;
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 8px 4px;
      border-radius: 12px;
      text-align: start;
    }
    .open[disabled] {
      cursor: default;
    }
    .lead {
      flex: none;
      width: 24px;
      height: 24px;
      --mdc-icon-size: 24px;
      color: var(--secondary-text-color);
    }
    .dot {
      flex: none;
      box-sizing: border-box;
      width: 24px;
      height: 24px;
      border-radius: 50%;
      border: 1px solid var(--divider-color, rgba(0, 0, 0, 0.12));
    }
    .text {
      min-width: 0;
    }
    .name,
    .sub {
      display: block;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .name {
      font-size: 14px;
      line-height: 20px;
      font-weight: 500;
    }
    .sub {
      font-size: 12px;
      line-height: 16px;
      color: var(--secondary-text-color);
    }
    .row ha-icon-button {
      flex: none;
      color: var(--secondary-text-color);
    }
    .adds {
      display: flex;
      flex-wrap: wrap;
    }
    .add,
    .undo button {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      min-height: 48px;
      padding: 0 12px;
      border-radius: 24px;
      font-size: 14px;
      font-weight: 500;
      color: var(--primary-color);
      --mdc-icon-size: 20px;
    }
    .undo {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      min-height: 48px;
      padding: 0 4px 0 16px;
      margin-bottom: 4px;
      border-radius: 12px;
      font-size: 14px;
      border: 1px solid var(--divider-color, rgba(0, 0, 0, 0.12));
    }
    .undo span {
      min-width: 0;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .undo button {
      flex: none;
    }
    .menu {
      position: fixed;
      inset: auto;
      margin: 0;
      padding: 8px 0;
      min-width: 180px;
      border: 0;
      border-radius: 12px;
      background: var(--md-sys-color-surface-container, var(--card-background-color, #fff));
      color: var(--primary-text-color);
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
    }
    .menu button {
      display: flex;
      align-items: center;
      gap: 12px;
      width: 100%;
      min-height: 48px;
      padding: 0 16px 0 12px;
      font-size: 14px;
      text-align: start;
      --mdc-icon-size: 24px;
    }
    .menu button:hover {
      background: var(--secondary-background-color, rgba(0, 0, 0, 0.06));
    }
    .menu button[disabled] {
      opacity: 0.38;
      cursor: default;
    }
  `;

  constructor() {
    super();
    this._open = null;
    this._menu = null;
  }

  get _items() {
    return Array.isArray(this.items) ? this.items : [];
  }

  get _full() {
    return this._items.length > (this.min ?? 0);
  }

  get _atMax() {
    return this._items.length >= (this.max ?? Infinity);
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    if (this._open != null) this.close();
    reportOpen(this);
  }

  updated(changed) {
    if (this._open != null && this._open >= this._items.length) this.close();
    reportOpen(this, this._open == null ? null : this._items, this._open);
    // Tell the editor which item is open (null: none), for example to preview it.
    if (changed.has("_open") && (this._open ?? null) !== (changed.get("_open") ?? null)) {
      this.dispatchEvent(new CustomEvent("item-expanded", { detail: { index: this._open }, bubbles: true, composed: true }));
    }
    this.page?.requestUpdate();
  }

  /* ---- the page of an item ---- */

  open(i) {
    this._open = i;
    this._removed = null;
    const detail = { list: this, host: null };
    this.dispatchEvent(new CustomEvent("materia-item-page", { detail, bubbles: true, composed: true }));
    this._host = detail.host;
    // Without an editor around it that shows pages, the list shows the page itself.
    this._inline = !detail.host;
  }

  /** `focus`: go back to the row of the item. */
  close(focus = false) {
    const i = this._open;
    this._open = null;
    this._inline = false;
    this.page = null;
    this._host?.show(null);
    this._host = null;
    if (!focus) return;
    // The row is visible again after the update of the host.
    requestAnimationFrame(() => {
      const row = this.renderRoot.querySelectorAll(".open")[i];
      row?.scrollIntoView({ block: "nearest" });
      row?.focus({ preventScroll: true });
    });
  }

  get openName() {
    return this._items[this._open] === undefined ? "" : this._name(this._items[this._open], this._open);
  }

  renderOpen() {
    const i = this._open;
    const item = this._items[i];
    if (item === undefined) return nothing;
    const update = (next) => this._replace(i, next);
    if (this.itemBody) return this.itemBody(item, update, i);
    return html`<materia-form
        .hass=${this.hass}
        .data=${this.toForm ? this.toForm(item) : item}
        .schema=${localize(stable(typeof this.schema === "function" ? this.schema(item) : this.schema), this.hass)}
        .computeLabel=${computeLabel}
        .computeHelper=${computeHelper}
        @value-changed=${(e) => {
          e.stopPropagation();
          const old = this._items[i];
          update(this.fromForm ? this.fromForm(old, e.detail.value) : { ...old, ...e.detail.value });
        }}
      ></materia-form>
      ${this.itemExtra ? this.itemExtra(item, update) : nothing}`;
  }

  /* ---- changes ---- */

  _write(items) {
    this._removed = null;
    this.items = items;
    fire(this, items);
  }

  _add(item = this.newItem ? this.newItem() : {}) {
    this._write([...this._items, item]);
    if (!this.flat) this.open(this._items.length - 1);
  }

  _replace(i, item) {
    this._write(this._items.map((old, n) => (n === i ? item : old)));
  }

  _move(from, to) {
    this._write(moveItem(this._items, from, to));
  }

  _copy(i) {
    const items = [...this._items];
    items.splice(i + 1, 0, copyItem(items[i], this.newItem?.()));
    this._write(items);
  }

  _remove(i) {
    if (!this._full) return;
    const item = this._items[i];
    const name = this._name(item, i);
    this._write(this._items.filter((_, n) => n !== i));
    this._removed = { item, i, name };
  }

  _undo() {
    const { item, i } = this._removed;
    const items = [...this._items];
    items.splice(i, 0, item);
    this._write(items);
  }

  /* ---- the menu of a row ---- */

  async _showMenu(i, button) {
    if (this._wasOpen) return;
    this._menu = i;
    await this.updateComplete;
    const menu = this.renderRoot.querySelector(".menu");
    menu.showPopover();
    const at = button.getBoundingClientRect();
    const { width, height } = menu.getBoundingClientRect();
    const below = at.bottom + height + 8 < window.innerHeight;
    menu.style.left = `${Math.max(8, at.right - width)}px`;
    menu.style.top = `${Math.max(8, below ? at.bottom : at.top - height)}px`;
    this._menuButton = button;
    window.addEventListener("scroll", this._hideMenu, { capture: true, once: true });
    menu.querySelector("button:not([disabled])")?.focus({ preventScroll: true });
  }

  _hideMenu = () => {
    const menu = this.renderRoot.querySelector(".menu");
    if (menu?.matches(":popover-open")) menu.hidePopover();
  };

  _menuKeys(e) {
    const buttons = [...e.currentTarget.querySelectorAll("button:not([disabled])")];
    const at = buttons.indexOf(this.renderRoot.activeElement);
    const next = { ArrowDown: at + 1, ArrowUp: at - 1, Home: 0, End: -1 }[e.key];
    if (e.key === "Escape") {
      // Escape closes the menu only, not the dialog around it.
      e.stopPropagation();
      e.preventDefault();
      this._hideMenu();
      this._menuButton?.focus();
    } else if (next !== undefined) {
      e.preventDefault();
      buttons.at(next % buttons.length)?.focus();
    }
  }

  _renderMenu() {
    const i = this._menu;
    const last = this._items.length - 1;
    const entry = (icon, text, run, off = false) => html`<button
      role="menuitem"
      ?disabled=${off}
      @click=${() => {
        this._hideMenu();
        run();
      }}
    ><ha-icon icon=${icon}></ha-icon>${t(text, this.hass)}</button>`;
    return html`<div
      class="menu"
      popover
      role="menu"
      @keydown=${this._menuKeys}
      @toggle=${(e) => {
        if (e.newState !== "closed") return;
        this._menu = null;
        window.removeEventListener("scroll", this._hideMenu, { capture: true });
      }}
    >
      ${i == null
        ? nothing
        : html`
            ${this.fixed || this.flat || this.noCopy ? nothing : entry("mdi:content-copy", "ed_duplicate", () => this._copy(i), this._atMax)}
            ${entry("mdi:arrow-up", "ed_move_up", () => this._move(i, i - 1), i === 0)}
            ${entry("mdi:arrow-down", "ed_move_down", () => this._move(i, i + 1), i === last)}
            ${this.fixed ? nothing : entry("mdi:delete", "ed_remove", () => this._remove(i), !this._full)}
          `}
    </div>`;
  }

  /* ---- the rows ---- */

  _name(item, i) {
    return plain(this.itemLabel?.(item, i)) || `${i + 1}`;
  }

  _text(item, name) {
    const text = this.itemText ? this.itemText(item) : actionName(this.hass, item?.tap_action) || friendlyName(this.hass, plain(item?.entity));
    return plain(text) === name ? "" : plain(text);
  }

  _icon(item) {
    if (plain(item?.icon)) return html`<ha-icon class="lead" .icon=${item.icon}></ha-icon>`;
    const state = this.hass.states?.[plain(item?.entity)];
    return state ? html`<ha-state-icon class="lead" .hass=${this.hass} .stateObj=${state}></ha-state-icon>` : null;
  }

  _renderRow(item, i, icon, space) {
    const name = this._name(item, i);
    const text = this._text(item, name);
    return html`<div class="row">
      <ha-icon class="drag-handle" icon="mdi:drag"></ha-icon>
      <button class="open" ?disabled=${this.flat} @click=${() => this.open(i)}>
        ${this.itemColor ? html`<span class="dot" style="background:${this.itemColor(item) || "none"}"></span>` : nothing}
        ${icon ?? (space ? html`<span class="lead"></span>` : nothing)}
        <span class="text"><span class="name">${name}</span>${text ? html`<span class="sub">${text}</span>` : nothing}</span>
      </button>
      <ha-icon-button
        .label=${t("ed_row_menu", this.hass, { name })}
        aria-haspopup="menu"
        @pointerdown=${() => (this._wasOpen = this._menu === i)}
        @click=${(e) => {
          this._showMenu(i, e.currentTarget);
          this._wasOpen = false;
        }}
      ><ha-icon icon="mdi:dots-vertical"></ha-icon></ha-icon-button>
    </div>`;
  }

  render() {
    if (!this.hass) return nothing;
    const items = this._items;
    const icons = items.map((item) => this._icon(item));
    const add = (text, icon, item) => html`<button class="add" @click=${() => this._add(item?.())}><ha-icon icon=${icon}></ha-icon>${tr(text, this.hass)}</button>`;
    return html`
      <div ?hidden=${!!this._inline}>
        ${this.addLabel ? html`<div class="title">${tr(this.addLabel, this.hass)}</div>` : nothing}
        ${sortableList(
          (from, to) => this._move(from, to),
          items.map((item, i) => this._renderRow(item, i, icons[i], icons.some(Boolean)))
        )}
        ${this._removed
          ? html`<div class="undo" role="status">
              <span>${t("ed_removed", this.hass, { name: this._removed.name })}</span>
              <button @click=${this._undo}>${t("ed_undo", this.hass)}</button>
            </div>`
          : nothing}
        ${this.fixed || this.noAdd || this._atMax
          ? nothing
          : html`<div class="adds">
              ${add(this.addText || "e_add", "mdi:plus")}
              ${(this.moreAdds ?? []).map((more) => add(more.text, more.icon, more.item))}
            </div>`}
        ${this._renderMenu()}
      </div>
      ${this._inline && this._open != null ? html`<materia-item-page .hass=${this.hass} .list=${this}></materia-item-page>` : nothing}
    `;
  }
}

customElements.define("materia-item-page", MateriaItemPage);
customElements.define("materia-item-list-editor", MateriaItemListEditor);

/** For a list in which an item can be a text only: its label and its value. */
export const textItem = {
  toForm: (item) => (typeof item === "string" ? { label: item, value: item } : item),
  fromForm: (old, form) => ({ ...(typeof old === "string" ? {} : old), ...form }),
};

/**
 * A list for the option `name` of a card, for the `render` of a field or for
 * `_renderExtra`. `keepEmpty`: an empty list stays in the config.
 */
export const itemListField = (editor, name, items, { keepEmpty, addLabel, addText, onOpen, ...options }) => html`
  <materia-item-list-editor
    .hass=${editor.hass}
    .items=${Array.isArray(items) ? items : []}
    .schema=${options.schema}
    .itemLabel=${options.itemLabel}
    .itemText=${options.itemText}
    .itemColor=${options.itemColor}
    .toForm=${options.toForm}
    .fromForm=${options.fromForm}
    .newItem=${options.newItem}
    .itemExtra=${options.itemExtra}
    .itemBody=${options.itemBody}
    .moreAdds=${options.moreAdds}
    .flat=${!!options.flat}
    .noAdd=${!!options.noAdd}
    .noCopy=${!!options.noCopy}
    .min=${options.min}
    .max=${options.max}
    .addLabel=${addLabel}
    .addText=${addText}
    @item-expanded=${(e) => onOpen?.(e.detail.index)}
    @value-changed=${(e) => {
      e.stopPropagation();
      const list = e.detail.value;
      if (keepEmpty) editor._commit({ ...editor._config, [name]: list });
      else editor._setField(name, list.length ? list : undefined);
    }}
  ></materia-item-list-editor>
`;
