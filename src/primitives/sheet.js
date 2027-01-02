import { fitHeight } from "./fit.js";
import { LitElement, html, css } from "lit";
import { motionTokens, motionTiming } from "../utils/motion.js";
import { hostStyles } from "../styles/card-styles.js";
import { ART_VARIABLES } from "../utils/art-palette.js";
import { loadCardHelpers } from "../styles/shared.js";
import { volumePanelCard } from "../utils/media.js";
import { t } from "../utils/i18n.js";
import { openLayer } from "../utils/back.js";
import { lockScroll, unlockScroll } from "../utils/scroll-lock.js";
import { PANEL_OPEN_EVENT, openPanel } from "./panel-protocol.js";

/** From this size, a sheet is a dialog. The styles below have the same condition. */
const DIALOG = "(min-width: 840px) and (min-height: 480px)";

/** Events that Home Assistant handles on its own element, for example to open the more-info dialog. */
const FOR_HOME_ASSISTANT = ["hass-more-info", "show-dialog", "hass-notification", "hass-action"];

/** The focused element, also in shadow roots. */
function focused() {
  let at = document.activeElement;
  while (at?.shadowRoot?.activeElement) at = at.shadowRoot.activeElement;
  return at;
}

/** The elements in `root` that the Tab key reaches, also in shadow roots. */
const stops = (root) =>
  [...root.querySelectorAll("*")].flatMap((el) => [
    ...(el.tabIndex >= 0 && !el.matches(":disabled, .edge") && el.checkVisibility?.({ visibilityProperty: true }) !== false ? [el] : []),
    ...(el.shadowRoot ? stops(el.shadowRoot) : []),
  ]);

/**
 * <materia-sheet> — M3 bottom sheet that hosts any card (the volume knob, the
 * station grid, …). Not a dashboard card: open it with openSheet().
 * On a large screen (840 px and wider, as M3's expanded window class) it is a
 * centred dialog instead: a drawer from the bottom edge of a tablet is far
 * from the hand and stretches a small grid across the screen.
 *
 * - Lives on document.body, so no card's overflow clips it.
 * - Copies the colour tokens of an image from the element that opened it, so a
 *   sheet opened inside <materia-panel-host> keeps the cover's colours.
 * - Drag handle (drag down to close), scrim tap and Escape close it.
 * - Content can close it by firing `materia-dismiss` (bubbles, composed);
 *   panel hosts listen for the same event.
 * - Only one sheet is open at a time. The exception is `fullscreen`: a sheet that
 *   opens from it is on top of it, and closes back to it.
 * - `fullscreen` fills a small screen, with a bar with a close button.
 * - A map or a picture in `fullscreen` becomes smaller to fit. See fit.js.
 * - A `fullscreen` card with `static wideInSheet = true` also fills a tablet. From 1200 px it
 *   gets a wider dialog, with that bar.
 * - "Back" closes a full screen, and first the sheet on top of it. See utils/back.js.
 * - The page behind it does not scroll. See utils/scroll-lock.js.
 * - The focus stays in the sheet, and goes back to the opener when it closes.
 */
class MateriaSheet extends LitElement {
  static properties = {
    heading: { type: String },
    head: { attribute: false },
    actions: { attribute: false },
    fullscreen: { type: Boolean, reflect: true },
    _small: { state: true },
    _open: { state: true },
  };

