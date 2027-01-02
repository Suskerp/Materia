import { LitElement, html, css, nothing } from "lit";
import { repeat } from "lit/directives/repeat.js";
import { arrangeSections } from "./editor-sections.js";
import { effectiveEditorValue, isImplicitDefaultEvent } from "./editor-defaults.js";
import { computeLabel } from "./editor-helpers.js";
import { localize, resolveLanguage, t, tr } from "./i18n.js";
import "./i18n-editor.js";
import { offersPanel } from "./action-model.js";
import "./action-editor.js";
import "./choice-field.js";
import { editorPages } from "./item-list.js";
import { COLOR_GROUPS, findColor, withColor } from "./palette.js";

/** Jinja2 template detection — mirrors the cards' own _isTemplate(). */
export function isTemplate(val) {
  return val && typeof val === "string" && (val.includes("{{") || val.includes("{%"));
}

/** True for a field that the user types in. Other fields cannot hold a partly typed value. */
const isTyped = ({ selector = {} }, mode) => mode === "template" || "number" in selector || "text" in selector || "template" in selector;

/** Stable selector object for template-mode fields (avoids re-render churn). */
const TEMPLATE_SELECTOR = { template: {} };
const CUSTOM_COLOR = { text: {} };
const OBJECT = { object: {} };

/* ------------------------------------------------------------------ */
/*  Material You color picker                                          */
/*                                                                     */
/*  A field-styled trigger (swatch + friendly name) that expands an    */
/*  inline, scrollable, grouped list — theme palette first, then a     */
/*  "Custom…" escape hatch to a free CSS value. Inline (not a popup)   */
/*  so it never clips inside the editor's expansion panels.            */
/*  Emits value-changed { value }.                                     */
/* ------------------------------------------------------------------ */
export class MateriaColorPicker extends LitElement {
  static properties = {
    hass: { attribute: false },
    label: {},
    value: {},
    /** This field colours text: offer the inks first. Elsewhere they are left out. */
    ink: { type: Boolean },
    _open: { state: true },
    _customOpen: { state: true },
  };

  static styles = css`
    :host { display: block; }

    .label {
      font-size: 12px;
      color: var(--secondary-text-color);
      padding: 0 0 4px 4px;
    }

    .trigger {
      display: flex;
      align-items: center;
      gap: 10px;
      width: 100%;
      box-sizing: border-box;
      min-height: 48px;
      padding: 11px 12px;
      border: none;
      border-bottom: 1px solid var(--mdc-text-field-idle-line-color, rgba(0, 0, 0, 0.42));
      border-radius: 4px 4px 0 0;
      background: var(--mdc-text-field-fill-color, rgba(0, 0, 0, 0.06));
      color: var(--primary-text-color);
      font: inherit;
      font-size: 14px;
      cursor: pointer;
      text-align: left;
    }
    .trigger.open {
      border-bottom: 2px solid var(--primary-color);
      padding-bottom: 10px;
    }
    .trigger .value { flex: 1; min-width: 0; }
    .chev { color: var(--secondary-text-color); }

    .panel {
      margin-top: 4px;
      border: 1px solid var(--divider-color, rgba(0, 0, 0, 0.12));
      border-radius: 10px;
      max-height: 320px;
      overflow-y: auto;
      background: var(--card-background-color, var(--ha-card-background, #1c1c1c));
      padding: 4px 0;
    }

    .grp {
      font-size: 11px;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      color: var(--secondary-text-color);
      padding: 12px 12px 4px;
    }

    .opt {
      display: flex;
      align-items: center;
      gap: 12px;
      width: 100%;
      box-sizing: border-box;
      min-height: 48px;
      padding: 9px 12px;
      border: none;
      background: none;
      color: var(--primary-text-color);
      font: inherit;
      font-size: 14px;
      text-align: left;
      cursor: pointer;
    }
    .opt:hover { background: var(--secondary-background-color, rgba(0, 0, 0, 0.06)); }
    .opt.sel { background: rgba(var(--rgb-primary-color, 98, 0, 238), 0.14); font-weight: 600; }
    .trigger:focus-visible,
    .opt:focus-visible { outline: 2px solid var(--primary-color); outline-offset: -2px; }
    .opt-label { flex: 1; min-width: 0; }

    .swatch {
      width: 18px;
      height: 18px;
      border-radius: 50%;
      flex-shrink: 0;
      border: 1px solid var(--divider-color, rgba(0, 0, 0, 0.25));
    }
    /* A colour that brings its own text colour shows the two together. */
    .swatch.pair {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      font-size: 11px;
      font-weight: 700;
      line-height: 1;
    }
    .swatch.none {
      border-style: dashed;
      background: transparent;
    }

    .check { color: var(--primary-color); --mdc-icon-size: 18px; }
    .cust-ic { color: var(--secondary-text-color); --mdc-icon-size: 18px; width: 18px; }

    .custom { display: block; width: 100%; margin-top: 8px; }
  `;

