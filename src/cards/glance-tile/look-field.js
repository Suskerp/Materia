import { LitElement, html, css, nothing } from "lit";
import { t } from "../../utils/i18n.js";
import { motionTokens } from "../../utils/motion.js";
import { LOOKS, looksFor, lookPicture } from "./looks.js";

/**
 * The look of the glance tile. The field shows the chosen look, and a tap
 * opens a page with all looks. The page of a list item shows this element
 * (utils/item-list.js). So this element has the same members as a list:
 * - `openName`
 * - `renderOpen()`
 * - `close()`
 */

const picture = css`
  svg {
    display: block;
    width: 96px;
    height: 48px;
    overflow: visible;
  }
  .on {
    fill: var(--primary-color);
  }
  .soft {
    fill: var(--primary-color);
    opacity: 0.45;
  }
  .off {
    fill: var(--primary-text-color);
    opacity: 0.16;
  }
  .hole {
    fill: var(--secondary-background-color);
  }
  .track,
  .arc,
  .line {
    fill: none;
    stroke: var(--primary-color);
    stroke-linecap: round;
    stroke-linejoin: round;
  }
  .track,
  .arc {
    stroke-width: 7;
  }
  .track {
    stroke: var(--primary-text-color);
    opacity: 0.16;
  }
  .line {
    stroke-width: 2.5;
  }
  .soft-line {
    opacity: 0.45;
  }
  .axis {
    fill: none;
    stroke: var(--primary-text-color);
    stroke-width: 2;
    opacity: 0.3;
  }
`;

const pictureOf = (look) => html`<svg viewBox="0 0 96 48" aria-hidden="true">${lookPicture(look)}</svg>`;

class MateriaLookPicker extends LitElement {
  static properties = {
    hass: { attribute: false },
    entity: {},
    value: {},
    _all: { state: true },
  };

  static styles = [
    motionTokens,
    picture,
    css`
      :host {
        display: block;
      }
      h3 {
        margin: 16px 0 8px;
        font-size: 14px;
        font-weight: 500;
      }
      h3:first-child {
        margin-top: 0;
      }
      .looks {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(128px, 1fr));
        gap: 8px;
      }
      button {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 8px;
        padding: 12px 8px;
        border: 2px solid transparent;
        border-radius: 16px;
        background: var(--secondary-background-color);
        color: var(--primary-text-color);
        font: inherit;
        font-size: 14px;
        font-weight: 500;
        cursor: pointer;
        transition: border-color var(--md-sys-motion-fast-effects);
      }
      button[aria-pressed="true"] {
        border-color: var(--primary-color);
      }
      button:focus-visible {
        outline: 3px solid var(--primary-color);
        outline-offset: 2px;
      }
      label {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 16px;
        min-height: 48px;
        margin-top: 16px;
        font-size: 14px;
      }
      @media (prefers-reduced-motion: reduce) {
        button {
          transition: none;
        }
      }
    `,
  ];

  render() {
    const fitting = looksFor(this.hass?.states?.[this.entity]);
    const every = LOOKS.flatMap((group) => group.looks);
    const shown = this._all ? every : every.filter((look) => fitting.includes(look) || look === this.value);
    return html`
      ${LOOKS.map(({ title, looks }) => {
        const list = looks.filter((look) => shown.includes(look));
        return list.length
          ? html`<h3>${t(title, this.hass)}</h3>
              <div class="looks">
                ${list.map(
                  (look) => html`<button type="button" aria-pressed=${look === this.value} @click=${() => this._choose(look)}>
                    ${pictureOf(look)}<span>${t(`ed_look_${look}`, this.hass)}</span>
                  </button>`
                )}
              </div>`
          : nothing;
      })}
      ${fitting.length < every.length
        ? html`<label
            ><span>${t("ed_gt_all_looks", this.hass)}</span
            ><ha-switch .checked=${!!this._all} @change=${(e) => (this._all = e.target.checked)}></ha-switch
          ></label>`
        : nothing}
    `;
  }

  _choose(look) {
    this.dispatchEvent(new CustomEvent("look-chosen", { detail: { look } }));
  }
}

class MateriaLookField extends LitElement {
  static properties = {
    hass: { attribute: false },
    entity: {},
    value: {},
  };

  static styles = [
    picture,
    css`
      :host {
        display: block;
      }
      button {
        display: flex;
        align-items: center;
        gap: 16px;
        width: 100%;
        min-height: 72px;
        padding: 12px 16px;
        border: 0;
        border-radius: 12px;
        background: var(--secondary-background-color);
        color: var(--primary-text-color);
        font: inherit;
        text-align: start;
        cursor: pointer;
      }
      button:focus-visible {
        outline: 3px solid var(--primary-color);
        outline-offset: 2px;
      }
      svg {
        flex: none;
      }
      .text {
        flex: 1;
        min-width: 0;
      }
      .label {
        display: block;
        font-size: 12px;
        color: var(--secondary-text-color);
      }
      ha-icon {
        color: var(--secondary-text-color);
      }
    `,
  ];

  get openName() {
    return t("ed_gt_look", this.hass);
  }

  renderOpen() {
    return html`<materia-look-picker .hass=${this.hass} .entity=${this.entity} .value=${this.value} @look-chosen=${(e) => this._choose(e.detail.look)}></materia-look-picker>`;
  }

  _choose(look) {
    if (look !== this.value) this.dispatchEvent(new CustomEvent("value-changed", { detail: { value: look }, bubbles: true, composed: true }));
    this.close(true);
  }

  _open() {
    const detail = { list: this, host: null };
    this.dispatchEvent(new CustomEvent("materia-item-page", { detail, bubbles: true, composed: true }));
    this._host = detail.host;
  }

  close(focus = false) {
    this._host?.show(null);
    this._host = null;
    this.page = null;
    // The field is visible again after the update of the host.
    if (focus) requestAnimationFrame(() => this.renderRoot.querySelector("button")?.focus());
  }

  updated() {
    this.page?.requestUpdate();
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    if (this._host) this.close();
  }

  render() {
    return html`<button type="button" @click=${this._open}>
      ${pictureOf(this.value)}
      <span class="text"><span class="label">${this.openName}</span>${t(`ed_look_${this.value}`, this.hass)}</span>
      <ha-icon icon="mdi:chevron-right"></ha-icon>
    </button>`;
  }
}

customElements.define("materia-look-picker", MateriaLookPicker);
customElements.define("materia-look-field", MateriaLookField);