  static styles = [
    hostStyles,
    motionTokens,
    css`
      :host {
        position: fixed;
        inset: 0;
        z-index: 9;
        pointer-events: none;
      }
      .scrim {
        position: absolute;
        inset: 0;
        background: var(--md-sys-color-scrim, #000);
        opacity: 0;
        transition: opacity var(--md-sys-motion-default-effects);
        pointer-events: auto;
      }
      .sheet {
        position: absolute;
        left: 0;
        right: 0;
        bottom: 0;
        margin: 0 auto;
        max-width: 640px;
        max-height: 92svh;
        overflow: auto;
        box-sizing: border-box;
        padding: 0 16px calc(16px + env(safe-area-inset-bottom, 0px));
        border-radius: 28px 28px 0 0;
        --_sheet-bg: var(--md-sys-color-surface-container-low, var(--card-background-color));
        background: var(--_sheet-bg);
        color: var(--md-sys-color-on-surface, var(--primary-text-color));
        transform: translateY(105%);
        /* Exit: quicker. */
        transition: transform var(--md-sys-motion-standard-fast-spatial);
        pointer-events: auto;
        outline: none;
        overscroll-behavior: contain;
      }
      /* The color of a card on the page, for the parts of a card that is a page by itself. */
      .sheet {
        --materia-page-part: var(--ha-card-background, var(--card-background-color));
      }
      :host([open]) .scrim {
        opacity: 0.32;
      }
      /* While the sheet closes, the page already reacts to touch. */
      :host([closing]) :is(.scrim, .sheet) {
        pointer-events: none;
      }
      /* Enter (and the snap back after a short drag): the standard spring, no bounce. */
      :host([open]) .sheet {
        transform: none;
        transition: transform var(--md-sys-motion-standard-default-spatial);
      }
      .sheet.dragging,
      :host([open]) .sheet.dragging {
        transition: none;
      }
      @media (min-width: 840px) and (min-height: 480px) {
        .sheet {
          top: 50%;
          bottom: auto;
          left: 50%;
          right: auto;
          margin: 0;
          width: min(560px, calc(100vw - 48px));
          max-height: min(85svh, 720px);
          padding: 24px;
          border-radius: 28px;
          box-shadow: var(--md-sys-elevation-level3, 0 4px 8px 3px rgb(0 0 0 / 0.15), 0 1px 3px rgb(0 0 0 / 0.3));
          opacity: 0;
          transform: translate(-50%, -50%) scale(0.92);
          transition:
            transform var(--md-sys-motion-standard-fast-spatial),
            opacity var(--md-sys-motion-default-effects);
        }
        :host([open]) .sheet {
          opacity: 1;
          transform: translate(-50%, -50%);
          transition:
            transform var(--md-sys-motion-standard-default-spatial),
            opacity var(--md-sys-motion-default-effects);
        }
        /* No drag handle on a dialog: scrim tap, Escape or the content close it. */
        .grab {
          display: none;
        }
      }
      /* A map or a 3D view: as large as the screen allows, and the card gets all of it. */
      :host([large]) .sheet {
        display: flex;
        flex-direction: column;
        height: 92svh;
      }
      :host([large]) .sheet > * {
        flex: none;
      }
      :host([large]) ::slotted(*) {
        flex: 1 1 0 !important;
        min-height: 0;
      }
      @media (min-width: 840px) and (min-height: 480px) {
        :host([large]) .sheet {
          width: min(1200px, calc(100vw - 48px));
          max-width: none;
          height: calc(100svh - 48px);
          max-height: none;
        }
      }
      /* A card with its own wide layout, such as a list beside its details. */
      @media (min-width: 840px) and (min-height: 480px) {
        :host([wide]) .sheet {
          width: min(1120px, calc(100vw - 48px));
          max-width: none;
          max-height: calc(100svh - 48px);
          padding-top: 0;
        }
        :host([wide]) .sheet > :is(.heading, .head) {
          display: none;
        }
      }
      /* On a tablet it is the whole screen, because a dialog would leave only narrow parts of the page visible. */
      @media (min-width: 840px) and (max-width: 1199px) and (min-height: 480px) {
        :host([wide]) .scrim {
          display: none;
        }
        :host([wide]) .sheet {
          width: 100vw;
          height: 100svh;
          max-height: none;
          border-radius: 0;
          box-shadow: none;
          --_sheet-bg: var(--md-sys-color-surface, var(--primary-background-color));
        }
      }
      .bar,
      .edge {
        display: none;
      }
      :host([wide]) .bar,
      :host([fullscreen]) .bar {
        align-items: center;
        gap: 4px;
        position: sticky;
        top: 0;
        z-index: 3;
        min-height: 64px;
        margin: 0 -4px 8px -12px;
        background: var(--_sheet-bg);
      }
      @media (min-width: 840px) and (min-height: 480px) {
        :host([wide]) .bar {
          display: flex;
        }
      }
      :host([open]) .edge {
        display: block;
        position: absolute;
      }
      /* Full screen: the page itself, so the cards keep their surface. */
      @media not ((min-width: 840px) and (min-height: 480px)) {
        :host([fullscreen]) .scrim,
        :host([fullscreen]) .grab,
        :host([fullscreen]) .sheet > :is(.heading, .head) {
          display: none;
        }
        :host([fullscreen]) .sheet {
          top: 0;
          max-width: none;
          max-height: none;
          padding-top: 0;
          padding-inline: max(16px, env(safe-area-inset-left, 0px)) max(16px, env(safe-area-inset-right, 0px));
          border-radius: 0;
          --_sheet-bg: var(--md-sys-color-surface, var(--primary-background-color));
          /* The height of the bar, for a card with a part that stays below it. */
          --_sheet-bar: calc(64px + env(safe-area-inset-top, 0px));
        }
        :host([fullscreen]) .bar {
          display: flex;
          padding-top: env(safe-area-inset-top, 0px);
        }
      }
      .bar .heading {
        flex: 1;
        min-width: 0;
        margin: 0;
        display: -webkit-box;
        -webkit-box-orient: vertical;
        -webkit-line-clamp: 2;
        overflow: hidden;
      }
      .close {
        flex: none;
        display: grid;
        place-items: center;
        width: 48px;
        height: 48px;
        padding: 0;
        border: 0;
        border-radius: 24px;
        background: none;
        color: inherit;
        cursor: pointer;
        -webkit-tap-highlight-color: transparent;
      }
      .close:hover {
        background: color-mix(in srgb, currentColor 8%, transparent);
      }
      .close:active {
        background: color-mix(in srgb, currentColor 10%, transparent);
      }
      .close:focus-visible {
        outline: 3px solid var(--md-sys-color-secondary, currentColor);
        outline-offset: -3px;
      }
      .grab {
        padding: 16px 0 12px;
        cursor: grab;
        touch-action: none;
      }
      .grab i {
        display: block;
        width: 32px;
        height: 4px;
        border-radius: 2px;
        margin: 0 auto;
        background: var(--md-sys-color-on-surface-variant, var(--secondary-text-color));
        opacity: 0.4;
      }
      .heading {
        margin: 0 4px 12px;
        font-size: 22px;
        line-height: 28px;
        font-weight: 400;
      }
      .head {
        display: flex;
        align-items: center;
        gap: 12px;
        margin: 0 4px 12px;
      }
      .head .heading {
        flex: 1;
        min-width: 0;
        margin: 0;
      }
      .actions {
        flex: none;
        display: flex;
        align-items: center;
        gap: 12px;
        --ha-card-background: transparent;
        --ha-card-box-shadow: none;
        --ha-card-border-width: 0;
      }
      /* The sheet has the side inset: a card inside adds none of its own, and its
         headings start where the title of the sheet starts. */
      ::slotted(*) {
        --materia-inset: 0px;
        --materia-row-inset: 4px;
        /* A card that is a page by itself uses these for its background, border and
           shadow, and does not cut off what is at its edge. */
        --materia-page-surface: none;
        --materia-page-overflow: visible;
      }
      /* One small card melts into the sheet. Several cards keep their surface, so that
         each one is easy to see. A card that fills a large sheet keeps it too: its own
         overlays are often painted with it. */
      :host(:not([large], [fullscreen], [several])) ::slotted(*) {
        --ha-card-background: transparent;
        --ha-card-box-shadow: none;
        --ha-card-border-width: 0;
      }
      @media (min-width: 840px) and (min-height: 480px) {
        :host([fullscreen]:not([several])) ::slotted(*) {
          --ha-card-background: transparent;
          --ha-card-box-shadow: none;
          --ha-card-border-width: 0;
        }
      }
    `,
  ];

