import { LitElement, html, css } from "lit";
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
 * `options`: [{ value, label }]
 */
class MateriaChoiceField extends LitElement {
  static properties = {
    label: {},
    options: { attribute: false },
    value: { attribute: false },
    multiple: { type: Boolean },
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
      .group.multiple {
        flex-wrap: wrap;
        gap: 8px;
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
        transition: border-radius var(--md-sys-motion-expressive-fast-spatial), background-color var(--md-sys-motion-fast-effects);
      }
      button[aria-pressed="true"] {
        border-radius: 24px;
        background: var(--md-sys-color-primary, var(--primary-color));
        color: var(--md-sys-color-on-primary, var(--text-primary-color));
      }
      .multiple button {
        flex: 0 1 auto;
        --mdc-icon-size: 18px;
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
      ${this.label ? html`<div class="label" id="label">${this.label}</div>` : ""}
      <div class="group ${this.multiple ? "multiple" : ""}" role="group" aria-labelledby="label">
        ${(this.options ?? []).map(({ value, label }) => {
          const on = this._isOn(value);
          return html`<button type="button" aria-pressed=${on} @click=${() => this._choose(value)}>
            ${this.multiple && on ? html`<ha-icon icon="mdi:check"></ha-icon>` : ""}${label}
          </button>`;
        })}
      </div>
    `;
  }
}

customElements.define("materia-choice-field", MateriaChoiceField);

/** A field with a few options. `options`: [[value, label]]. `write` saves the choice. */
export const choiceField = (editor, { name, label, options, write, ...field }) => ({
  name,
  ...field,
  render: (value) => html`<materia-choice-field
    .label=${label ? t(label, editor.hass) : ""}
    .options=${options.map(([option, text]) => ({ value: option, label: tr(text, editor.hass) }))}
    .value=${value}
    @value-changed=${(e) => {
      e.stopPropagation();
      write(e.detail.value);
    }}
  ></materia-choice-field>`,
});
