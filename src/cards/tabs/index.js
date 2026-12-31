import { LitElement, html, nothing } from "lit";
import { t } from "../../utils/i18n.js";
import { ActionMixin } from "../../utils/action-handler.js";
import { DisabledMixin, disabledConditionStyles } from "../../utils/conditions.js";
import { loadCardHelpers } from "../../styles/shared.js";
import { styles } from "./styles.js";
import { loadEditors } from "../../utils/load-editors.js";
import { PressController } from "../../utils/press.js";
import { keepView, keptView, viewKey } from "../../utils/kept-view.js";
import { PageOpenController } from "../../utils/page-open.js";
import "../../elements/button/index.js";

/** M3 tab row height (48dp) and its stadium/seam radii — the SAME formula
 *  materia-button-group's connected mode uses, ported rather than shared
 *  because the two components render entirely different DOM. Kept as one
 *  fixed size (no xs..xl ladder): a section-level view switcher doesn't
 *  need the button scale. */
const HEIGHT = 48;
const OUTER_R = HEIGHT / 2;
const INNER_R = 8;
let tabInstance = 0;

/** The tab that is open in the visual editor, or null. The preview shows it.
 *  Kept here and not in the event, because Home Assistant can build the
 *  preview again while the editor stays open. */
let editedTab = null;
const EDITED_TAB = "materia-tabs-edited";

export function showEditedTab(index) {
  editedTab = index;
  window.dispatchEvent(new CustomEvent(EDITED_TAB));
}

/**
 * Tab rail (materia-tabs): a connected button group turned into a view
 * switcher, vertical (default) or horizontal (vertical: false). The tabs
 * switch a shared slot — pages EMBEDDED in the card (each item holds its
 * own `cards:` list, like a small vertical-stack per tab) or external
 * conditional cards (design 13a: "tabs, not a taller column").
 *
 * Default appearance is a connected switcher. `variant: secondary` uses
 * M3 secondary tabs for peer pages under a shared app heading.
 * Segmented buttons are deprecated in M3
 * Expressive in favor of the connected button group (Google's own
 * migration note), and Expressive never touched Tabs at all — new
 * shape-morph treatment went to ButtonGroup/ToggleButton instead. Tabs are
 * appropriate for related peer content, while switching between two views of the
 * same content (rooms vs. map) is exactly the section-level job a
 * connected group is for. So this wears that grammar: joined tonal
 * segments, the selected one growing and rounding to a full pill while its
 * neighbor's facing corner stays the small seam radius — the corner math
 * is button-group's own formula, not a lookalike.
 *
 * Selection state: CLIENT-SIDE by default — tabs are a viewing choice, so
 * each device keeps its own (the phone flipping to Map must not flip the
 * wall tablet), also when Home Assistant builds the card again. Set `entity` (input_select/select/input_text) only when
 * the selection must be shared or drive things elsewhere; the contract is
 * then materia-chips': state picks the tab, tapping writes it back.
 *
 * `selected` names the tab to start on. As a template it is read once each
 * time the page opens (the tab that has a selection, say) and then left
 * alone: a tab must not change under a thumb because a state did.
 *
 * `buttons` puts round icon buttons at the end of a horizontal bar, for what
 * belongs to the pages but is not one of them (select all, open the map). The
 * tabs then hug their labels, so the bar can stand in for a heading; with
 * `fill` they take the free space, as they do without buttons.
 *
 * Embedded pages all stay MOUNTED, stacked in one grid cell and hidden
 * with visibility — so the card never resizes when switching, and a map's
 * zoom/pan survives a round-trip through another tab.
 */
class MateriaTabs extends DisabledMixin(ActionMixin(LitElement)) {
  /** Holds the pressed shape on touch (see utils/press.js). */
  _pressController = new PressController(this, ".tab");
  /** A templated `selected` picks the tab again each time the page opens. */
  _pageOpen = new PageOpenController(this, (back) => this._pickOnOpen(back));
  static properties = {
    hass: { attribute: false },
    preview: { type: Boolean },
    config: { state: true },
    _sel: { state: true },
    _openTab: { state: true },
    _panes: { state: true },
  };