  constructor() {
    super();
    this._onKey = (e) => {
      // A dialog or a sheet on top of this one closes first.
      if (e.key !== "Escape" || e.defaultPrevented || current?.sheet !== this) return;
      if (!e.composedPath().some((el) => el.localName === "dialog")) this.close();
    };
    this.addEventListener("materia-dismiss", (e) => {
      e.stopPropagation();
      e.preventDefault();
      this.close();
    });
    // The sheet is beside the element of Home Assistant, so these events do not reach it by themselves.
    for (const type of FOR_HOME_ASSISTANT) {
      this.addEventListener(type, (e) => {
        const app = document.querySelector("home-assistant");
        if (!app) return;
        e.stopPropagation();
        app.dispatchEvent(new CustomEvent(type, { detail: e.detail, bubbles: true, composed: true }));
      });
    }
    // The sheet is on the page, not in the card that opened it. That card looks for the panel.
    this.addEventListener(PANEL_OPEN_EVENT, (e) => {
      e.stopPropagation();
      e.detail.from ??= this;
      this.origin?.dispatchEvent(new CustomEvent(PANEL_OPEN_EVENT, { detail: e.detail, bubbles: true, composed: true }));
    });
  }

  render() {
    return html`
      <div class="scrim" @click=${this.close}></div>
      <div class="sheet" role="dialog" aria-modal="true" aria-label=${this.heading || ""} tabindex="-1">
        <span class="edge" tabindex="0" @focus=${(e) => this._focusEnd(e.relatedTarget?.matches(".sheet") ? 0 : -1)}></span>
        ${this.fullscreen ? this._renderBar() : ""}
        <div
          class="grab"
          @pointerdown=${this._dragStart}
          @pointermove=${this._dragMove}
          @pointerup=${this._dragEnd}
          @pointercancel=${this._dragEnd}
        ><i></i></div>
        ${this.head === false ? "" : this._renderHeading()}
        <slot @slotchange=${this._watchFit}></slot>
        <span class="edge" tabindex="0" @focus=${() => this._focusEnd(0)}></span>
      </div>
    `;
  }

