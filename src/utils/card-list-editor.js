import { LitElement, html, css, nothing } from "lit";
import { guard } from "lit/directives/guard.js";
import "./item-list.js";
import { reportOpen } from "./edited-path.js";
import { loadCardHelpers } from "../styles/shared.js";
import { t, tr } from "./i18n.js";
import "./i18n-editor.js";

/**
 * Editor controls for nested cards, in HA's own UI: hui-card-picker to add,
 * hui-card-element-editor to edit. Both live in a lazy frontend chunk;
 * asking a vertical stack for its config element imports it.
 *
 *   <materia-card-list-editor .hass .cards label hint>
 *       a sortable list (add, edit, reorder, delete); value-changed { value: cards[] }
 *   <materia-card-slot-editor .hass .card label>
 *       one card (pick, edit, clear); value-changed { value: card | undefined }
 */

let huiLoad = null;

/** Resolves once hui-card-picker and hui-card-element-editor are defined. */
export function ensureHuiEditors() {
  if (customElements.get("hui-card-element-editor") && customElements.get("hui-card-picker")) return Promise.resolve();
  huiLoad ??= (async () => {
    const helpers = await loadCardHelpers();
    // createCardElement can hand back the element before its lazy chunk has
    // upgraded it (a bare HTMLElement without getConfigElement); wait for the
    // class itself and ask IT, so the editors always end up loaded.
    helpers.createCardElement({ type: "vertical-stack", cards: [] });
    const Stack = await Promise.race([
      customElements.whenDefined("hui-vertical-stack-card"),
      new Promise((_, reject) => setTimeout(() => reject(new Error("timeout")), 15000)),
    ]);
    await Stack.getConfigElement();
    await Promise.all([
      customElements.whenDefined("hui-card-picker"),
      customElements.whenDefined("hui-card-element-editor"),
    ]);
  })().catch(() => {
    // Let the next editor that opens try again instead of hanging on "Loading".
    huiLoad = null;
  });
  return huiLoad;
}

const fire = (el, value) =>
  el.dispatchEvent(new CustomEvent("value-changed", { detail: { value }, bubbles: true, composed: true }));

/** The nested HA editors' own value-changed events must not leave this
 *  element: only the list / slot value does (fired from the host). */
const stop = (e) => e.stopPropagation();

/** Readable card name: the picker name a custom card registers, else the built-in type. */
const cardType = (c) => {
  const type = c?.type || "card";
  if (type.startsWith("custom:")) {
    const id = type.slice(7);
    return (globalThis.customCards || []).find((x) => x.type === id)?.name || id;
  }
  return type.charAt(0).toUpperCase() + type.slice(1).replace(/-/g, " ");
};