  static styles = [styles, disabledConditionStyles];

  constructor() {
    super();
    this.__tabUid = `materia-tabs-${++tabInstance}`;
  }

  static async getConfigElement() {
    await loadEditors();
    return document.createElement("materia-tabs-editor");
  }

  static getStubConfig(hass) {
    return {
      items: [
        { label: t("stub_rooms", hass), value: "rooms", icon: "m3o:grid-view" },
        { label: t("stub_map", hass), value: "map", icon: "m3o:map" },
      ],
    };
  }

  setConfig(config) {
    if (!config.items?.length) throw new Error("Materia Tabs: at least one item is required");
    const newSelected = config.selected !== this.config?.selected;
    this.config = { ...config, vertical: config.variant === "secondary" ? false : config.vertical };
    this.toggleAttribute("secondary", config.variant === "secondary");
    this.toggleAttribute("fill", !!config.fill);
    this.toggleAttribute("primary-preset", config.preset === "primary");
    // vertical rail by default; vertical: false lays the tabs out as a
    // horizontal bar (above the pages, when pages are embedded).
    this.toggleAttribute("horizontal", this.config.vertical === false);
    // After a reconnect Home Assistant builds the card again: keep the tab. A
    // templated `selected` chooses the tab when the page opens.
    this._viewKey = config.entity || this._isTemplate(config.selected) ? null : viewKey(config);
    if (this._viewKey) this._sel ??= keptView(this._viewKey, this._items().map((i) => String(i.value ?? i.label)));
    if (newSelected) {
      this._openTab = null;
      this._pickOnOpen(false);
    }
    this._panes = null;
    this._buildPanes();
  }

  /** The bar's buttons as materia-button configs: icon only, the tabs' height,
   *  quiet until `active`, when they take the selected tab's colours. */
  _buttons() {
    if (this.config.vertical !== false) return [];
    return (this.config.buttons || [])
      .filter((b) => b?.icon)
      .map(({ name, ...b }) => ({
        ...b,
        aria_label: name || undefined,
        size: "default",
        variant: "tonal",
        active_variant: "filled",
        morph_on_active: true,
      }));
  }

  _items() {
    // An empty value from an older editor is no value: the label identifies the tab.
    return (this.config.items || []).map((i) => (typeof i === "string" ? { label: i, value: i } : i.value === "" ? { ...i, value: undefined } : i));
  }

  /** Each tab's page is a LIST of cards (`cards:`, with `card:` accepted
   *  as one-card sugar) — a pane is a small vertical stack of its own. */
  _paneConfigs(item) {
    if (Array.isArray(item.cards) && item.cards.length) return item.cards;
    if (item.card) return [item.card];
    return null;
  }

  async _buildPanes() {
    const items = this._items();
    if (!items.some((i) => this._paneConfigs(i))) return;
    const helpers = await loadCardHelpers();
    this._panes = await Promise.all(
      items.map(async (i) => {
        const configs = this._paneConfigs(i);
        if (!configs) return null;
        return Promise.all(
          configs.map(async (c) => {
            const el = await helpers.createCardElement(c);
            if (this.hass) el.hass = this.hass;
            return el;
          })
        );
      })
    );
  }

  /** The cards of the hidden pages are not in the DOM. */
  get _needsEveryHass() {
    return !!this._panes;
  }

  updated(changed) {
    super.updated?.(changed);
    this._watchMaxHeights();
    if (this.hass) {
      this._items().forEach((item, i) => this._resolveTemplateValue(`count${i}`, item.count));
      this._resolveTemplateValue("selected", this.config.entity ? undefined : this.config.selected);
      const picked = this._tplResults?.selected;
      if (this._picking && picked != null) {
        this._picking = false;
        this._sel = null;
        this._openTab = String(picked);
      }
    }
    if (changed.has("hass") && this._panes) {
      for (const pane of this._panes) {
        if (pane) for (const el of pane) el.hass = this.hass;
      }
    }
  }