  get _isCustom() {
    return !!this.value && !findColor(this.value);
  }

  /** The groups this field offers: inks lead a text field and stay out of any
   *  other, where they are never the colour somebody is looking for. */
  get _groups() {
    if (!this.ink) {
      return COLOR_GROUPS.map((g) => ({ ...g, options: g.options.filter((o) => !o.ink) }));
    }
    return [
      { title: "e_text_color", options: COLOR_GROUPS.flatMap((g) => g.options.filter((o) => o.ink)) },
      ...COLOR_GROUPS.map((g) => ({ ...g, options: g.options.filter((o) => !o.ink) })),
    ];
  }

  _swatch(option) {
    return option.on && !this.ink
      ? html`<span class="swatch pair" style="background:${option.swatch};color:${option.on}" aria-hidden="true">A</span>`
      : html`<span class="swatch" style="background:${option.swatch}"></span>`;
  }

  get _currentLabel() {
    if (!this.value) return t("e_default", this.hass);
    const opt = findColor(this.value);
    return t(opt ? opt.label : "al_mode_custom", this.hass);
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this._removeOutside();
  }

  render() {
    const current = findColor(this.value);
    const check = html`<ha-icon class="check" icon="mdi:check"></ha-icon>`;
    return html`
      ${this.label ? html`<div class="label" id="label">${this.label}</div>` : ""}
      <button
        type="button"
        class="trigger ${this._open ? "open" : ""}"
        aria-haspopup="listbox"
        aria-expanded=${this._open ? "true" : "false"}
        aria-labelledby="label value"
        @click=${this._toggle}
        @keydown=${this._keys}
      >
        ${current
          ? this._swatch(current)
          : html`<span class="swatch ${this.value ? "" : "none"}" style=${this.value ? `background:${this.value}` : ""}></span>`}
        <span class="value" id="value">${this._currentLabel}</span>
        <ha-icon class="chev" icon=${this._open ? "mdi:menu-up" : "mdi:menu-down"}></ha-icon>
      </button>

      ${this._open
        ? html`
            <div class="panel" role="listbox" aria-label=${this.label || nothing} @keydown=${this._keys}>
              <button type="button" role="option" tabindex="-1" aria-selected=${!this.value} class="opt ${!this.value ? "sel" : ""}" @click=${() => this._pick("")}>
                <span class="swatch none"></span>
                <span class="opt-label">${t("e_default_auto", this.hass)}</span>
                ${!this.value ? check : ""}
              </button>
              ${this._groups.map(
                (g) => html`
                  <div role="group" aria-label=${t(g.title, this.hass)}>
                    <div class="grp" aria-hidden="true">${t(g.title, this.hass)}</div>
                    ${g.options.map(
                      (o) => html`
                        <button type="button" role="option" tabindex="-1" aria-selected=${current === o} class="opt ${current === o ? "sel" : ""}" @click=${() => this._pick(o.value)}>
                          ${this._swatch(o)}
                          <span class="opt-label">${t(o.label, this.hass)}</span>
                          ${current === o ? check : ""}
                        </button>
                      `
                    )}
                  </div>
                `
              )}
              <button type="button" role="option" tabindex="-1" aria-selected=${this._isCustom} class="opt ${this._isCustom ? "sel" : ""}" @click=${this._chooseCustom}>
                <ha-icon class="cust-ic" icon="mdi:eyedropper-variant"></ha-icon>
                <span class="opt-label">${t("e_custom_more", this.hass)}</span>
                ${this._isCustom ? check : ""}
              </button>
            </div>
          `
        : ""}

      ${this._isCustom || this._customOpen
        ? html`
            <ha-selector
              class="custom"
              .hass=${this.hass}
              .selector=${CUSTOM_COLOR}
              .label=${t("e_custom_css", this.hass)}
              .placeholder=${"#ff8800 · rgb(…) · var(--…)"}
              .required=${false}
              .value=${this._isCustom ? this.value : ""}
              @value-changed=${this._onCustomInput}
            ></ha-selector>
          `
        : ""}
    `;
  }

