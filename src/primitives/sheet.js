import { LitElement, html, css } from "lit";
import { motionTokens, motionTiming } from "../utils/motion.js";
import { hostStyles } from "../styles/card-styles.js";
import { ART_VARIABLES } from "../utils/art-palette.js";
import { loadCardHelpers } from "../styles/shared.js";
import { volumePanelCard } from "../utils/media.js";
import { PANEL_OPEN_EVENT, openPanel } from "./panel-protocol.js";

/**
 * <materia-sheet> — M3 bottom sheet that hosts any card (the volume knob, the
 * station grid, …). Not a dashboard card: open it with openSheet().
 * On a large screen (840 px and wider, as M3's expanded window class) it is a
 * centred dialog instead: a drawer from the bottom edge of a tablet is far
 * from the hand and stretches a small grid across the screen.
 *
 * - Lives on document.body, so no card's overflow clips it.
 * - Copies the art-scope colour tokens from the element that opened it, so a
 *   sheet opened inside <materia-art-scope> keeps the cover's colours.
 * - Drag handle (drag down to close), scrim tap and Escape close it.
 * - Content can close it by firing `materia-dismiss` (bubbles, composed);
 *   panel hosts listen for the same event.
 * - Only one sheet is open at a time.
 */
class MateriaSheet extends LitElement {
  static properties = {
    heading: { type: String },
    head: { attribute: false },
    actions: { attribute: false },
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
      :host([open]) .scrim {
        opacity: 0.32;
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
      }
      /* A small card melts into the sheet. One that fills a large sheet keeps the
         theme's surface: its own overlays are often painted with it. */
      :host(:not([large])) ::slotted(*) {
        --ha-card-background: transparent;
        --ha-card-box-shadow: none;
        --ha-card-border-width: 0;
      }
    `,
  ];

  constructor() {
    super();
    this._onKey = (e) => {
      if (e.key === "Escape") this.close();
    };
    this.addEventListener("materia-dismiss", (e) => {
      e.stopPropagation();
      this.close();
    });
    // The sheet is on the page, not in the card that opened it. That card looks for the panel.
    this.addEventListener(PANEL_OPEN_EVENT, (e) => {
      e.stopPropagation();
      this.origin?.dispatchEvent(new CustomEvent(PANEL_OPEN_EVENT, { detail: e.detail, bubbles: true, composed: true }));
    });
  }

  render() {
    return html`
      <div class="scrim" @click=${this.close}></div>
      <div class="sheet" role="dialog" aria-modal="true" aria-label=${this.heading || ""} tabindex="-1">
        <div
          class="grab"
          @pointerdown=${this._dragStart}
          @pointermove=${this._dragMove}
          @pointerup=${this._dragEnd}
          @pointercancel=${this._dragEnd}
        ><i></i></div>
        ${this.head === false ? "" : this._renderHeading()}
        <slot></slot>
      </div>
    `;
  }

  /** Heading, with the panel's `actions` cards on the right when it has any. */
  _renderHeading() {
    const actions = this.actions ?? [];
    if (!actions.length) return this.heading ? html`<div class="heading">${this.heading}</div>` : "";
    return html`<div class="head">
      <div class="heading">${this.heading}</div>
      <div class="actions">${actions}</div>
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

  /** Shows `content` above `origin`, inheriting origin's art-scope tokens. */
  show(origin, content) {
    if (origin) {
      const cs = getComputedStyle(origin);
      for (const v of ART_VARIABLES) {
        const value = cs.getPropertyValue(v).trim();
        if (value) this.style.setProperty(v, value);
      }
    }
    this.replaceChildren(content);
    this.content = content;
    document.body.appendChild(this);
    document.addEventListener("keydown", this._onKey);
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        this.setAttribute("open", "");
        this.renderRoot.querySelector(".sheet")?.focus({ preventScroll: true });
      })
    );
  }

  close() {
    if (this._closing) return;
    this._closing = true;
    this.removeAttribute("open");
    document.removeEventListener("keydown", this._onKey);
    setTimeout(() => {
      this.remove();
      this.content = null;
    }, motionTiming("standard-fast-spatial").duration + 30);
    this.onclose?.();
  }
}

customElements.define("materia-sheet", MateriaSheet);

/** The sheet on the page, and its controller. */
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

/**
 * Opens a card config in a sheet. Returns a controller: setHass() keeps the
 * content live (the opener forwards its own hass updates), close() closes it,
 * and `open` reports whether it is still showing. A sheet that opens from
 * another sheet replaces it. The first controller then also controls the new
 * sheet. `replaced(opener)` tells an opener inside the old sheet to leave the
 * new one open. `options` (a panel spec)
 * may carry `actions` (card configs beside the heading), `head: false`
 * (no heading row) and `large` (fills the height).
 */
export function openSheet(origin, cardConfig, hass, heading, onClose, options = {}) {
  const previous = isIn(origin, current?.sheet) ? current : null;
  current?.sheet.close();
  const content = createCardContent(cardConfig);
  content.hass = hass;
  const sheet = document.createElement("materia-sheet");
  sheet.origin = previous?.sheet.origin ?? origin;
  sheet.heading = heading || "";
  sheet.head = options.head !== false;
  sheet.toggleAttribute("large", !!options.large);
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
    },
    close() {
      if (this.next) this.next.close();
      else sheet.close();
    },
  };
  sheet.onclose = () => {
    shown = false;
    if (current?.sheet === sheet) current = null;
    onClose?.();
  };
  sheet.show(origin, content);
  if (previous) previous.controller.next = controller;
  current = { sheet, controller };
  return controller;
}

/**
 * What an enclosing materia-art-scope offers the cards inside it: its entity,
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
 * Mixin for elements that open panels and read the art scope's context:
 * keeps an open sheet live, tracks which panel of its host is open (for the
 * buttons' active state) and cleans up when the element leaves the DOM.
 */
export const SheetOpenerMixin = (superClass) =>
  class extends superClass {
    // Lit merges reactive properties up the class chain on finalize.
    static properties = { _openPanel: { state: true } };

    /**
     * The enclosing art scope's context ({ volume, entity, kiosk, scope }).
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

    /** The player this element is about: its own `entity`, else the art scope's. */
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
      // (Re)attached, e.g. inside an art scope: ask its context again.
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