  /* ---- max_height: content taller than allowed is narrowed until it fits ---- */

  /** max_height (px number, "NNpx", "NNvh", or a list, also as "72vh, 810": the smallest) in px; null when unset/invalid. */
  static maxHeightPx(spec, viewportHeight = window.innerHeight) {
    const one = (v) => {
      if (typeof v === "number") return v;
      const m = /^\s*([\d.]+)\s*(px|vh)?\s*$/.exec(String(v));
      if (!m) return null;
      return m[2] === "vh" ? (Number(m[1]) * viewportHeight) / 100 : Number(m[1]);
    };
    const values = (Array.isArray(spec) ? spec : String(spec).split(",")).map(one).filter((v) => v > 0);
    return values.length ? Math.min(...values) : null;
  }

  _watchMaxHeights() {
    const slots = [...(this.renderRoot?.querySelectorAll(".pane-card[data-max-height]") ?? [])].filter((s) => s.dataset.maxHeight);
    if (!slots.length) return;
    this._maxRo ??= new ResizeObserver(() => this._fitMaxHeights());
    this._onMaxResize ??= () => this._fitMaxHeights();
    if (!this._maxWatching) {
      this._maxWatching = true;
      window.addEventListener("resize", this._onMaxResize);
    }
    for (const slot of slots) {
      if (slot.__maxObserved) continue;
      slot.__maxObserved = true;
      this._maxRo.observe(slot.parentElement); // the pane's width
      if (slot.firstElementChild) this._maxRo.observe(slot.firstElementChild); // the content's height
    }
    this._fitMaxHeights();
  }

  /**
   * Content whose height grows with its width (a map, plus fixed controls under
   * it): height ≈ a·width + b. Two measurements give a and b, so the width that
   * meets the cap follows directly; content that doesn't scale stays full width.
   */
  _fitMaxHeights() {
    for (const slot of this.renderRoot?.querySelectorAll(".pane-card[data-max-height]") ?? []) {
      if (!slot.dataset.maxHeight) continue;
      const cap = MateriaTabs.maxHeightPx(JSON.parse(slot.dataset.maxHeight));
      const content = slot.firstElementChild;
      const full = slot.parentElement?.clientWidth ?? 0;
      if (!cap || !content || !full) continue;
      const w = content.offsetWidth;
      const h = content.offsetHeight;
      if (!w || !h) continue; // hidden pane: fitted when shown
      const target = MateriaTabs.fitWidth({ w, h, prev: slot.__maxSample, cap, full });
      slot.__maxSample = { w, h };
      if (target != null && Math.abs(target - w) > 2) {
        slot.style.width = `${target}px`;
        slot.style.marginInline = "auto";
      }
    }
  }

  /** Width that brings the height to `cap` (pure; null = leave as is). */
  static fitWidth({ w, h, prev, cap, full }) {
    const min = Math.round(full * 0.3);
    if (h <= cap + 2 && (w >= full - 2 || h >= cap - 8)) return null; // fits, and not needlessly narrow
    if (prev && Math.abs(prev.w - w) > 4) {
      const a = (h - prev.h) / (w - prev.w);
      if (a < 0.05) return full; // height doesn't follow width: narrowing can't help
      const b = h - a * w;
      return Math.max(min, Math.min(full, Math.floor((cap - b) / a)));
    }
    // First step: proportional guess (overshoots when part of the height is fixed).
    return Math.max(min, Math.min(full, Math.floor((cap * w) / h)));
  }

  connectedCallback() {
    super.connectedCallback();
    this._onEditedTab ??= () => this.requestUpdate();
    window.addEventListener(EDITED_TAB, this._onEditedTab);
  }

  disconnectedCallback() {
    window.removeEventListener(EDITED_TAB, this._onEditedTab);
    super.disconnectedCallback?.();
    this._maxRo?.disconnect();
    window.removeEventListener("resize", this._onMaxResize);
    this._maxWatching = false;
    for (const slot of this.renderRoot?.querySelectorAll(".pane-card") ?? []) slot.__maxObserved = false;
  }