  /** A full screen on another full screen: one level deeper, so a back arrow closes it. */
  get above() {
    return !!(this.fullscreen && this.under);
  }

  /** The bar of the full screen. The close button is always there, also without a heading. */
  _renderBar() {
    return html`<div class="bar">
      <button type="button" class="close" aria-label=${this.closeLabel} @click=${this.close}><ha-icon icon=${this.above ? "mdi:arrow-left" : "mdi:close"}></ha-icon></button>
      <div class="heading">${this.head === false ? "" : this.heading}</div>
      ${(this._small || this.hasAttribute("wide")) && this.actions?.length ? html`<div class="actions">${besideTitle(this.actions)}</div>` : ""}
    </div>`;
  }

  /** From an edge, the focus goes around to the first (0) or the last (-1) element. */
  _focusEnd(at) {
    (stops(this.renderRoot).concat(stops(this)).at(at) ?? this.renderRoot.querySelector(".sheet")).focus();
  }

  /** Heading, with the panel's `actions` cards on the right when it has any. */
  _renderHeading() {
    const actions = this._small || this.hasAttribute("wide") ? [] : this.actions ?? [];
    if (!actions.length) return this.heading ? html`<div class="heading">${this.heading}</div>` : "";
    return html`<div class="head">
      <div class="heading">${this.heading}</div>
      <div class="actions">${besideTitle(actions)}</div>
    </div>`;
  }

  _dragStart(e) {
    this._y0 = e.clientY;
    e.currentTarget.setPointerCapture(e.pointerId);
    this.renderRoot.querySelector(".sheet").classList.add("dragging");
  }

  _dragMove(e) {
    if (this._y0 == null) return;
    this.renderRoot.querySelector(".sheet").style.transform = `translateY(${Math.max(0, e.clientY - this._y0)}px)`;
  }

  _dragEnd(e) {
    if (this._y0 == null) return;
    const sheet = this.renderRoot.querySelector(".sheet");
    const dy = e.clientY - this._y0;
    this._y0 = null;
    sheet.classList.remove("dragging");
    sheet.style.transform = "";
    if (dy > 80) this.close();
  }

  /** A map or a picture of another maker in a full screen becomes smaller, so that it does not scroll. */
  _watchFit() {
    this._fit?.disconnect();
    const card = this.firstElementChild;
    if (!this.fullscreen || !card || /^(materia|hui)-/.test(card.localName)) return;
    const box = this.renderRoot.querySelector(".sheet");
    this._fit = new ResizeObserver(() => fitHeight(box, card));
    this._fit.observe(box);
    this._fit.observe(card);
  }

  /** The full screen and the dialog draw the actions in a different place. */
  _resize = () => (this._small = this.fullscreen && !matchMedia(DIALOG).matches);

