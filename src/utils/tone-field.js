import { LitElement, html, css } from "lit";
import { t } from "./i18n.js";
import "./i18n-editor.js";

/**
 * A choice of colors that each have a name, in a visual editor.
 *
 *   <materia-tone-field .label .options .value>    value-changed { value }
 *
 * `options`: [{ value, label, color?, icon? }]. An option without a color shows its icon.
 */
class MateriaToneField extends LitElement {
  static properties = {
    label: {},
    options: { attribute: false },
    value: { attribute: false },
  };

  static styles = css`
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
      flex-wrap: wrap;
      gap: 8px;
    }
    button {
      display: flex;
      align-items: center;
      gap: 8px;
      min-height: 48px;
      padding: 0 14px 0 10px;
      border: 2px solid transparent;
      border-radius: 12px;
      background: var(--secondary-background-color);
      color: var(--primary-text-color);
      font: inherit;
      font-size: 14px;
      font-weight: 500;
      cursor: pointer;
      --mdc-icon-size: 24px;
    }
    button[aria-pressed="true"] {
      border-color: var(--md-sys-color-primary, var(--primary-color));
    }
    button:focus-visible {
      outline: 3px solid var(--primary-color);
      outline-offset: 2px;
    }
    .dot {
      box-sizing: border-box;
      width: 24px;
      height: 24px;
      border: 1px solid var(--divider-color);
      border-radius: 50%;
    }
  `;

  _choose(value) {
    if (value === this.value) return;
    this.dispatchEvent(new CustomEvent("value-changed", { detail: { value }, bubbles: true, composed: true }));
  }

  render() {
    return html`
      ${this.label ? html`<div class="label" id="label">${this.label}</div>` : ""}
      <div class="group" role="group" aria-labelledby="label">
        ${(this.options ?? []).map(({ value, label, color, icon }) => html`
          <button type="button" aria-pressed=${value === this.value} @click=${() => this._choose(value)}>
            ${color ? html`<span class="dot" style="background:${color}"></span>` : html`<ha-icon .icon=${icon}></ha-icon>`}${label}
          </button>
        `)}
      </div>
    `;
  }
}

customElements.define("materia-tone-field", MateriaToneField);

/** A field with named colors. `options`: [[value, label, color, icon]]. `write` saves the choice. */
export const toneField = (editor, { name, label, options, write }) => ({
  name,
  render: (value) => html`<materia-tone-field
    .label=${t(label, editor.hass)}
    .options=${options.map(([option, text, color, icon]) => ({ value: option, label: t(text, editor.hass), color, icon }))}
    .value=${value ?? ""}
    @value-changed=${(e) => {
      e.stopPropagation();
      write(e.detail.value);
    }}
  ></materia-tone-field>`,
});