  get _stateObj() {
    return this.config.entity ? this.hass?.states[this.config.entity] : null;
  }

  /** Selected value: the entity's state when one is configured, otherwise
   *  this device's own choice (first item until tapped). */
  get _current() {
    const edited = this.preview && editedTab != null ? this._items()[editedTab] : null;
    if (edited) return String(edited.value ?? edited.label);
    if (this.config.entity) {
      const st = this._stateObj;
      if (!st) return null;
      const cur = this.config.attribute ? st.attributes?.[this.config.attribute] : st.state;
      return cur == null ? null : String(cur);
    }
    const values = this._items().map((item) => String(item.value ?? item.label));
    if (this._sel != null) return this._sel;
    if (this._isTemplate(this.config.selected)) return values.includes(this._openTab) ? this._openTab : values[0];
    return String(this.config.selected ?? values[0]);
  }

  /** The page opened: the next result of a templated `selected` picks the tab.
   *  After a disconnect the last result is old, and a new one is on its way. */
  _pickOnOpen(back) {
    if (!this._isTemplate(this.config?.selected)) return;
    this._picking = true;
    if (!back && this._tplResults) delete this._tplResults.selected;
    this.requestUpdate();
  }

  /** The item's `count` (number or template) as text, or null when there is
   *  nothing to count: a zero would only add noise to the label. */
  _count(item, i) {
    const raw = this._isTemplate(item.count) ? this._tplResults?.[`count${i}`] : item.count;
    const text = String(raw ?? "").trim();
    return ["", "0", "None", "unknown", "unavailable"].includes(text) ? null : text;
  }

  _tap(item) {
    this._fireHaptic?.("selection");
    this._picking = false;
    if (item.tap_action) {
      this._handleAction(item.tap_action);
      return;
    }
    const value = String(item.value ?? item.label);
    if (!this.config.entity) {
      this._sel = value;
      if (this._viewKey) keepView(this._viewKey, value);
      return;
    }
    const st = this._stateObj;
    const domain = st?.entity_id?.split(".")[0];
    if (domain === "select" || domain === "input_select") {
      this._callService(domain, "select_option", { entity_id: st.entity_id, option: value });
    } else if (domain === "input_text") {
      this._callService(domain, "set_value", { entity_id: st.entity_id, value });
    }
  }

  _tabKeydown(event, index, items, vertical) {
    let next = null;
    if (event.key === "Home") next = 0;
    else if (event.key === "End") next = items.length - 1;
    else if ((vertical && event.key === "ArrowDown") || (!vertical && event.key === "ArrowRight")) {
      next = (index + 1) % items.length;
    } else if ((vertical && event.key === "ArrowUp") || (!vertical && event.key === "ArrowLeft")) {
      next = (index - 1 + items.length) % items.length;
    }
    if (next == null) return;
    event.preventDefault();
    this._tap(items[next]);
    this.updateComplete.then(() => {
      this.shadowRoot?.querySelectorAll('[role="tab"]')?.[next]?.focus();
    });
  }

  /** Corner radius for one segment — button-group's own connected-group
   *  formula: rail-end (outer) corners are always the full stadium cap;
   *  seam (inner) corners are the small facing radius, EXCEPT on the
   *  active segment, where they open to the same full radius so the whole
   *  segment reads as a pill floating inside the rail's shared well. */
  _segmentRadius(index, count, active, vertical) {
    const ir = active ? OUTER_R : INNER_R;
    if (count === 1) return `${OUTER_R}px`;
    const first = index === 0;
    const last = index === count - 1;
    if (vertical) {
      if (first) return `${OUTER_R}px ${OUTER_R}px ${ir}px ${ir}px`;
      if (last) return `${ir}px ${ir}px ${OUTER_R}px ${OUTER_R}px`;
      return `${ir}px`;
    }
    if (first) return `${OUTER_R}px ${ir}px ${ir}px ${OUTER_R}px`;
    if (last) return `${ir}px ${OUTER_R}px ${OUTER_R}px ${ir}px`;
    return `${ir}px`;
  }

