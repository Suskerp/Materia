import { LitElement, html, css, nothing } from "lit";
import { motionTokens } from "./motion.js";
import { t, tr } from "./i18n.js";
import "./i18n-editor.js";

/**
 * All options visible at once, for a short list in a visual editor.
 *
 *   <materia-choice-field .label .options .value>
 *       one choice, as joined buttons; value-changed { value }
 *   <materia-choice-field multiple .label .options .value>
 *       several choices; value-changed { value: [] }
 *
 * `options`: [{ value, label, icon? }]
 */
class MateriaChoiceField extends LitElement {
  static properties = {
    label: {},
    /** The name for a screen reader, for a field without a label. */
    name: {},
    options: { attribute: false },
    value: { attribute: false },
    multiple: { type: Boolean },
    /** For longer texts: the buttons take more rows when they do not fit. */
    wrap: { type: Boolean },
  };

  static styles = [
    motionTokens,
    css`
      :host {
        display: block;
      }
      .label {
        margin-bottom: 6px;
        font-size: 12px;
        font-weight: 500;
        color: var(--secondary-text-color);
      }
      .group {
        display: flex;
        gap: 2px;
      }
      .group.wrap {
        flex-wrap: wrap;
      }
      .group.wrap button {
        flex: 1 1 28%;
        min-width: fit-content;
      }
      button {
        display: flex;
        flex: 1;
        align-items: center;
        justify-content: center;
        gap: 6px;
        min-width: 0;
        min-height: 48px;
        padding: 4px 12px;
        border: 0;
        border-radius: 8px;
        background: var(--secondary-background-color);
        color: var(--primary-text-color);
        font: inherit;
        font-size: 14px;
        font-weight: 500;
        cursor: pointer;
        --mdc-icon-size: 20px;
        transition: border-radius var(--md-sys-motion-expressive-fast-spatial), background-color var(--md-sys-motion-fast-effects);
      }
      button[aria-pressed="true"] {
        border-radius: 24px;
        background: var(--md-sys-color-primary, var(--primary-color));
        color: var(--md-sys-color-on-primary, var(--text-primary-color));
      }
      /* Several choices: M3 filter chips, 32 px high with a touch area of 48 px. */
      .group.multiple {
        flex-wrap: wrap;
        gap: 16px 8px;
        padding: 8px 0;
      }
      .multiple button {
        position: relative;
        flex: 0 1 auto;
        gap: 8px;
        min-height: 32px;
        padding: 0 16px;
        border: 1px solid var(--md-sys-color-outline-variant, var(--divider-color));
        background: none;
        color: var(--md-sys-color-on-surface-variant, var(--secondary-text-color));
        --mdc-icon-size: 18px;
      }
      .multiple button::after {
        content: "";
        position: absolute;
        inset: -9px 0;
      }
      .multiple button[aria-pressed="true"] {
        padding-inline-start: 8px;
        border-color: transparent;
        border-radius: 8px;
        background: var(--md-sys-color-secondary-container, var(--secondary-background-color));
        color: var(--md-sys-color-on-secondary-container, var(--primary-text-color));
      }
      button:focus-visible {
        outline: 3px solid var(--primary-color);
        outline-offset: 2px;
      }
      @media (prefers-reduced-motion: reduce) {
        button {
          transition: none;
        }
      }
    `,
  ];

  _isOn(value) {
    return this.multiple ? (this.value ?? []).includes(value) : this.value === value;
  }

  _choose(value) {
    if (!this.multiple && this.value === value) return;
    const next = this.multiple ? this.options.map((option) => option.value).filter((option) => this._isOn(option) !== (option === value)) : value;
    this.dispatchEvent(new CustomEvent("value-changed", { detail: { value: next }, bubbles: true, composed: true }));
  }

  render() {
    return html`
      ${this.label ? html`<div class="label">${this.label}</div>` : ""}
      <div class="group ${this.multiple ? "multiple" : ""} ${this.wrap ? "wrap" : ""}" role="group" aria-label=${this.label || this.name || nothing}>
        ${(this.options ?? []).map(({ value, label, icon }) => {
          const on = this._isOn(value);
          return html`<button type="button" aria-pressed=${on} @click=${() => this._choose(value)}>
            ${this.multiple && on ? html`<ha-icon icon="mdi:check"></ha-icon>` : icon ? html`<ha-icon .icon=${icon}></ha-icon>` : ""}${label}
          </button>`;
        })}
      </div>
    `;
  }
}

customElements.define("materia-choice-field", MateriaChoiceField);

/** A field with a few options. `options`: [[value, label, icon?]]. `write` saves the choice.
 *  `groupName`: the name for a screen reader, for a field without a label. */
export const choiceField = (editor, { name, label, groupName, options, write, wrap, ...field }) => ({
  name,
  ...field,
  render: (value) => html`<materia-choice-field
    .label=${label ? t(label, editor.hass) : ""}
    .name=${groupName ? t(groupName, editor.hass) : ""}
    .options=${options.map(([option, text, icon]) => ({ value: option, label: tr(text, editor.hass), icon }))}
    .wrap=${!!wrap}
    .value=${value}
    @value-changed=${(e) => {
      e.stopPropagation();
      write(e.detail.value);
    }}
  ></materia-choice-field>`,
});
