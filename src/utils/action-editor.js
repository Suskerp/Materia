import { LitElement, html, css, nothing } from "lit";
import { t } from "./i18n.js";
import "./i18n-editor.js";
import { computeHelper, computeLabel } from "./editor-helpers.js";
import { actionKind, actionOfCall, actionOfKind, actionOptions, callOfAction, splitActionFields } from "./action-model.js";
import { panelView, patchPanel } from "./panels-model.js";
import "./card-list-editor.js";

/**
 * Editor controls for actions. Home Assistant's own action picker does not
 * know `materia-panel`, so these add it:
 *
 *   <materia-action-field .hass .selector .value label>
 *       one list with the actions of Home Assistant and the panel, and the
 *       fields of the chosen action; value-changed { value: action | undefined }
 *   <materia-form .hass .data .schema .computeLabel>
 *       an ha-form whose action fields are materia-action-fields;
 *       value-changed { value: data }
 */

const TEXT = { text: {} };
/** How large a panel opens: `normal` is no `size`. */
const SIZES = ["normal", "large", "fullscreen"];
const BOOL = { boolean: {} };
const UI_ACTION = { ui_action: {} };
const NAVIGATION = { navigation: {} };
/** The labels are keys of Home Assistant. */
const ASSIST = [
  { name: "pipeline_id", label: "pipeline_id", selector: { assist_pipeline: { include_last_used: true } } },
  { name: "start_listening", label: "start_listening", selector: BOOL },
];
/** Home Assistant's fields for "Perform action" in a new version and in 2026.12. They load with
 *  its own action selector. */
const PERFORM = ["hui-perform-action-editor", "ha-service-control"];
const performTag = () => PERFORM.find((tag) => customElements.get(tag));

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
    _perform: { state: true },
  };

  /** The last action of each choice, so that the same choice in the list restores it. */
  _kept = {};

  constructor() {
    super();
    this._perform = performTag();
  }

  static styles = css`
    :host {
      display: block;
    }
    [hidden] {
      display: none !important;
    }
    .stack {
      display: flex;
      flex-direction: column;
      gap: 12px;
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

  connectedCallback() {
    super.connectedCallback();
    if (!this._perform) Promise.any(PERFORM.map((tag) => customElements.whenDefined(tag))).then(() => (this._perform = performTag()));
  }

  _pick(e) {
    e.stopPropagation();
    const kind = e.detail.value || "default";
    const old = actionKind(this.value);
    if (kind === old) return;
    this._kept[old] = this.value;
    this._emit(this._kept[kind] ?? actionOfKind(kind));
  }

  _set(key) {
    return (e) => {
      e.stopPropagation();
      this._emit({ ...this.value, [key]: e.detail.value });
    };
  }

  _whole(e) {
    e.stopPropagation();
    this._emit(e.detail.value);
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

  _setSize(e) {
    e.stopPropagation();
    const { size, ...rest } = this.value;
    const next = e.detail.value;
    this._emit(next && next !== "normal" ? { ...rest, size: next } : rest);
  }

  _renderPanel() {
    const h = this.hass;
    const v = panelView(this.value);
    const lovelace = this.lovelace ?? lovelaceOf(this);
    const list = (key, label) => html`<materia-card-list-editor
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
        .label=${t("ed_ph_name", h)}
        .value=${this.value.panel ?? ""}
        .required=${false}
        @value-changed=${this._setId}
      ></ha-selector>
      <ha-selector
        .hass=${h}
        .selector=${BOOL}
        .label=${t("ed_ph_head", h)}
        .value=${v.head}
        @value-changed=${this._on("head")}
      ></ha-selector>
      ${v.head
        ? html`<ha-selector
            .hass=${h}
            .selector=${TEXT}
            .label=${t("ed_ph_title", h)}
            .value=${v.heading}
            .required=${false}
            @value-changed=${this._on("heading")}
          ></ha-selector>
            ${list("actions", t("ed_ph_head_cards", h))}`
        : nothing}
      ${list("cards", t("ed_ph_cards", h))}
      <ha-selector
        .hass=${h}
        .selector=${{ select: { mode: "dropdown", options: SIZES.map((value) => ({ value, label: t(`ed_panel_${value}`, h) })) } }}
        .label=${t("ed_panel_size", h)}
        .value=${SIZES.includes(this.value.size) ? this.value.size : "normal"}
        .required=${true}
        @value-changed=${this._setSize}
      ></ha-selector>
    `;
  }

  /** The fields of the chosen action. */
  _renderDetails(kind) {
    const h = this.hass;
    const text = (key) => h.localize(`ui.panel.lovelace.editor.action-editor.${key}`);
    if (kind === "panel") return this._renderPanel();
    if (kind === "navigate" || kind === "url") {
      const key = kind === "url" ? "url_path" : "navigation_path";
      return html`<ha-selector
        .hass=${h}
        .selector=${kind === "url" ? TEXT : NAVIGATION}
        .label=${text(key)}
        .value=${this.value[key] ?? ""}
        @value-changed=${this._set(key)}
      ></ha-selector>`;
    }
    if (kind === "assist") {
      return html`<ha-form
        .hass=${h}
        .data=${this.value}
        .schema=${ASSIST}
        .computeLabel=${(field) => text(field.label)}
        @value-changed=${this._whole}
      ></ha-form>`;
    }
    if (kind === "perform-action" && this._perform === "ha-service-control") {
      if (this.__call?.of !== this.value) this.__call = { of: this.value, value: callOfAction(this.value) };
      return html`<ha-service-control
        .hass=${h}
        .value=${this.__call.value}
        narrow
        style="--service-control-padding: 0"
        @value-changed=${(e) => {
          e.stopPropagation();
          this._emit(actionOfCall(this.value, e.detail.value));
        }}
      ></ha-service-control>`;
    }
    if (kind === "perform-action" && this._perform) {
      return html`<hui-perform-action-editor .hass=${h} .config=${this.value} @value-changed=${this._whole}></hui-perform-action-editor>`;
    }
    return nothing;
  }

  render() {
    if (!this.hass) return nothing;
    const kind = actionKind(this.value);
    const loading = !this._perform;
    return html`<div class="stack">
      <ha-selector
        .hass=${this.hass}
        .selector=${this._list(kind)}
        .label=${this.label}
        .value=${kind}
        @value-changed=${this._pick}
      ></ha-selector>
      ${this._renderDetails(kind)}
      ${loading
        ? // Shown when the fields of Home Assistant do not load. The selector of Home Assistant then edits the action.
          html`<ha-selector
            ?hidden=${kind !== "perform-action"}
            .hass=${this.hass}
            .selector=${this.selector ?? UI_ACTION}
            .value=${kind === "panel" ? undefined : this.value}
            @value-changed=${this._whole}
          ></ha-selector>`
        : nothing}
    </div>`;
  }

  /** Kept per choice, so the list stays open while the card updates. */
  _list(kind) {
    const lang = this.hass.locale?.language;
    const fallback = this.selector?.ui_action?.default_action;
    const key = `${lang}|${fallback}|${kind}`;
    if (this.__list?.key !== key) {
      const label = (action) => this.hass.localize(`ui.panel.lovelace.editor.action-editor.actions.${action}`) || action;
      this.__list = {
        key,
        selector: { select: { mode: "dropdown", options: actionOptions(kind, fallback, label, t("ed_action_panel", this.hass)) } },
      };
    }
    return this.__list.selector;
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
