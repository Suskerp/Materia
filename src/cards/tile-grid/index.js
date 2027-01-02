import { LitElement, html, css, nothing } from "lit";
import { t } from "../../utils/i18n.js";
import { ActionMixin } from "../../utils/action-handler.js";
import { activeItemIndex } from "../../utils/tile-match.js";
import { corners, hostStyles } from "../../styles/card-styles.js";
import { motionTokens } from "../../utils/motion.js";
import { mediaTokens } from "../../styles/media-styles.js";
import { loadEditors } from "../../utils/load-editors.js";

/**
 * materia-tile-grid — a grid of square image tiles with a name under each;
 * the active one is ringed. Tapping one runs its `tap_action` (or the short
 * form `action: script.x` + `data`), then closes the sheet it lives in.
 *
 *   items: [{ name, image, icon?, tap_action | action + data, match? }]
 *   tile: logo | cover        logo: contained on tile_background; cover: fills
 *   tile_background: #fff     any colour or var(--token)
 *   active: { entity, attributes: [media_title, …] }   default: `entity`
 *          against album, title and channel; "state" compares the state
 *   columns, name, close_on_select (default true)
 *   flat: true          no card background or padding, for a popup or sheet that is one
 */
export class MateriaTileGrid extends ActionMixin(LitElement) {
  static properties = {
    hass: { attribute: false },
    config: { state: true },
  };

  static styles = [
    hostStyles,
    motionTokens,
    mediaTokens,
    css`
      ha-card {
        border: none;
        border-radius: ${corners(28)};
        box-shadow: var(--ha-card-box-shadow, none);
        background: var(--ha-card-background, var(--mx-s1));
        color: var(--mx-on);
        padding: 16px;
      }
      ha-card.flat {
        background: none;
        padding: 0;
      }
      .head {
        display: flex;
        align-items: center;
        gap: 10px;
        margin-bottom: 18px;
      }
      .head h3 {
        flex: 1;
        margin: 0;
        font-size: 22px;
        line-height: 28px;
        font-weight: 400;
      }
      .grid {
        display: grid;
        grid-template-columns: var(--sg-cols, repeat(auto-fill, minmax(96px, 1fr)));
        gap: 14px;
        align-content: start;
      }
      .grid button {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 8px;
        min-width: 0;
        font-size: 13px;
        color: var(--mx-onv);
      }
      .grid button span {
        max-width: 100%;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .logo {
        width: 100%;
        aspect-ratio: 1;
        box-sizing: border-box;
        padding: 8px;
        border-radius: 20px;
        background: var(--tg-bg, var(--md-sys-cust-color-logo-backdrop, #fffbfe)) center / contain no-repeat;
        background-origin: content-box;
        /* The selection ring grows out from the tile's edge. */
        outline: 3px solid transparent;
        outline-offset: -3px;
        transition:
          border-radius var(--md-sys-motion-expressive-fast-spatial),
          outline-offset var(--md-sys-motion-expressive-fast-spatial),
          outline-color var(--md-sys-motion-fast-effects);
      }
      /* An icon-only item: the icon centred on a tonal tile. */
      .logo.icon {
        display: grid;
        place-items: center;
        background: var(--tg-bg, var(--mx-s3));
        color: var(--mx-onv);
        --mdc-icon-size: 40px;
      }
      /* tile: cover: the image fills the tile, no frame around it. */
      .grid.fill .logo {
        padding: 0;
        background-size: cover;
        background-origin: border-box;
      }
      .grid button.on .logo {
        border-radius: 32px;
        outline-color: var(--mx-p);
        outline-offset: 3px;
      }
      @media (prefers-reduced-motion: reduce) {
        .logo {
          transition: none;
        }
      }
      .grid button.on span {
        color: var(--mx-on);
      }
    `,
  ];

  static async getConfigElement() {
    await loadEditors();
    return document.createElement("materia-tile-grid-editor");
  }

  static getStubConfig(hass) {
    const entity = Object.keys(hass?.states || {}).find((e) => e.startsWith("media_player.")) || "";
    return { entity, items: [
      { name: "Radio 1", icon: "mdi:radio", tap_action: { action: "none" } },
      { name: "Jazz", icon: "mdi:saxophone", tap_action: { action: "none" } },
      { name: t("stub_news", hass), icon: "mdi:newspaper-variant-outline", tap_action: { action: "none" } },
    ] };
  }

  setConfig(config) {
    if (!Array.isArray(config.items)) throw new Error("items is required");
    this.config = config;
  }

  get _items() {
    return this.config?.items ?? [];
  }

  _actionOf(st) {
    if (st.tap_action) return st.tap_action;
    if (typeof st.action === "string" && st.action.includes(".")) {
      return { action: "perform-action", perform_action: st.action, data: st.data ?? {} };
    }
    return null;
  }

  _pick(st) {
    const action = this._actionOf(st);
    if (action) this._handleAction(action);
    // The choice is made: a panel or sheet showing this grid closes
    // (close_on_select: false keeps it open).
    if (this.config.close_on_select !== false) {
      this.dispatchEvent(new CustomEvent("materia-dismiss", { bubbles: true, composed: true }));
    }
  }

  render() {
    if (!this.hass || !this.config) return html``;
    const c = this.config;
    const items = this._items;
    const entity = c.active?.entity ?? c.entity;
    const current = activeItemIndex(items, entity ? this.hass.states[entity] : null, c.active?.attributes);
    const cover = c.tile === "cover";
    const style = (c.columns ? `--sg-cols:repeat(${Number(c.columns)}, minmax(0, 1fr));` : "") + (c.tile_background ? `--tg-bg:${c.tile_background};` : "");
    return html`
      <ha-card class=${c.flat ? "flat" : ""}>
        ${c.name ? html`<div class="head"><h3>${c.name}</h3></div>` : nothing}
        <div class="grid ${cover ? "fill" : ""}" style=${style}>
          ${items.map(
            (st, i) => html`<button class=${i === current ? "on" : ""} aria-pressed=${i === current ? "true" : "false"} @click=${() => this._pick(st)}>
              ${!st.image && st.icon
                ? html`<div class="logo icon"><ha-icon .icon=${st.icon}></ha-icon></div>`
                : html`<div class="logo" style=${st.image ? `background-image:url('${st.image}')` : ""}></div>`}
              <span>${st.name ?? ""}</span>
            </button>`
          )}
        </div>
      </ha-card>
    `;
  }

  getGridOptions() {
    return { columns: 12, rows: "auto" };
  }

  getCardSize() {
    return Math.ceil((this.config ? this._items.length : 3) / 3) * 2;
  }
}

customElements.define("materia-tile-grid", MateriaTileGrid);

window.customCards = window.customCards || [];
window.customCards.push({
  type: "materia-tile-grid",
  name: "Materia Tile Grid",
  description: "Square image tiles with a name; the active one is ringed. Each runs its action.",
  preview: true,
});