  /** Shows `content` above `origin`, with the colors of origin. A hero changes some colors
   *  for the cards inside it, and gives the colors of the page as `--materia-outside-*`. */
  show(origin, content) {
    if (origin) {
      const cs = getComputedStyle(origin);
      for (const v of ART_VARIABLES) {
        const value = (cs.getPropertyValue(v.replace("--md-sys-color-", "--materia-outside-")) || cs.getPropertyValue(v)).trim();
        if (value) this.style.setProperty(v, value);
      }
      // Only the color that an image gives: in a hero, the card color is transparent.
      const card = cs.getPropertyValue("--materia-image-card").trim();
      if (card) this.style.setProperty("--ha-card-background", card);
    }
    this.opener = focused();
    this.replaceChildren(content);
    this.content = content;
    document.body.appendChild(this);
    lockScroll(this);
    document.addEventListener("keydown", this._onKey);
    window.addEventListener("resize", this._resize);
    this._resize();
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        this.setAttribute("open", "");
        this.renderRoot.querySelector(".sheet")?.focus({ preventScroll: true });
      })
    );
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this._fit?.disconnect();
    unlockScroll(this);
  }

  close() {
    if (this._closing) return;
    this._closing = true;
    const at = focused();
    this.removeAttribute("open");
    this.setAttribute("closing", "");
    unlockScroll(this);
    document.removeEventListener("keydown", this._onKey);
    window.removeEventListener("resize", this._resize);
    setTimeout(() => {
      this.remove();
      this.content = null;
    }, motionTiming("standard-fast-spatial").duration + 30);
    this.onclose?.();
    // Back to the opener, unless the user is already somewhere else.
    if (at && at !== document.body && !isIn(at, this)) return;
    const { opener } = this;
    if (opener?.isConnected && opener !== document.body) opener.focus({ preventScroll: true });
    else this.under?.renderRoot.querySelector(".sheet").focus({ preventScroll: true });
  }
}

customElements.define("materia-sheet", MateriaSheet);

/** The sheet on top, its controller, and what is `under` it: a full screen, or nothing. */
let current = null;

/** Whether `node` is in `holder`, also through shadow roots. */
function isIn(node, holder) {
  for (let at = node; at; at = at.parentNode ?? at.host) if (at === holder) return true;
  return false;
}

export function createCardContent(cardConfig) {
  const tag = String(cardConfig.type || "").replace(/^custom:/, "");
  if (tag.startsWith("materia-") && customElements.get(tag)) {
    const el = document.createElement(tag);
    el.setConfig(cardConfig);
    return el;
  }
  // Any other card: build it the way a stack does. The placeholder is swapped
  // for the real card once HA's card helpers resolve.
  const holder = document.createElement("div");
  loadCardHelpers().then(async (helpers) => {
    const el = await helpers.createCardElement(cardConfig);
    el.hass = holder.hass;
    holder.replaceWith(el);
    holder.real = el;
  });
  return holder;
}

/** The cards beside the title of a panel. A card can be smaller there, by the attribute. */
export const besideTitle = (cards) => cards.map((card) => (card.setAttribute("in-title", ""), card));

/** True for a stack or a grid with more than one card, also when it is the only card of a stack. */
export function holdsSeveral(config) {
  const cards = config?.cards;
  if (!/(^|:|-)(stack|grid)$/.test(config?.type ?? "") || !Array.isArray(cards)) return false;
  return cards.length > 1 || holdsSeveral(cards[0]);
}

/**
 * Opens a card config in a sheet. Returns a controller: setHass() keeps the
 * content live (the opener forwards its own hass updates), close() closes it,
 * and `open` reports whether it is still showing. A sheet that opens from
 * another sheet replaces it. The first controller then also controls the new
 * sheet. `replaced(opener)` tells an opener inside the old sheet to leave the
 * new one open. A full screen is not replaced: the new sheet is on top of it.
 * `options` (a panel spec) may carry `actions` (card configs beside the heading),
 * `head: false` (no heading row), `large` (fills the height) and `fullscreen`.
 */
export function openSheet(origin, cardConfig, hass, heading, onClose, options = {}) {
  const from = isIn(origin, current?.sheet) ? current : null;
  const under = from?.sheet.fullscreen ? from : from?.under ?? null;
  const previous = from === under ? null : from;
  while (current && current !== under) current.sheet.close();
  const content = createCardContent(cardConfig);
  content.hass = hass;
  const sheet = document.createElement("materia-sheet");
  sheet.origin = from?.sheet.origin ?? origin;
  sheet.under = under?.sheet;
  sheet.heading = heading || "";
  sheet.head = options.head !== false;
  sheet.toggleAttribute("large", !!options.large);
  sheet.toggleAttribute("several", holdsSeveral(cardConfig));
  sheet.fullscreen = !!options.fullscreen;
  sheet.closeLabel = t(sheet.above ? "media_back" : "media_close", hass);
  sheet.toggleAttribute("wide", sheet.fullscreen && !!content.constructor.wideInSheet);
  sheet.actions = sheet.head
    ? (options.actions ?? []).map((c) => {
        const a = createCardContent(c);
        a.hass = hass;
        return a;
      })
    : [];
  let shown = true;
  const controller = {
    next: null,
    get open() {
      return shown || !!this.next?.open;
    },
    replaced: (opener) => !!previous && isIn(opener, previous.sheet),
    setHass(h) {
      if (this.next) return this.next.setHass(h);
      for (const el of [sheet.content, ...sheet.actions]) {
        const target = el?.real ?? el;
        if (target) target.hass = h;
      }
      under?.controller.setHass(h);
    },
    close() {
      if (this.next) this.next.close();
      else sheet.close();
    },
  };
  sheet.onclose = () => {
    shown = false;
    // What is on top of this sheet closes with it.
    while (current && current.sheet !== sheet) current.sheet.close();
    current = under;
    closeLayer();
    onClose?.();
  };
  const closeLayer = openLayer(() => sheet.close(), sheet.fullscreen);
  sheet.show(origin, content);
  if (previous) previous.controller.next = controller;
  current = { sheet, controller, under };
  return controller;
}

