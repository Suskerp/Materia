import { LitElement, html, css } from "lit";

const TEXT = { text: {} };

/**
 * <materia-draft-text .hass .label .value .helper>: a text field that reports
 * its value when the user leaves the field or presses Enter. For values that
 * are not valid while the user types, such as a key or a comma list.
 */
class MateriaDraftText extends LitElement {
  static properties = {
    hass: { attribute: false },
    label: {},
    value: {},
    helper: {},
    _draft: { state: true },
  };

  static styles = css`
    :host,
    ha-selector {
      display: block;
      width: 100%;
    }
  `;

  willUpdate(changed) {
    if (changed.has("value")) this._draft = undefined;
  }

  _commit() {
    const value = this._draft;
    if (value === undefined) return;
    this._draft = undefined;
    if (value !== (this.value ?? "")) {
      this.dispatchEvent(new CustomEvent("value-changed", { detail: { value }, bubbles: true, composed: true }));
    }
  }

  render() {
    return html`<ha-selector
      .hass=${this.hass}
      .selector=${TEXT}
      .label=${this.label}
      .helper=${this.helper}
      .required=${false}
      .value=${this._draft ?? this.value ?? ""}
      @value-changed=${(e) => {
        e.stopPropagation();
        this._draft = e.detail.value ?? "";
      }}
      @focusout=${this._commit}
      @keydown=${(e) => e.key === "Enter" && this._commit()}
    ></ha-selector>`;
  }
}

customElements.define("materia-draft-text", MateriaDraftText);