/** What the card is about: its own name, its title or its entity. */
const cardSubject = (card, hass) => [card?.name, card?.title, hass?.states?.[card?.entity]?.attributes?.friendly_name, card?.entity].find((text) => text && !(typeof text === "string" && /\{[{%]/.test(text)));

/** A name for each card, to refer to it in a field. Cards with the same name also get their type, and then a number. */
export function cardNames(cards, hass) {
  const same = (names, i) => names.filter((name) => name === names[i]).length > 1;
  const short = cards.map((card) => String(cardSubject(card, hass) ?? cardType(card)));
  const long = short.map((name, i) => (same(short, i) && name !== cardType(cards[i]) ? `${name}, ${cardType(cards[i])}` : name));
  return long.map((name, i) => (same(long, i) ? `${name} ${long.slice(0, i + 1).filter((other) => other === name).length}` : name));
}

const styles = css`
  :host {
    display: block;
  }
  .head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    min-height: 40px;
    margin-top: 8px;
    font-weight: 600;
    font-size: 14px;
  }
  .hint,
  .loading {
    font-size: 12px;
    opacity: 0.8;
    margin-bottom: 4px;
  }
  .card-row {
    display: flex;
    align-items: center;
    gap: 4px;
    padding: 2px 4px 2px 12px;
    margin-top: 6px;
    border: 1px solid var(--divider-color, rgba(0, 0, 0, 0.12));
    border-radius: 10px;
  }
  .card-row span {
    flex: 1;
    font-size: 13px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  hui-card-picker {
    display: block;
    margin-top: 8px;
  }
  .add {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    min-height: 48px;
    padding: 0 12px;
    border: 0;
    border-radius: 24px;
    background: none;
    color: var(--primary-color);
    font: inherit;
    font-size: 14px;
    font-weight: 500;
    cursor: pointer;
    --mdc-icon-size: 20px;
  }
  ha-expansion-panel {
    margin-top: 12px;
    --expansion-panel-summary-padding: 0 12px;
    --expansion-panel-content-padding: 0 12px 12px;
    --ha-card-border-radius: 12px;
  }
  .slot-body {
    margin-top: 8px;
  }
  .types-title {
    margin: 12px 0 8px;
    font-size: 12px;
    font-weight: 500;
    color: var(--secondary-text-color);
  }
  .types {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(140px, 1fr));
    gap: 8px;
  }
  .types button {
    display: flex;
    align-items: center;
    gap: 12px;
    min-height: 48px;
    padding: 8px 12px;
    border: 0;
    border-radius: 12px;
    background: var(--secondary-background-color);
    color: var(--primary-text-color);
    font: inherit;
    font-size: 14px;
    text-align: start;
    cursor: pointer;
    --mdc-icon-size: 24px;
  }
  .types button:focus-visible {
    outline: 3px solid var(--primary-color);
    outline-offset: 2px;
  }
`;

class HuiHost extends LitElement {
  static properties = {
    hass: { attribute: false },
    lovelace: { attribute: false },
    label: { type: String },
    _ready: { state: true },
  };

  static styles = styles;

  connectedCallback() {
    super.connectedCallback();
    if (!this._ready) this._load();
  }

  /** Load HA's editors; if that fails, try again a moment later (never stay on "Loading"). */
  _load(attempt = 0) {
    ensureHuiEditors().then(() => {
      this._ready = !!customElements.get("hui-card-picker") && !!customElements.get("hui-card-element-editor");
      if (!this._ready && attempt < 5 && this.isConnected) setTimeout(() => this._load(attempt + 1), 1000);
    });
  }

  _picker(onPick) {
    if (!this._ready) return html`<div class="loading">${t("ed_loading_picker", this.hass)}</div>`;
    return html`<div @value-changed=${stop}><hui-card-picker
      .hass=${this.hass}
      .lovelace=${this.lovelace}
      @config-changed=${(e) => {
        e.stopPropagation();
        onPick(e.detail.config);
      }}
    ></hui-card-picker></div>`;
  }

  /** Home Assistant reports a change a moment later. An update in that moment must
   *  not write the old config again, so `guard` writes only a new config. */
  _editor(cfg, onChange) {
    if (!this._ready) return html`<div class="loading">${t("ed_loading_editor", this.hass)}</div>`;
    return html`<div @value-changed=${stop}><hui-card-element-editor
      .hass=${this.hass}
      .lovelace=${this.lovelace}
      .value=${guard([cfg], () => cfg)}
      @config-changed=${(e) => {
        e.stopPropagation();
        onChange(e.detail.config);
      }}
    ></hui-card-element-editor></div>`;
  }

  _iconButton(icon, label, onClick) {
    return html`<ha-icon-button .label=${label} @click=${onClick}><ha-icon icon=${icon}></ha-icon></ha-icon-button>`;
  }
}

class MateriaCardListEditor extends HuiHost {
  static properties = {
    cards: { attribute: false },
    hint: { type: String },
    /** The cards that the user can add: [{ title, types: { type: icon } }]. Without it, all cards. */
    types: { attribute: false },
    /** Each card can have conditions in `visibility`. Only for a parent that reads them. */
    conditions: { type: Boolean },
    _adding: { state: true },
  };

  get _cards() {
    return Array.isArray(this.cards) ? this.cards : [];
  }

  _write(cards) {
    this.cards = cards;
    fire(this, cards);
  }

  /** The conditions under which a card shows, as on the "Visibility" tab of Home Assistant. */
  _visibility(card, update) {
    const { visibility, ...rest } = card;
    return html`<ha-expansion-panel outlined .header=${t("ed_visibility", this.hass)} .expanded=${!!visibility?.length}>
      <materia-conditions-field
        .hass=${this.hass}
        .value=${visibility}
        @value-changed=${(e) => {
          e.stopPropagation();
          update(e.detail.value ? { ...rest, visibility: e.detail.value } : rest);
        }}
      ></materia-conditions-field>
    </ha-expansion-panel>`;
  }

  /** The card picker of Home Assistant always offers all cards, so a limited list has its own picker. */
  _typePicker(onPick) {
    const pick = async (type) => onPick({ type, ...(await customElements.get(type.replace("custom:", ""))?.getStubConfig?.(this.hass)) });
    return this.types.map(({ title, types }) => html`
      <h3 class="types-title">${t(title, this.hass)}</h3>
      <div class="types">
        ${Object.entries(types).map(([type, icon]) => html`<button type="button" @click=${() => pick(type)}><ha-icon icon=${icon}></ha-icon>${cardType({ type })}</button>`)}
      </div>`);
  }

  render() {
    const h = this.hass;
    return html`
      <materia-item-list-editor
        .hass=${h}
        .items=${this._cards}
        .itemLabel=${cardType}
        .itemText=${(card) => cardSubject(card, h)}
        .itemBody=${(card, update) => html`${this._editor(card, update)}${this.conditions ? this._visibility(card, update) : nothing}`}
        .addLabel=${this.label}
        noAdd
        @value-changed=${(e) => {
          e.stopPropagation();
          this._write(e.detail.value);
        }}
      ></materia-item-list-editor>
      ${this.hint ? html`<div class="hint">${tr(this.hint, h)}</div>` : nothing}
      <button class="add" @click=${() => (this._adding = !this._adding)}>
        <ha-icon icon=${this._adding ? "mdi:close" : "mdi:plus"}></ha-icon>${t(this._adding ? "cancel" : "ed_add_card", h)}
      </button>
      ${this._adding
        ? (this.types ? this._typePicker : this._picker).call(this, (c) => {
            this._adding = false;
            this._write([...this._cards, c]);
          })
        : nothing}
    `;
  }
}

class MateriaCardSlotEditor extends HuiHost {
  static properties = {
    card: { attribute: false },
    _open: { state: true },
  };

  _write(card) {
    this.card = card;
    fire(this, card);
  }

  updated() {
    reportOpen(this, this._open && this.card ? [this.card] : null, 0);
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    reportOpen(this);
  }

  render() {
    const card = this.card && typeof this.card === "object" ? this.card : null;
    return html`
      <div class="head"><span>${tr(this.label, this.hass) ?? t("ed_card", this.hass)}</span></div>
      ${card
        ? html`<div class="card-row">
              <span>${cardType(card)}</span>
              ${this._iconButton(this._open ? "mdi:chevron-up" : "mdi:pencil", t("ed_edit_card", this.hass), () => (this._open = !this._open))}
              ${this._iconButton("mdi:delete", t("ed_remove_card", this.hass), () => {
                this._open = false;
                this._write(undefined);
              })}
            </div>
            ${this._open ? html`<div class="slot-body">${this._editor(card, (c) => this._write(c))}</div>` : nothing}`
        : this._picker((c) => {
            this._open = true;
            this._write(c);
          })}
    `;
  }
}

customElements.define("materia-card-list-editor", MateriaCardListEditor);
customElements.define("materia-card-slot-editor", MateriaCardSlotEditor);