  _toggle() {
    this._open = !this._open;
    if (this._open) {
      this._outside = (e) => {
        if (!e.composedPath().includes(this)) {
          this._open = false;
          this._removeOutside();
        }
      };
      document.addEventListener("click", this._outside, true);
      this._focusChosen();
    } else {
      this._removeOutside();
    }
  }

  async _focusChosen() {
    await this.updateComplete;
    this.renderRoot.querySelector(".opt.sel")?.focus();
  }

  /** The list is one tab stop: the arrow keys go from color to color. */
  _keys(e) {
    if (!this._open) return;
    const options = [...this.renderRoot.querySelectorAll(".opt")];
    const at = options.indexOf(this.renderRoot.activeElement);
    const next = { ArrowDown: at + 1, ArrowUp: at < 0 ? -1 : at - 1, Home: 0, End: -1 }[e.key];
    if (e.key === "Escape") {
      // Escape closes the list only, not the dialog around it.
      e.stopPropagation();
      e.preventDefault();
      this._close();
    } else if (e.key === "Tab") {
      // Tab then continues from the button.
      this._close();
    } else if (next !== undefined) {
      e.preventDefault();
      options.at(next % options.length).focus();
    }
  }

  /** Closes the list and goes back to the button. */
  _close() {
    this._open = false;
    this._removeOutside();
    this.renderRoot.querySelector(".trigger")?.focus();
  }

  _removeOutside() {
    if (this._outside) {
      document.removeEventListener("click", this._outside, true);
      this._outside = null;
    }
  }

  _pick(value) {
    this._customOpen = false;
    this._close();
    this._emit(value);
  }

  async _chooseCustom() {
    this._customOpen = true;
    this._close();
    await this.updateComplete;
    this.renderRoot.querySelector(".custom")?.focus();
  }

  _onCustomInput(ev) {
    ev.stopPropagation();
    // The field stays open when it is empty.
    this._customOpen = true;
    this._emit(ev.detail.value ?? "");
  }

  _emit(value) {
    if (value === this.value) return;
    this.value = value;
    this.dispatchEvent(
      new CustomEvent("value-changed", {
        detail: { value },
        bubbles: true,
        composed: true,
      })
    );
  }
}
customElements.define("materia-color-picker", MateriaColorPicker);

