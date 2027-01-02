import { LitElement, html, nothing } from "lit";
import { t } from "../../utils/i18n.js";
import { updateCards } from "../../utils/child-cards.js";
import { EditedCard } from "../../utils/edited-card.js";
import { PanelHostMixin } from "../../primitives/panels.js";
import { artUrl } from "../../utils/art-palette.js";
import { ImageColors } from "../../utils/image-colors.js";
import { hasHeaderFor, inheritScopeEntity, isPlayer } from "../../utils/media-editor-model.js";
import { availableHeight } from "../../utils/media.js";
import { loadEditors } from "../../utils/load-editors.js";
import { kioskTracks } from "./layout.js";
import { styles } from "./styles.js";

/**
 * materia-panel-host: a container for cards. It can open named panels, and give
 * the cards inside it the colors of an image.
 *
 *   type: custom:materia-panel-host
 *   entity: media_player.living_room   # or image: /local/photo.jpg
 *   mode: inline          # inline (default) | sheet
 *   timeout: 30           # seconds without a touch before a panel closes; 0 = never
 *   panels:
 *     volume: { heading: Volume, actions: [...], cards: [...] }   # head: false = no head row
 *     stations: { type: custom:materia-tile-grid, ... }
 *   cards: [...]
 *
 * Any button, chip or tile inside opens a panel with
 * `tap_action: { action: materia-panel, panel: volume }`; a second tap closes it.
 * INLINE swaps the cards for the panel in place, at the cards' height, with a
 * back arrow; SHEET opens a bottom sheet. The host draws the heading and the
 * back / close button, so the panel's content can be any card.
 *
 * COLORS: the picture of `entity`, or `image`, gives the colors (image-colors.js).
 * A media player is also the player of the media cards inside that name none.
 *
 * KIOSK (`layout: kiosk`): cover | player at exactly 50/50, and a side column for
 * the panels. Open, the layout is cover 400 | player | panel 400. When these no
 * longer fit (layout.js kioskTracks), the same panels open as bottom sheets.
 *
 * live: true | false | a template. Says whether the player plays a live stream,
 * for a player that does not report it. The cards inside follow it.
 */
class MateriaPanelHost extends PanelHostMixin(LitElement) {
  static properties = {
    hass: { attribute: false },
    config: { state: true },
    _cards: { state: true },
    _inlineH: { state: true },
    /** Content-box width of the kiosk: the one measurement that its layout uses. */
    _kw: { state: true },
  };

  static styles = styles;

  static async getConfigElement() {
    await loadEditors();
    return document.createElement("materia-panel-host-editor");
  }

  static getStubConfig(hass) {
    return {
      panels: { more: { heading: t("stub_details", hass), cards: [{ type: "markdown", content: t("stub_panel_content", hass) }] } },
      cards: [
        {
          type: "custom:materia-button",
          label: t("stub_open_panel", hass),
          tap_action: { action: "materia-panel", panel: "more" },
        },
      ],
    };
  }

  constructor() {
    super();
    this._colors = new ImageColors(this);
    // What the media cards inside ask for. Without a player, a host around this one answers.
    this.addEventListener("materia-scope-context", (e) => {
      if (!this._player) return;
      e.stopPropagation();
      e.detail.entity = this._player;
      e.detail.scope = this;
      e.detail.attributes = this.config.attributes;
      e.detail.live = this._live;
      e.detail.hasHeader = (entity) => hasHeaderFor(inheritScopeEntity(this.config.cards, this._player), entity);
      // From the config, not the measurement: a card that asks before the
      // first ResizeObserver callback must get the same answer as one after.
      e.detail.kiosk = this._kiosk;
    });
  }

  get _player() {
    return isPlayer(this.config?.entity) ? this.config.entity : undefined;
  }

  get _kiosk() {
    return this.config?.layout === "kiosk";
  }

  setConfig(config) {
    if (!Array.isArray(config.cards)) throw new Error("cards is required");
    const before = this.config && this._kind;
    this.config = { mode: "inline", timeout: 30, gap: 16, ...config };
    this._kind = `${this.config.mode} ${this.config.layout}`;
    if (before && before !== this._kind) this.closePanel(true);
    this._panels = inheritScopeEntity(config.panels, this._player) ?? {};
    const sig = JSON.stringify([this._player, config.cards]);
    if (sig !== this.__sig) {
      this.__sig = sig;
      this._buildCards();
    }
  }