/**
 * What an enclosing materia-panel-host offers the cards inside it: its entity,
 * its `volume:` block and itself ({} when there is no scope, or before `el`
 * is connected).
 */
export function scopeContext(el) {
  const detail = { volume: undefined, entity: undefined };
  if (el.isConnected) {
    el.dispatchEvent(new CustomEvent("materia-scope-context", { detail, bubbles: true, composed: true }));
  }
  return detail;
}

/**
 * Mixin for elements that open panels and read the context of the panel host:
 * keeps an open sheet live, tracks which panel of its host is open (for the
 * buttons' active state) and cleans up when the element leaves the DOM.
 */
export const SheetOpenerMixin = (superClass) =>
  class extends superClass {
    // Lit merges reactive properties up the class chain on finalize.
    static properties = { _openPanel: { state: true } };

    /**
     * The context of the enclosing panel host ({ volume, entity, kiosk, scope }).
     * Subscribes to the scope's `materia-scope-changed`, so a layout change
     * re-renders this element at once instead of waiting for the next hass update.
     */
    _scopeContext() {
      const ctx = scopeContext(this);
      if (ctx.scope !== this.__scope) {
        this.__scope?.removeEventListener("materia-scope-changed", this.__onScope);
        this.__scope = ctx.scope ?? null;
        this.__onScope ??= () => this.requestUpdate();
        this.__scope?.addEventListener("materia-scope-changed", this.__onScope);
      }
      return ctx;
    }

    /** The player this element is about: its own `entity`, else the one of the panel host. */
    _mediaEntity() {
      return this.config?.entity ?? this._scopeContext().entity;
    }

    /** Opens panel `volume` (a host's composition), else the player's volume control in a sheet. */
    _openVolumePanel(origin) {
      this._fireHaptic?.("light");
      this._requestPanel(origin, { panel: "volume", card: volumePanelCard(this._mediaEntity()) });
    }

    /**
     * Opens panel `request.panel` (in the nearest host that offers it) or the
     * request's `card` in a sheet. See primitives/panels.js.
     */
    _requestPanel(origin, request) {
      const opened = openPanel(origin, request, this.hass);
      if (opened.host) {
        const host = opened.host;
        if (this.__panelHost !== host) {
          this.__panelHost?.removeEventListener("materia-panel-changed", this.__onPanel);
          this.__panelHost = host;
          this.__onPanel ??= (e) => (this._openPanel = e.detail.id);
          host.addEventListener("materia-panel-changed", this.__onPanel);
        }
        this._openPanel = host.openPanel;
      } else if (opened.sheet) this.__sheet = opened.sheet;
    }

    /** Shorthand: panel `id` from the nearest host, else `cardConfig` in a sheet. */
    _openSheet(origin, cardConfig, heading, id = null) {
      this._requestPanel(origin, { panel: id ?? undefined, card: cardConfig, heading });
    }

    updated(changed) {
      super.updated?.(changed);
      if (changed.has("hass") && this.__sheet?.open) this.__sheet.setHass(this.hass);
    }

    connectedCallback() {
      super.connectedCallback();
      // (Re)attached, e.g. inside a panel host: ask its context again.
      this.requestUpdate();
    }

    disconnectedCallback() {
      super.disconnectedCallback();
      if (this.__sheet?.open && !this.__sheet.replaced(this)) this.__sheet.close();
      this.__sheet = null;
      this.__panelHost?.removeEventListener("materia-panel-changed", this.__onPanel);
      this.__panelHost = null;
      this.__scope?.removeEventListener("materia-scope-changed", this.__onScope);
      this.__scope = null;
    }
  };