/* ------------------------------------------------------------------ */
/*  Conditions field — HA's own condition-builder UI                   */
/*                                                                     */
/*  Renders ha-card-conditions-editor (the exact panel the visibility  */
/*  tab and the conditional card use), so "Disabled when" edits like   */
/*  every other condition in HA. The element ships in a lazy frontend  */
/*  chunk, so it is summoned the way custom cards summon HA editors:   */
/*  instantiate a conditional card and ask for its config element,     */
/*  which imports the chunk that defines the editor. Until that        */
/*  resolves (or if it ever stops working after an HA upgrade) the     */
/*  field falls back to a raw object selector — degraded, never dead.  */
/* ------------------------------------------------------------------ */
class MateriaConditionsField extends LitElement {
  static properties = {
    hass: { attribute: false },
    value: { attribute: false },
    label: {},
    helper: {},
    _ready: { state: true },
  };

  static styles = css`
    :host { display: block; }
    .label {
      font-size: 12px;
      color: var(--secondary-text-color);
      padding: 0 0 4px 4px;
    }
    .helper {
      font-size: 12px;
      color: var(--secondary-text-color);
      padding: 4px 4px 0;
    }
  `;

  connectedCallback() {
    super.connectedCallback();
    this._summon();
  }

  async _summon() {
    if (customElements.get("ha-card-conditions-editor")) {
      this._ready = true;
      return;
    }
    try {
      const helpers = await window.loadCardHelpers?.();
      helpers?.createCardElement?.({
        type: "conditional",
        conditions: [],
        card: { type: "markdown", content: "x" },
      });
      await customElements.whenDefined("hui-conditional-card");
      await customElements.get("hui-conditional-card")?.getConfigElement?.();
    } catch (e) {
      // fall through to the object-selector fallback
    }
    this._ready = !!customElements.get("ha-card-conditions-editor");
  }

  render() {
    const conditions = Array.isArray(this.value) ? this.value : [];
    if (!this._ready) {
      return html`
        <ha-selector
          .hass=${this.hass}
          .selector=${OBJECT}
          .value=${this.value}
          .label=${this.label}
          .helper=${this.helper}
        ></ha-selector>
      `;
    }
    return html`
      ${this.label ? html`<div class="label">${this.label}</div>` : ""}
      <ha-card-conditions-editor
        .hass=${this.hass}
        .conditions=${conditions}
        @value-changed=${this._changed}
      ></ha-card-conditions-editor>
      ${this.helper ? html`<div class="helper">${this.helper}</div>` : ""}
    `;
  }

  _changed(ev) {
    ev.stopPropagation();
    const v = ev.detail?.value;
    this.dispatchEvent(
      new CustomEvent("value-changed", {
        // An empty list means "never disabled" — drop the key entirely.
        detail: { value: Array.isArray(v) && v.length ? v : undefined },
        bubbles: true,
        composed: true,
      })
    );
  }
}
customElements.define("materia-conditions-field", MateriaConditionsField);

/** The standard "Does nothing while" field, for a section of an editor.
 *  NB: the key is disabled_when — `disabled` belongs to hui-card, which
 *  hides any card carrying it truthy (see utils/conditions.js). */
export const DISABLED_FIELD = {
  name: "disabled_when",
  label: "e_disabl_when",
  helper: "e_card_stays_visibl",
  conditions: true,
};

/** The same field for a card that also takes a template in it (materia-button). */
export const DISABLED_TEMPLATE_FIELD = { ...DISABLED_FIELD, template: true };

/* ------------------------------------------------------------------ */
/*  SmartEditorBase                                                    */
/*                                                                     */
/*  Subclasses provide `get _sections()` returning:                    */
/*    [{ title, icon?, secondary?, belowList?, fields: [field] }]      */
/*  arrangeSections (editor-sections.js) gives them their order.       */
/*  where each field is:                                               */
/*    { name, label?, helper?, required?, top?,                        */
/*      selector,            // the friendly selector ({ icon:{} } …)   */
/*      template?: true,     // adds a </> toggle → {{ template }}      */
/*      render?: (value, data) => template  // a custom control        */
/*      color?: true,        // friendly mode uses materia-color-picker */
/*      choices?: [[value, label]],  // all options visible, no selector */
/*      sub?: true,          // belongs to the field above it          */
/*      context? }                                                     */
/*                                                                     */
/*    or { heading } above a group of fields                           */
/*    or { pair: [field, field] } for two short fields on one row      */
/*                                                                     */
/*  Optional hooks:                                                    */
/*    _formData()       → values used for display (apply defaults)     */
/*    _renderExtra(data)→ extra UI appended after the sections         */
/* ------------------------------------------------------------------ */
export class SmartEditorBase extends LitElement {
  static properties = {
    hass: { attribute: false },
    lovelace: { attribute: false },
    _config: { state: true },
    _modes: { state: true },
    /** The field that the user emptied and did not leave yet. */
    _emptied: { state: true },
  };