  _buildCards() {
    const sig = this.__sig;
    updateCards(this, this._cards, this.config.cards.map((card) => inheritScopeEntity(card, this._player)), (els) => {
      if (sig === this.__sig) this._cards = els;
    });
  }

  _edited = new EditedCard(this, () => [...(this._cards ?? []).map((el, i) => [el, ["cards", i]]), ...this._editedPanel()], "_openedPanel", "_inlineH");

  _panelRegistry() {
    return this._panels ?? {};
  }

  _panelMode() {
    if (this._kiosk) return this._tracks(true).canOpen ? "side" : "sheet";
    // A pop-up would cover the editor.
    return this.config?.mode === "sheet" && this._edited.path[0] !== "panels" ? "sheet" : "inline";
  }

  _panelTimeout() {
    return this.config?.timeout ?? 30;
  }

  /** Inline: the panel takes the cards' height, so the card does not change size. */
  _beforePanelOpen(mode) {
    if (mode === "inline" && !this._panelEl) this._inlineH = this.renderRoot.querySelector(".cards")?.offsetHeight ?? 0;
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    clearTimeout(this._panelTimer);
    this._ro?.disconnect();
    this._observed = null;
    this._watchViewport(false);
    cancelAnimationFrame(this._fillRaf);
    this._liveUnsub?.then((u) => u && u()).catch(() => {});
    this._liveUnsub = null;
    this._liveTemplate = null;
  }

  /** Kiosk tracks for the measured width. */
  _tracks(open) {
    return kioskTracks(this._kw ?? 0, open);
  }

  /** Watch the kiosk's content box; close the panel when it no longer fits. */
  _observeKiosk() {
    const el = this.renderRoot?.querySelector(".kiosk");
    if (el === this._observed) return;
    this._observed = el;
    this._ro ??= new ResizeObserver((entries) => {
      this._kw = Math.floor(entries[0].contentRect.width);
      if (this._panelEl && !this._tracks(true).canOpen) this.closePanel(true);
      this._announceLayout();
      this._scheduleFill();
    });
    this._ro.disconnect();
    if (el) this._ro.observe(el);
    this._watchViewport(!!el);
  }

  /** Tell cards that read the context of this host (kiosk or not) when it changes. */
  _announceLayout() {
    const kiosk = this.config?.layout === "kiosk";
    if (kiosk === this._lastKiosk) return;
    this._lastKiosk = kiosk;
    this.dispatchEvent(new CustomEvent("materia-scope-changed", { detail: { kiosk } }));
  }

  /* ---- kiosk height: measured, so it is right with HA's header shown or hidden ---- */

  _watchViewport(on) {
    this._onViewport ??= () => this._scheduleFill();
    const vv = window.visualViewport;
    window.removeEventListener("resize", this._onViewport);
    window.removeEventListener("orientationchange", this._onViewport);
    vv?.removeEventListener("resize", this._onViewport);
    if (!on) return;
    window.addEventListener("resize", this._onViewport);
    window.addEventListener("orientationchange", this._onViewport);
    vv?.addEventListener("resize", this._onViewport);
    this._scheduleFill();
  }

  _scheduleFill() {
    cancelAnimationFrame(this._fillRaf);
    this._fillRaf = requestAnimationFrame(() => this._measureFill());
  }

  /**
   * Available height = visible viewport height − the card's top. That is
   * right whether HA's header is shown (top ≈ 56) or hidden by a kiosk mode
   * (top ≈ 0); the bottom safe area is subtracted in CSS. Until measured, the
   * CSS falls back to 100dvh minus the header.
   */
  _measureFill() {
    const card = this.renderRoot?.querySelector("ha-card.fill");
    if (!card) {
      this.style.removeProperty("--k-fill-px");
      return;
    }
    const top = card.getBoundingClientRect().top + (window.scrollY || 0);
    const h = availableHeight(window.visualViewport?.height ?? window.innerHeight, top);
    if (h > 0 && h !== this._fillPx) {
      this._fillPx = h;
      this.style.setProperty("--k-fill-px", `${h}px`);
    }
  }

  /* ------------------------------------------------------------------ live */