  render() {
    if (!this.hass || !this.config) return html``;
    const items = this._items();
    const current = this._current;
    const vertical = this.config.vertical !== false;
    const secondary = this.config.variant === "secondary";
    const selectedIndex = items.findIndex((item) => String(item.value ?? item.label) === current);
    const rail = html`
      <div
        class="rail"
        role="tablist"
        aria-label=${this.config.aria_label || this.config.title || t("e_sections", this.hass)}
        aria-orientation=${vertical ? "vertical" : "horizontal"}
        style="height:${vertical ? "auto" : `${HEIGHT}px`};"
      >
        ${items.map((item, i) => {
          const value = String(item.value ?? item.label);
          const on = current === value;
          const radius = this._segmentRadius(i, items.length, on, vertical);
          const count = this._count(item, i);
          return html`
            <button
              class="tab ${on ? "on" : ""}"
              id="${this.__tabUid}-tab-${i}"
              role="tab"
              aria-selected=${on ? "true" : "false"}
              aria-controls=${this._panes?.[i] ? `${this.__tabUid}-panel-${i}` : nothing}
              tabindex=${on ? "0" : "-1"}
              style="border-radius:${secondary ? "0px" : radius};${vertical ? `min-height:${HEIGHT}px;` : `height:${HEIGHT}px;`}"
              @click=${() => this._tap(item)}
              @keydown=${(event) => this._tabKeydown(event, i, items, vertical)}
            >
              ${item.icon ? html`<ha-icon class="glyph" .icon=${item.icon}></ha-icon>` : nothing}
              <span class="label">${item.label ?? value}</span>
              ${count ? html`<span class="count">${count}</span>` : nothing}
            </button>
          `;
        })}
        ${secondary && selectedIndex >= 0 ? html`<span class="indicator" aria-hidden="true" style="width:${100 / items.length}%;--tab-position:${selectedIndex * 100}%;"></span>` : nothing}
      </div>
    `;

    const buttons = this._buttons();
    const bar = buttons.length
      ? html`<div class="bar">
          ${rail}${buttons.map((b) => html`<materia-button class="action" .hass=${this.hass} .config=${b}></materia-button>`)}
        </div>`
      : rail;

    if (!this._panes) return html`<ha-card>${bar}</ha-card>`;

    // Embedded pages: every pane stays in the DOM, stacked in one grid
    // cell — the stage is always as tall as the tallest pane, so switching
    // never reflows the dashboard, and pane state (map zoom) survives.
    return html`
      <ha-card>
        <div class="wrap">
          <div class="stage">
            ${items.map((item, i) => {
              const value = String(item.value ?? item.label);
              return this._panes[i]
                ? html`<div
                    class="pane ${current === value ? "on" : ""}"
                    id="${this.__tabUid}-panel-${i}"
                    role="tabpanel"
                    aria-labelledby="${this.__tabUid}-tab-${i}"
                    aria-hidden=${current === value ? "false" : "true"}
                    tabindex=${current === value ? "0" : "-1"}
                  >
                    ${this._panes[i].map(
                      (el) => html`<div class="pane-card" data-max-height=${item.max_height != null ? JSON.stringify(item.max_height) : ""}>${el}</div>`
                    )}
                  </div>`
                : nothing;
            })}
          </div>
          ${bar}
        </div>
      </ha-card>
    `;
  }

  getGridOptions() {
    return this._panes ? { columns: 12, rows: "auto" } : { columns: 2, rows: "auto" };
  }

  getCardSize() {
    return this._panes ? 6 : 3;
  }
}

customElements.define("materia-tabs", MateriaTabs);

window.customCards = window.customCards || [];
window.customCards.push({
  type: "materia-tabs",
  name: "Materia Tabs",
  description: "Vertical tab rail — the selected tab grows into the nav-rail indicator. Embed cards per tab, or pair with conditional cards.",
  preview: true,
});