  static styles = css`
    :host { display: block; }
    [hidden] { display: none !important; }

    ha-expansion-panel {
      display: block;
      margin-bottom: 12px;
      border-radius: 12px;
      --expansion-panel-content-padding: 0;
    }

    .top {
      display: flex;
      flex-direction: column;
      gap: 14px;
      margin-bottom: 16px;
    }

    .lists > * {
      display: block;
      margin-bottom: 16px;
    }

    .section-body {
      display: flex;
      flex-direction: column;
      gap: 14px;
      padding: 8px 16px 16px;
    }

    .field {
      display: flex;
      align-items: center;
      gap: 4px;
    }

    /* HA's ui_action selector ignores the label property, so action fields
       rendered nameless — this caption is ours, above the control. */
    .field-caption {
      font-size: 12px;
      font-weight: 500;
      color: var(--secondary-text-color);
      margin-bottom: -8px;
    }

    .field-helper {
      font-size: 12px;
      color: var(--secondary-text-color);
      padding: 0 16px;
      margin-top: -8px;
    }

    .field-heading {
      margin: 8px 0 -4px;
      font-size: 14px;
      font-weight: 500;
    }

    .pair {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 12px;
      align-items: start;
    }

    /* A field that belongs to the field above it. */
    .sub {
      padding-inline-start: 16px;
      border-inline-start: 2px solid var(--divider-color);
    }

    .field-control {
      flex: 1;
      min-width: 0;
    }

    .tpl-toggle {
      flex-shrink: 0;
      color: var(--secondary-text-color);
      --mdc-icon-button-size: 40px;
      --mdc-icon-size: 20px;
    }
    .tpl-toggle.active {
      color: var(--primary-color);
    }
  `;

  constructor() {
    super();
    this._pages = editorPages(this, () => this._showsPages);
  }

  /** False while the editor shows something else than its sections. */
  get _showsPages() {
    return true;
  }

  setConfig(config) {
    this._config = config;
    // Initialize once — NOT on every call. HA round-trips config-changed back
    // through setConfig on every edit; resetting here would wipe transient UI
    // state (open dropdowns, expanded managers, template toggles) each keystroke.
    this._modes ??= {};
  }

  /** Values to render — subclasses may override to inject defaults. */
  _formData() {
    return this._config || {};
  }

  get _sections() {
    return [];
  }

  /** An editor with a costly `_sections` can return its own signature here.
   *  The editor then builds the sections only when the signature changes. */
  _sectionsSignature() {
    return null;
  }

  /** The sections, as the same objects while their content is the same.
   *  A new selector object makes ha-selector build its control again, which
   *  closes an open list. */
  get _sectionsMemo() {
    const own = this._sectionsSignature();
    const lang = resolveLanguage(this.hass);
    if (own !== null && this.__secVal && this.__secSig === `${own}|${lang}`) return this.__secVal;
    const sections = own === null ? this._sections : null;
    const sig = `${own ?? JSON.stringify(sections)}|${lang}`;
    if (this.__secSig !== sig || !this.__secVal) {
      this.__secSig = sig;
      this.__secVal = localize(arrangeSections(sections ?? this._sections), this.hass);
    }
    return this.__secVal;
  }

