import { LitElement, html, css, nothing } from "lit";
import { t } from "./i18n.js";
import "./i18n-editor.js";
import { panelList, panelView, patchPanel, panelsFromList, freePanelId, renamePanel, setPanel } from "./panels-model.js";
import "./card-list-editor.js";
import "./item-list.js";
import "./draft-text.js";

/**
 * <materia-panels-editor .hass .panels> — a panel host's `panels:` registry
 * as a list: add, remove and rename a panel id; per panel its heading, the
 * head row toggle and two card lists (actions, content).
 * Fires value-changed { value: panels object | undefined }.
 */

const TEXT = { text: {} };
const BOOL = { boolean: {} };

class MateriaPanelsEditor extends LitElement {
  static properties = {
    hass: { attribute: false },
    lovelace: { attribute: false },
    panels: { attribute: false },
    /** id -> the second line of the row (without it: the heading) */
    describe: { attribute: false },
    _badId: { state: true },
  };

  static styles = css`
    :host {
      display: block;
    }
  `;

  _emit(panels) {
    this.panels = panels;
    this.dispatchEvent(new CustomEvent("value-changed", { detail: { value: panels }, bubbles: true, composed: true }));
  }

  _patch(id, entry, patch) {
    this._emit(setPanel(this.panels, id, patchPanel(entry, patch)));
  }

  _rename(id, ev) {
    ev.stopPropagation();
    const next = renamePanel(this.panels, id, ev.detail.value);
    if (!next) {
      this._badId = id;
      return;
    }
    this._badId = null;
    if (next === this.panels) return;
    this._emit(next);
  }

  /** value-changed from a child control → patch; stops it from reaching the card editor. */
  _on(id, entry, key, map = (v) => v) {
    return (e) => {
      e.stopPropagation();
      this._patch(id, entry, { [key]: map(e.detail.value) });
    };
  }

  _renderPanel({ id, entry }) {
    const h = this.hass;
    const v = panelView(entry);
    return html`
      <materia-draft-text
        .hass=${h}
        .label=${t("ed_ph_name", h)}
        .value=${id}
        .helper=${this._badId === id ? t("ed_panel_id_taken", h) : undefined}
        @value-changed=${(e) => this._rename(id, e)}
      ></materia-draft-text>
      <ha-selector
        .hass=${h}
        .selector=${BOOL}
        .label=${t("ed_ph_head", h)}
        .value=${v.head}
        @value-changed=${this._on(id, entry, "head", (x) => x !== false)}
      ></ha-selector>
      ${v.head
        ? html`<ha-selector
            .hass=${h}
            .selector=${TEXT}
            .label=${t("ed_ph_title", h)}
            .value=${v.heading}
            @value-changed=${this._on(id, entry, "heading")}
          ></ha-selector>
            <materia-card-list-editor
            .hass=${h}
            .lovelace=${this.lovelace}
            .label=${t("ed_ph_head_cards", h)}
            .cards=${v.actions}
            @value-changed=${this._on(id, entry, "actions")}
          ></materia-card-list-editor>`
        : nothing}
      <materia-card-list-editor
        .hass=${h}
        .lovelace=${this.lovelace}
        .label=${t("ed_ph_cards", h)}
        .cards=${v.cards}
        @value-changed=${this._on(id, entry, "cards")}
      ></materia-card-list-editor>
    `;
  }

  /** The list as a registry. A copy of a panel gets an ID of its own. */
  _writeList(list) {
    const panels = {};
    for (const { id, entry } of list) panels[id in panels ? freePanelId(panels, id) : id] = entry;
    this._badId = null;
    this._emit(panelsFromList(panelList(panels)));
  }

  render() {
    if (!this.hass) return nothing;
    return html`<materia-item-list-editor
      .hass=${this.hass}
      .items=${panelList(this.panels)}
      .itemLabel=${(p) => (this.describe && panelView(p.entry).heading) || p.id}
      .itemText=${(p) => (this.describe ? this.describe(p.id) : panelView(p.entry).heading)}
      .itemBody=${(p) => this._renderPanel(p)}
      .newItem=${() => ({ id: freePanelId(this.panels), entry: { cards: [] } })}
      .addLabel=${this.describe ? undefined : "ed_panels"}
      addText="ed_add_panel"
      @value-changed=${(e) => {
        e.stopPropagation();
        this._writeList(e.detail.value);
      }}
    ></materia-item-list-editor>`;
  }
}

customElements.define("materia-panels-editor", MateriaPanelsEditor);
