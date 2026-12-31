import { LitElement, html, css, nothing } from "lit";
import { t } from "./i18n.js";
import "./i18n-editor.js";
import { computeHelper, computeLabel } from "./editor-helpers.js";
import { PANEL_ACTION, isPanelAction, splitActionFields } from "./action-model.js";
import { panelView, patchPanel } from "./panels-model.js";
import "./card-list-editor.js";

/**
 * Editor controls for actions. Home Assistant's own action picker does not
 * know `materia-panel`, so these add it:
 *
 *   <materia-action-field .hass .selector .value label>
 *       a switch between HA's picker and a panel (id, heading, head row,
 *       cards); value-changed { value: action | undefined }
 *   <materia-form .hass .data .schema .computeLabel>
 *       an ha-form whose action fields are materia-action-fields;
 *       value-changed { value: data }
 */

const TEXT = { text: {} };
const BOOL = { boolean: {} };
const UI_ACTION = { ui_action: {} };

const fire = (el, value) =>
  el.dispatchEvent(new CustomEvent("value-changed", { detail: { value }, bubbles: true, composed: true }));

/** The dashboard, from the nearest editor around `el` (the card picker needs it). */
function lovelaceOf(el) {
  for (let n = el; n; n = n.assignedSlot ?? n.parentNode ?? n.host) if (n.lovelace) return n.lovelace;
  return undefined;
}

class MateriaActionField extends LitElement {
  static properties = {
    hass: { attribute: false },
    lovelace: { attribute: false },
    selector: { attribute: false },
    value: { attribute: false },
    label: {},
  };

  static styles = css`
    :host {
      display: block;
    }
    .stack {
      display: flex;
      flex-direction: column;
      gap: 12px;
    }
    .label {
      font-size: 12px;
      font-weight: 500;
      color: var(--secondary-text-color);
    }
    ha-selector {
      display: block;
      width: 100%;
    }
  `;

  _emit(value) {
    this.value = value;
    fire(this, value);
  }

  /** Switching keeps the other kind in memory, so switching back restores it. */
  _toggle(e) {
    e.stopPropagation();
    const panel = e.detail.value === true;
    if (panel === isPanelAction(this.value)) return;
    const back = this.__other;
    this.__other = this.value;
    this._emit(panel ? (back ?? { action: PANEL_ACTION }) : back);
  }

  /** value-changed from a panel control → patch; it must not leave this element. */
  _on(key) {
    return (e) => {
      e.stopPropagation();
      this._emit(patchPanel(this.value, { [key]: e.detail.value }));
    };
  }

  _setId(e) {
    e.stopPropagation();
    const { panel, ...rest } = this.value;
    const id = (e.detail.value ?? "").trim();
    this._emit(id ? { ...rest, panel: id } : rest);
  }

  _setLarge(e) {
    e.stopPropagation();
    const { size, ...rest } = this.value;
    this._emit(e.detail.value ? { ...rest, size: "large" } : rest);
  }

  _renderPanel() {
    const h = this.hass;
    const v = panelView(this.value);
    const lovelace = this.lovelace ?? lovelaceOf(this);
    const list = (key, label) => html`<materia-card-list-editor
      add-button
      .hass=${h}
      .lovelace=${lovelace}
      .label=${label}
      .cards=${v[key]}
      @value-changed=${this._on(key)}
    ></materia-card-list-editor>`;
    return html`
      <ha-selector
        .hass=${h}
        .selector=${TEXT}
        .label=${t("ed_action_panel_id", h)}
        .value=${this.value.panel ?? ""}
        .required=${false}
        @value-changed=${this._setId}
      ></ha-selector>
      <ha-selector
        .hass=${h}
        .selector=${TEXT}
        .label=${t("ed_panel_heading", h)}
        .value=${v.heading}
        .required=${false}
        @value-changed=${this._on("heading")}
      ></ha-selector>
      <ha-selector
        .hass=${h}
        .selector=${BOOL}
        .label=${t("ed_panel_head", h)}
        .value=${v.head}
        @value-changed=${this._on("head")}
      ></ha-selector>
      <ha-selector
        .hass=${h}
        .selector=${BOOL}
        .label=${t("ed_panel_large", h)}
        .value=${this.value.size === "large"}
        @value-changed=${this._setLarge}
      ></ha-selector>
      ${v.head ? list("actions", t("ed_panel_actions", h)) : nothing}
      ${list("cards", t("ed_panel_cards", h))}
    `;
  }

  render() {
    if (!this.hass) return nothing;
    const panel = isPanelAction(this.value);
    return html`<div class="stack">
      ${this.label ? html`<div class="label">${this.label}</div>` : nothing}
      <ha-selector
        .hass=${this.hass}
        .selector=${BOOL}
        .label=${t("ed_action_panel", this.hass)}
        .value=${panel}
        @value-changed=${this._toggle}
      ></ha-selector>
      ${panel
        ? this._renderPanel()
        : html`<ha-selector
            .hass=${this.hass}
            .selector=${this.selector ?? UI_ACTION}
            .value=${this.value}
            @value-changed=${(e) => {
              e.stopPropagation();
              this._emit(e.detail.value);
            }}
          ></ha-selector>`}
    </div>`;
  }
}

class MateriaForm extends LitElement {
  static properties = {
    hass: { attribute: false },
    data: { attribute: false },
    schema: { attribute: false },
    computeLabel: { attribute: false },
    computeHelper: { attribute: false },
  };

  static styles = css`
    :host {
      display: block;
      width: 100%;
    }
    .stack {
      display: flex;
      flex-direction: column;
      gap: 24px;
    }
    .helper {
      margin-top: -16px;
      padding: 0 16px;
      font-size: 12px;
      color: var(--secondary-text-color);
    }
  `;

  _changed(e, value) {
    e.stopPropagation();
    fire(this, value);
  }

  render() {
    if (!this.hass) return nothing;
    return html`<div class="stack">
      ${splitActionFields(this.schema).map((part) =>
        part.field
          ? html`<materia-action-field
              .hass=${this.hass}
              .selector=${part.field.selector}
              .value=${this.data?.[part.field.name]}
              .label=${computeLabel(part.field, this.hass)}
              @value-changed=${(e) => this._changed(e, { ...this.data, [part.field.name]: e.detail.value })}
            ></materia-action-field>
            ${part.field.helper ? html`<div class="helper">${part.field.helper}</div>` : nothing}`
          : html`<ha-form
              .hass=${this.hass}
              .data=${this.data}
              .schema=${part.schema}
              .computeLabel=${this.computeLabel ?? computeLabel}
              .computeHelper=${this.computeHelper ?? computeHelper}
              @value-changed=${(e) => this._changed(e, e.detail.value)}
            ></ha-form>`
      )}
    </div>`;
  }
}

customElements.define("materia-action-field", MateriaActionField);
customElements.define("materia-form", MateriaForm);