  /** Reuse the context object when its resolved values are unchanged. */
  _stableContext(name, ctxDef, data) {
    const resolved = {};
    for (const [k, v] of Object.entries(ctxDef)) resolved[k] = data[v];
    this.__ctx ??= {};
    const prev = this.__ctx[name];
    if (prev && Object.keys(resolved).every((k) => prev[k] === resolved[k])) return prev;
    this.__ctx[name] = resolved;
    return resolved;
  }

  /* ---- mode (simple vs template) per field ---------------------- */

  _modeFor(name, value) {
    const m = this._modes?.[name];
    if (m) return m;
    return isTemplate(value) ? "template" : "simple";
  }

  _toggleMode(name) {
    const value = this._formData()[name];
    const cur = this._modeFor(name, value);
    this._modes = { ...(this._modes || {}), [name]: cur === "template" ? "simple" : "template" };
  }

  /* ---- rendering ------------------------------------------------ */

  render() {
    if (!this.hass || !this._config) return html``;
    const data = this._formData();
    const { top, sections, listAt } = this._sectionsMemo;
    const panels = (list) => repeat(list, (section) => section.key, (section) => this._renderSection(section, data));
    return this._pages.render(html`
      ${top.length ? html`<div class="top">${repeat(top, (field) => field.name, (field) => this._renderField(field, data))}</div>` : ""}
      ${panels(sections.slice(0, listAt))}
      ${this._renderExtra ? html`<div class="lists">${this._renderExtra(data)}</div>` : ""}
      ${panels(sections.slice(listAt))}
    `);
  }

  _renderSection(section, data) {
    return html`
      <ha-expansion-panel
        outlined
        .header=${section.title}
        .secondary=${section.secondary || ""}
        .expanded=${section.expanded}
      >
        ${section.icon
          ? html`<ha-icon slot="leading-icon" .icon=${section.icon}></ha-icon>`
          : ""}
        <div class="section-body">
          ${(section.fields || []).map((f) => this._renderField(f, data))}
        </div>
      </ha-expansion-panel>
    `;
  }