  /** `live:` as a boolean, or a template rendered by HA and kept up to date. */
  _resolveLive() {
    const v = this.config?.live;
    const template = typeof v === "string" && /\{[{%]/.test(v) ? v : null;
    if (template !== this._liveTemplate) {
      this._liveUnsub?.then((u) => u && u()).catch(() => {});
      this._liveUnsub = null;
      this._liveTemplate = template;
      if (template && this.hass?.connection) {
        this._liveUnsub = this.hass.connection.subscribeMessage(
          (msg) => {
            if (this._liveTemplate !== template || !("result" in (msg ?? {}))) return;
            const r = msg.result;
            this._setLive(r === true || ["true", "on", "yes", "1"].includes(String(r).trim().toLowerCase()));
          },
          { type: "render_template", template, report_errors: false }
        );
        this._liveUnsub.catch(() => {});
      } else if (template) {
        this._liveTemplate = null; // no connection yet: try again on the next update
      }
    }
    if (!template) this._setLive(typeof v === "boolean" ? v : v === "true" ? true : v === "false" ? false : undefined);
  }

  _setLive(live) {
    if (live === this._live) return;
    this._live = live;
    this.dispatchEvent(new CustomEvent("materia-scope-changed", { detail: { live } }));
    // Cards read the scope when they render: hand them a fresh hass so they do.
    if (this.hass && this._cards) for (const el of this._cards) el.hass = { ...this.hass };
  }

  updated(changed) {
    super.updated(changed);
    this._resolveLive();
    this._observeKiosk();
    this._announceLayout();
    if (!this.hass) return;
    if (changed.has("hass") && this._cards) for (const el of this._cards) el.hass = this.hass;
    if (changed.has("hass") || changed.has("config")) {
      const { entity, image } = this.config;
      this._colors.update(this.hass, entity ? artUrl(this.hass.states[entity]) : image, entity || image);
    }
  }

  /* ---------------------------------------------------------------- render */

  _renderKiosk() {
    const [cover, ...player] = this._cards ?? [];
    const open = !!this._panelId;
    const tracks = this._tracks(open);
    return html`<div
      class="kiosk ${open ? "open" : ""} ${tracks.stacked ? "stacked" : ""}"
      style=${tracks.columns ? `grid-template-columns:${tracks.columns};--k-panel:${tracks.panel}px;` : ""}
    >
      <div class="k-cover">${cover ?? nothing}</div>
      <div class="k-player" style="gap:${Number(this.config.gap)}px;">${player}</div>
      <div class="k-panel" ?inert=${!open}>
        <div class="k-panel-inner">${this._renderPanel(false)}</div>
      </div>
    </div>`;
  }

  _renderStack() {
    const open = !!this._panelEl;
    const h = this._inlineH > 0 && !this._editedPanelId ? `height:${this._inlineH}px;` : "";
    return html`
      <div class="cards" style="gap:${Number(this.config.gap)}px;" ?hidden=${open}>${this._cards ?? nothing}</div>
      ${open ? html`<div class="inline" style=${h}>${this._renderPanel(true)}</div>` : nothing}
    `;
  }

  render() {
    const c = this.config;
    if (!c) return nothing;
    const content = this._kiosk ? this._renderKiosk() : this._renderStack();
    if (!this._kiosk && !c.background) return content;
    const pad = Number(c.padding ?? (c.background ? 16 : 0));
    // The kiosk fills the screen below the header of Home Assistant.
    const fill = this._kiosk && c.fill !== false;
    return html`<ha-card class="${c.background ? "" : "bare"} ${fill ? "fill" : ""}" style="padding:${pad}px;--k-pad:${pad}px;">${content}</ha-card>`;
  }

  getCardSize() {
    return this._cards?.reduce((n, el) => n + (el.getCardSize?.() ?? 1), 0) ?? 1;
  }

  getGridOptions() {
    return { columns: "full", rows: "auto", ...(this._kiosk && { min_columns: 9 }) };
  }
}

customElements.define("materia-panel-host", MateriaPanelHost);

window.customCards = window.customCards || [];
window.customCards.push({
  type: "materia-panel-host",
  name: "Materia Panel Host",
  description: "A container for cards: it opens named panels, and can take its colors from an image.",
  preview: false,
});