  _renderField(field, data) {
    if (field.heading) return html`<h3 class="field-heading">${field.heading}</h3>`;
    if (field.pair) return html`<div class="pair">${field.pair.map((f) => html`<div>${this._renderField(f, data)}</div>`)}</div>`;
    // A field with its own control (a list editor, the volume block, …):
    // render(value) returns the template; the control writes through
    // _setField / _commit itself.
    if (field.render) return html`<div class="field-block ${field.sub ? "sub" : ""}">${field.render(data[field.name], data)}</div>`;
    const used = effectiveEditorValue(this._config, data, field);
    // An empty field shows the value in use only after the user leaves it.
    // Otherwise, that value returns while the user wants to type a new one.
    const emptied = this._emptied === field.name && isTyped(field, this._modes?.[field.name]);
    const value = emptied ? undefined : used;
    this.__displayedFieldValues ??= new Map();
    this.__displayedFieldValues.set(field.name, value);
    const label = computeLabel(field, this.hass);
    const templatable = !!field.template;
    const mode = templatable ? this._modeFor(field.name, value) : "simple";
    // Resolve context references to their live data values, like ha-form does
    // (e.g. { icon_entity: "entity" } → { icon_entity: "light.kitchen" }).
    const context = field.context
      ? this._stableContext(field.name, field.context, data)
      : undefined;

    let control;
    // These controls do not show their help text themselves.
    let helper = field.helper;
    if (templatable && mode === "template") {
      control = html`
        <ha-selector
          class="field-control"
          .hass=${this.hass}
          .selector=${TEMPLATE_SELECTOR}
          .value=${value}
          .label=${label}
          .required=${!!field.required}
        ></ha-selector>
      `;
    } else if (field.conditions) {
      control = html`
        <materia-conditions-field
          class="field-control"
          .hass=${this.hass}
          .value=${value}
          .label=${label}
          .helper=${field.helper}
        ></materia-conditions-field>
      `;
      helper = "";
    } else if (field.color) {
      control = html`
        <materia-color-picker
          class="field-control"
          .hass=${this.hass}
          .label=${label}
          .value=${value || ""}
          .ink=${field.name.endsWith("_on")}
        ></materia-color-picker>
      `;
    } else if (field.choices) {
      control = html`
        <materia-choice-field
          class="field-control"
          .label=${label}
          .options=${field.choices.map(([option, text]) => ({ value: option, label: tr(text, this.hass) }))}
          .value=${value}
          wrap
        ></materia-choice-field>
      `;
    } else if (offersPanel(field)) {
      control = html`
        <materia-action-field
          class="field-control"
          .hass=${this.hass}
          .lovelace=${this.lovelace}
          .selector=${field.selector}
          .label=${label}
          .value=${value}
        ></materia-action-field>
      `;
    } else {
      control = html`
        <ha-selector
          class="field-control"
          .hass=${this.hass}
          .selector=${field.selector}
          .value=${value}
          .label=${label}
          .helper=${field.helper}
          .placeholder=${field.placeholder ?? (emptied && used != null ? String(used) : undefined)}
          .context=${context}
          .required=${!!field.required}
        ></ha-selector>
      `;
      if (!field.selector?.ui_action) helper = "";
    }

    return html`
      ${field.selector?.ui_action && !offersPanel(field) ? html`<div class="field-caption">${label}</div>` : ""}
      <div class="field ${field.sub ? "sub" : ""}" @value-changed=${(e) => this._fieldChanged(field.name, e)} @focusout=${() => this._fieldLeft(field.name)}>
        ${control}
        ${templatable
          ? html`
              <ha-icon-button
                class="tpl-toggle ${mode === "template" ? "active" : ""}"
                .label=${t(mode === "template" ? "e_use_simple" : "e_use_template", this.hass)}
                @click=${() => this._toggleMode(field.name)}
              >
                <ha-icon icon="mdi:code-braces"></ha-icon>
              </ha-icon-button>
            `
          : ""}
      </div>
      ${helper ? html`<div class="field-helper">${helper}</div>` : ""}
    `;
  }

  /* ---- config plumbing ------------------------------------------ */

  _fieldChanged(name, ev) {
    ev.stopPropagation();
    const value = ev.detail?.value;
    const before = this.__displayedFieldValues?.get(name);
    if (isImplicitDefaultEvent(this._config, name, value, before)) return;
    this._emptied = value == null || value === "" ? name : undefined;
    // Without this, a template field becomes a text field while the user types.
    if (isTemplate(before) && !isTemplate(value)) this._modes = { ...this._modes, [name]: "template" };
    if (this._hasInkTwin(name)) {
      this._commit(withColor(this._config, name, value));
      return;
    }
    // A picker for more than one entity gives an empty list when it is empty.
    this._setField(name, Array.isArray(value) && !value.length ? undefined : value);
  }

  _fieldLeft(name) {
    if (this._emptied === name) this._emptied = undefined;
  }

  /** A colour field with a text field of its own (`color` and `color_on`). */
  _hasInkTwin(name) {
    const { top, sections } = this._sectionsMemo;
    const fields = [...top, ...sections.flatMap((s) => s.fields || [])];
    return fields.some((f) => f.color && f.name === name) && fields.some((f) => f.color && f.name === `${name}_on`);
  }

  _setField(name, value) {
    const next = { ...this._config };
    if (value === "" || value === undefined || value === null) delete next[name];
    else next[name] = value;
    this._commit(next);
  }

  _commit(config) {
    this._config = config;
    this.dispatchEvent(
      new CustomEvent("config-changed", {
        detail: { config },
        bubbles: true,
        composed: true,
      })
    );
  }
}
