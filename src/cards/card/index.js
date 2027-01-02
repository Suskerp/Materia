import { LitElement, html, nothing } from "lit";
import { ActionMixin, BLANK } from "../../utils/action-handler.js";
import { RulesMixin } from "../../utils/rules.js";
import {
  hostStyles,
  haCardReset,
  rowCardStyles,
  fillBarStyles,
  unavailableStyles,
} from "../../styles/card-styles.js";
import { resolveLanguage, t } from "../../utils/i18n.js";
import { motionTokens } from "../../utils/motion.js";
import { styles } from "./styles.js";
import { loadEditors } from "../../utils/load-editors.js";
import { vacuumReading, vacuumStatusLine } from "../../utils/vacuum/status.js";
import { isActiveState } from "../../utils/active-state.js";
import { PressController } from "../../utils/press.js";
import { isPlainSubButton, subButtonConfigs, drawable, defaultCoverSubButtons } from "./sub-buttons.js";
import "../../elements/button/index.js";
import { energyFlow } from "../../utils/energy-flow.js";
import { autoUnit } from "../../utils/units.js";
import { warmArt } from "../../utils/art-palette.js";
import { evalCustomStyles, applyCustomStyles } from "../../utils/custom-styles.js";
import { formatNumber, timeAgo } from "../../utils/locale.js";
import { DOMAIN_ACTIVE } from "./active.js";
import "./weather/index.js";
import { pressKey } from "../../utils/press-key.js";
import { updateCards } from "../../utils/child-cards.js";
import { EditedCard } from "../../utils/edited-card.js";
import { followFold } from "../../utils/follow-fold.js";
import { unfoldButton, unfoldStyles } from "../../primitives/unfold.js";

/** The background of a row without a color. */
export const NEUTRAL = "var(--ha-card-background, var(--card-background-color))";

/* ------------------------------------------------------------------ */
/*  Domain configuration map                                          */
/* ------------------------------------------------------------------ */
const DOMAIN_CONFIG = {
  light: {
    showSlider: true,
    colorActive: "var(--md-sys-cust-color-light-container)",
    colorOn: "var(--md-sys-cust-color-on-light)",
    sliderColor: "var(--md-sys-cust-color-light)",
  },
  cover: {
    showSlider: true,
    showSubButtons: true,
    colorActive: "var(--md-sys-cust-color-device-container)",
    colorOn: "var(--md-sys-cust-color-on-device)",
    sliderColor: "var(--md-sys-cust-color-device)",
  },
  switch: {
    colorActive: "var(--md-sys-cust-color-device)",
    colorOn: "var(--md-sys-cust-color-on-device)",
  },
  fan: {
    colorActive: "var(--md-sys-cust-color-device)",
    colorOn: "var(--md-sys-cust-color-on-device)",
  },
  lock: {
    colorActive: "var(--md-sys-cust-color-device)",
    colorOn: "var(--md-sys-cust-color-on-device)",
  },
  vacuum: {
    colorActive: "var(--md-sys-cust-color-device)",
    colorOn: "var(--md-sys-cust-color-on-device)",
  },
  climate: {
    colorActive: "var(--md-sys-cust-color-climate-heat-container)",
    colorOn: "var(--md-sys-cust-color-on-climate-heat)",
  },
  media_player: {
    colorActive: "var(--md-sys-cust-color-device)",
    colorOn: "var(--md-sys-cust-color-on-device)",
  },
  scene: {
    variant: "tonal",
  },
  input_boolean: {
    colorActive: "var(--md-sys-cust-color-device)",
    colorOn: "var(--md-sys-cust-color-on-device)",
  },
  alarm_control_panel: {
    colorActive: "var(--md-sys-color-error-container)",
    colorOn: "var(--md-sys-color-on-error-container)",
  },
};

/* ------------------------------------------------------------------ */
/*  Default fallback config for unknown domains                       */
/* ------------------------------------------------------------------ */
const DEFAULT_DOMAIN = {
  colorActive: "var(--md-sys-cust-color-device)",
  colorOn: "var(--md-sys-cust-color-on-device)",
};

/* ------------------------------------------------------------------ */
/*  MateriaCard                                                       */
/* ------------------------------------------------------------------ */
export class MateriaCard extends RulesMixin(ActionMixin(LitElement)) {
  /** Holds the pressed shape on touch (see utils/press.js). */
  _pressController = new PressController(this, ".sub-btn, .container.tap, .unfold");
  static properties = {
    hass: { attribute: false },
    config: { state: true },
    _resolvedColor: { state: true },
    _resolvedColorOn: { state: true },
    _resolvedIcon: { state: true },
    _resolvedIconColor: { state: true },
    _resolvedImage: { state: true },
    _resolvedName: { state: true },
    _resolvedSubtitle: { state: true },
    _resolvedShowState: { state: true },
    _expanded: { state: true },
    _childCards: { state: true },
  };

  /* ---- Editor plumbing ------------------------------------------ */

  static async getConfigElement() {
    await loadEditors();
    return document.createElement("materia-card-editor");
  }

  static getStubConfig(hass) {
    const entity =
      Object.keys(hass?.states || {}).find((e) => e.startsWith("light.")) ||
      "light.example";
    return { entity };
  }

  /* ---- Config ---------------------------------------------------- */

  setConfig(config) {
    // entity is optional — an entity-less card acts as a navigation/action
    // tile (icon + name + subtitle + tap_action).
    const domain = config.entity ? config.entity.split(".")[0] : "";
    const dc = DOMAIN_CONFIG[domain] || DEFAULT_DOMAIN;
    // Only default to toggle when there's an entity to toggle.
    const defaults = config.entity && config.variant !== "weather" ? { tap_action: { action: "toggle" } } : {};
    if (config.entity && dc.showSubButtons) {
      defaults.show_sub_buttons = true;
      defaults.show_stop = true;
    }
    this.config = { ...defaults, ...config };
    const signature = JSON.stringify(this._ownCards);
    if (signature !== this.__cardsSignature) {
      this.__cardsSignature = signature;
      this._createChildCards();
    }
  }

  /* ---- Cards that open below the card ---------------------------- */

  _edited = new EditedCard(this, () => (this._childCards ?? []).map((el, i) => [el, ["cards", i]]), "_expanded");

  /** Energy and weather show a fixed content, without cards. */
  get _ownCards() {
    const { cards, variant } = this.config;
    return Array.isArray(cards) && !["energy", "weather"].includes(variant) ? cards : [];
  }

  /** The cards inside are not in the DOM while the card is closed. */
  get _needsEveryHass() {
    return !!this._childCards?.length;
  }

  _createChildCards() {
    const signature = this.__cardsSignature;
    if (!this._ownCards.length) {
      this._childCards = null;
      return;
    }
    updateCards(this, this._childCards, this._ownCards, (els) => {
      if (signature === this.__cardsSignature) this._childCards = els;
    });
  }

  /** For EditedCard: the number of cards changed in the editor. */
  _showCards() {
    this._expanded = true;
  }

  _toggleExpand(ev) {
    ev?.stopPropagation?.();
    this._expanded = !this._expanded;
    this._fireHaptic("selection");
  }

  willUpdate(changed) {
    super.willUpdate?.(changed);
    this.toggleAttribute("unfolds", !!this.config && this._ownCards.length > 0);
    // A card inside is open in the editor.
    if (this._edited.path[0] === "cards") this._expanded = true;
  }

  /* ---- Helpers --------------------------------------------------- */

  get _domain() {
    return this.config.entity?.split(".")[0] || "";
  }

  get _domainConfig() {
    return DOMAIN_CONFIG[this._domain] || DEFAULT_DOMAIN;
  }

  get _stateObj() {
    return this.hass?.states?.[this.config.entity];
  }

  get _isActive() {
    // An explicit active_state wins: a list, or a comma-separated string from
    // the editor ("charging, error" for a charger's state sensor).
    const configured = this.config.active_state;
    if (configured != null && configured !== "") return isActiveState(this._stateObj, configured);
    if (this._domain === "scene") return false;
    // A vacuum is active whenever the robot-vacuum hero says it is working, so
    // returning, emptying and washing light the row up too, not only "cleaning".
    if (this._domain === "vacuum") {
      const reading = vacuumReading(this.hass, this.config, this);
      if (reading) return reading.working;
    }
    return isActiveState(this._stateObj, DOMAIN_ACTIVE[this._domain] ?? "on");
  }

  get _variant() {
    return this._domainConfig.variant || "filled";
  }

  get _isTonal() {
    return this._variant === "tonal";
  }

  /* ---- Slider detection ----------------------------------------- */

  get _isDimmable() {
    if (this._domain !== "light") return false;
    const attrs = this._stateObj?.attributes;
    if (!attrs) return false;
    const modes = attrs.supported_color_modes || [];
    if (modes.some((m) => m !== "onoff")) return true;
    return attrs.brightness !== undefined;
  }

  get _showSlider() {
    if (this._isTonal) return false;
    if (this.config.show_slider !== undefined) return this.config.show_slider;
    if (this._domain === "light") return this._isDimmable;
    if (this._domain === "cover") return true;
    return this._domainConfig.showSlider || false;
  }

  /* ---- Sub-buttons resolution ----------------------------------- */

  /**
   * Returns the effective sub-button list.
   *  - If config.sub_buttons is an array, use it verbatim.
   *  - Else if show_sub_buttons is true and entity is a cover, the default
   *    cover set (sub-buttons.js): a slat button when it tilts, then a
   *    joined up/[stop/]down group.
   */
  get _subButtons() {
    const explicit = this.config.sub_buttons;
    if (Array.isArray(explicit)) return explicit;

    const enabled = this.config.show_sub_buttons !== undefined
      ? this.config.show_sub_buttons
      : this._domainConfig.showSubButtons || false;
    if (!enabled) return [];

    if (this._domain === "cover") {
      return defaultCoverSubButtons(this.config.entity, this._stateObj, this.config.show_stop !== false);
    }

    return [];
  }

  /* ---- Fill width ----------------------------------------------- */

  get _fillPercent() {
    const stateObj = this._stateObj;
    if (!stateObj) return 0;

    if (this._domain === "light") {
      const brightness = stateObj.attributes?.brightness ?? 0;
      return Math.round((brightness / 255) * 100);
    }
    if (this._domain === "cover") {
      return stateObj.attributes?.current_position ?? 0;
    }
    return 0;
  }

  /* ---- Name & icon ---------------------------------------------- */

  get _name() {
    if (this.config.name) {
      return this._isTemplate(this.config.name) ? this._resolvedName : this.config.name;
    }
    return this._stateObj?.attributes?.friendly_name || this.config.entity || (this._isEnergy ? t("energy", this.hass) : undefined);
  }

  get _icon() {
    if (this.config.icon) {
      return this._isTemplate(this.config.icon) ? this._resolvedIcon : this.config.icon;
    }
    if (this._domain === "lock") {
      return this._isActive ? "m3o:lock" : "m3o:lock-open-right";
    }
    if (this._isEnergy) return "mdi:solar-power-variant";
    return undefined; // let HA choose
  }

  /**
   * Optional artwork for the icon slot — a URL or a Jinja2 template, same
   * literal-or-template convention as `icon`/`color`. Generic on purpose:
   * nothing here knows about media players or album art, just "a picture
   * instead of a glyph" for a person, a camera, a book cover, anything.
   * Empty/unresolved falls through to the icon (see render()) — the row
   * still needs a non-empty resolvable URL to switch away from the glyph.
   */
  get _image() {
    if (!this.config.image) return "";
    return this._isTemplate(this.config.image) ? this._resolvedImage || "" : this.config.image;
  }

  get _subtitle() {
    const val = this.config.subtitle;
    if (!val) return "";
    if (this._templatePending("subtitle", "_resolvedSubtitle")) return BLANK;
    return this._isTemplate(val) ? this._resolvedSubtitle : val;
  }

  /* ---- Energy variant ------------------------------------------- */

  get _isEnergy() {
    return this.config.variant === "energy";
  }

  /** "Charging car · on solar", or "On solar and battery". */
  _energyText({ sources, car }) {
    const h = this.hass;
    if (!sources.length) return t(car ? "energy_car" : "energy_idle", h);
    const names = new Intl.ListFormat(resolveLanguage(h), { type: "conjunction" }).format(
      sources.map((s) => t(`energy_${s}`, h))
    );
    return t(car ? "energy_car_on" : "energy_on", h, { sources: names });
  }

  _energyValue(grid) {
    const { factor, unit, small } = autoUnit(grid, "W");
    const digits = small || !grid ? 0 : 1;
    const power = `${formatNumber(Math.abs(grid) * factor, this.hass, {
      minimumFractionDigits: digits,
      maximumFractionDigits: digits,
    })} ${unit}`;
    return t(grid > 0 ? "energy_from_grid" : grid < 0 ? "energy_to_grid" : "energy_grid_zero", this.hass, { power });
  }

  /** M3's linear progress indicator at its thick size:
   *  - 8 px thick
   *  - 2 px gaps (M3: 4 px, which looks too wide in a small bar)
   *  - a 4 px stop at the end of a track
   *
   *  It grows from zero in the middle: left for power from the grid, right for
   *  power to the grid. M3 has this only for the slider. */
  _renderGridBar(flow) {
    if (!flow) return html`<div class="bar unknown"></div>`;
    const limit = Number(this.config.max) > 0 ? Number(this.config.max) : 5000;
    const share = Math.min(1, Math.abs(flow.grid) / limit);
    // Under one percent the 8 px end cap would show far more than there is.
    const fill = share < 0.01 ? 0 : share;
    const half = (side, part) => html`<div class="bar-half ${side}">
      ${part > 0 ? html`<i class="bar-fill" style="flex-basis: ${part * 100}%"></i>` : nothing}
      ${part < 1 ? html`<i class="bar-track"></i>` : nothing}
    </div>`;
    return html`<div class="bar" aria-hidden="true">
      ${half("from", flow.grid > 0 ? fill : 0)}<i class="bar-zero"></i>${half("to", flow.grid < 0 ? fill : 0)}
    </div>`;
  }

  /* ---- State display -------------------------------------------- */

  _relativeLastChanged() {
    const stateObj = this._stateObj;
    if (!stateObj?.last_changed) return "";
    return timeAgo(stateObj.last_changed, this.hass);
  }

  _baseStateDisplay() {
    const stateObj = this._stateObj;
    if (!stateObj) return "";

    const domain = this._domain;

    // Scene: show name, no state
    if (domain === "scene") return "";

    // Vacuum: the robot-vacuum hero's own reading (status, room, last clean,
    // errors), so a row that leads to the vacuum page says what the page says.
    if (domain === "vacuum") {
      const line = vacuumStatusLine(this.hass, this.config, this);
      if (line) return line;
    }

    // Light
    if (domain === "light") {
      if (stateObj.state !== "on") return t("state_off", this.hass);
      if (this._isDimmable) {
        const pct = Math.round(
          ((stateObj.attributes?.brightness ?? 0) / 255) * 100
        );
        return `${pct}%`;
      }
      return t("state_on", this.hass);
    }

    // Cover
    if (domain === "cover") {
      const pos = stateObj.attributes?.current_position;
      if (pos === 0 || stateObj.state === "closed")
        return t("state_closed", this.hass);
      if (pos === 100) return t("state_open", this.hass);
      if (pos != null) return `${t("state_open", this.hass)} · ${pos}%`;
      return this._capitalize(stateObj.state);
    }

    // Lock
    if (domain === "lock") {
      const map = {
        locked: t("state_locked", this.hass),
        unlocked: t("state_unlocked", this.hass),
        locking: t("state_locking", this.hass),
        unlocking: t("state_unlocking", this.hass),
        jammed: t("state_jammed", this.hass),
      };
      return map[stateObj.state] || this._capitalize(stateObj.state);
    }

    // A number without a unit: at most 2 decimals. Home Assistant formats the
    // rest, with the unit, the precision and the number format of the user.
    const raw = stateObj.state;
    const num = Number(raw);
    const unit = stateObj.attributes?.unit_of_measurement;
    if (raw !== "" && raw != null && !Number.isNaN(num) && !(unit && this.hass.formatEntityState)) {
      const shown = formatNumber(num, this.hass, { maximumFractionDigits: 2, useGrouping: false });
      return unit ? `${shown} ${unit}` : shown;
    }
    // Prefer HA's localized formatting (handles device-class states, enums,
    // translations); fall back to a tidy capitalized label with no underscores.
    if (this.hass.formatEntityState) {
      return this.hass.formatEntityState(stateObj);
    }
    return this._capitalize(String(raw).replace(/[_-]/g, " "));
  }

  /**
   * Whether the state line should be shown. `show_state` may be a boolean or a
   * Jinja2 template — a template that renders to false/off/none/no/0/hide/empty
   * hides the state (handy for "only show state when on", etc.).
   */
  get _showState() {
    const v = this.config.show_state;
    if (v === false) return false;
    if (this._isTemplate(v)) {
      if (this._resolvedShowState === undefined) return true;
      const s = String(this._resolvedShowState).trim().toLowerCase();
      return !["false", "off", "none", "no", "0", "hide", ""].includes(s);
    }
    return true;
  }

  get _stateDisplay() {
    const showState = this._showState;
    let text = showState ? this._baseStateDisplay() : "";
    if (this.config.show_last_changed) {
      const rel = this._relativeLastChanged();
      if (rel) text = text ? `${text} · ${rel}` : rel;
    }
    return text;
  }

  /* ---- Colors --------------------------------------------------- */

  _getContainerBg() {
    if (this._ruleColor) return this._ruleColor;
    if (this._isTonal)
      return "var(--md-sys-color-secondary-container)";

    const customColor = this._resolvedColor || this.config.color;
    if (this._isActive) {
      if (customColor) return customColor;
      // Non-dimmable lights use solid color since there's no slider fill
      if (this._domain === "light" && !this._isDimmable) {
        return this._domainConfig.sliderColor || this._domainConfig.colorActive;
      }
      return this._domainConfig.colorActive;
    }
    return NEUTRAL;
  }

  _getTextColor() {
    if (this._ruleColor && this.config.color_on) return this.config.color_on;
    if (this._isTonal)
      return "var(--md-sys-color-on-secondary-container)";

    const customColorOn = this._resolvedColorOn || this.config.color_on;
    if (this._isActive) {
      return customColorOn || this._domainConfig.colorOn;
    }
    return "var(--primary-text-color)";
  }

  /** The color of the icon: its own, or the color of the text. */
  _getIconColor(textColor, unavailable) {
    const own = this._isTemplate(this.config.icon_color) ? this._resolvedIconColor : this.config.icon_color;
    return (!unavailable && own) || textColor;
  }

  /* ---- Jinja2 template support ---------------------------------- */

  get _templatesReady() {
    const c = this.config;
    if (this._isTemplate(c?.color) && this._resolvedColor === undefined) return false;
    if (this._isTemplate(c?.color_on) && this._resolvedColorOn === undefined) return false;
    if (this._isTemplate(c?.icon_color) && this._resolvedIconColor === undefined) return false;
    if (this._isTemplate(c?.icon) && this._resolvedIcon === undefined) return false;
    if (this._isTemplate(c?.image) && this._resolvedImage === undefined) return false;
    if (this._isTemplate(c?.name) && this._resolvedName === undefined) return false;
    return true;
  }

  updated(changedProps) {
    super.updated?.(changedProps);
    if (this.hass && (changedProps.has("hass") || changedProps.has("_childCards"))) for (const el of this._childCards ?? []) el.hass = this.hass;
    if (changedProps.has("_expanded") && this._ownCards.length) {
      this._stopFollow?.();
      // A card that starts open in the preview does not scroll it.
      this._stopFollow = this._expanded && !changedProps.has("config") ? followFold(this) : null;
    }
    if (this.hass && this.config && (this.config.styles || this._hadCustomStyles)) {
      this._hadCustomStyles = Boolean(this.config.styles);
      const stateObj = this._stateObj;
      applyCustomStyles(
        this.renderRoot,
        evalCustomStyles(this.config.styles, {
          hass: this.hass,
          entity: this.config.entity,
          state: stateObj?.state,
          stateObj,
          active: Boolean(this._isActive),
          card: this,
        })
      );
    }
    // A player's card that shows its cover usually opens that player's page.
    if (this._image && this.config.entity?.startsWith("media_player.")) warmArt(this._stateObj);
    if (!changedProps.has("hass") || !this.hass) return;
    this._resolveField("color", "_resolvedColor");
    this._resolveField("color_on", "_resolvedColorOn");
    this._resolveField("icon", "_resolvedIcon");
    this._resolveField("icon_color", "_resolvedIconColor");
    this._resolveField("image", "_resolvedImage");
    this._resolveField("name", "_resolvedName");
    this._resolveField("subtitle", "_resolvedSubtitle");
    this._resolveField("show_state", "_resolvedShowState");
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this._cleanupSlider();
  }

  /* ---- Slider ---------------------------------------------------- */
  /* Based on Bubble Card's slider implementation.                     */
  /*                                                                   */
  /* Fixes applied from 4-agent investigation:                         */
  /*  1. iOS pointercancel 150ms grace period                          */
  /*  2. Frame-based getBoundingClientRect caching                     */
  /*  3. Improved scroll intent (secondary axis dominance)             */
  /*  4. Touch event coordinate fallback for iOS                       */
  /*  5. Sub-button / icon click prevention                            */
  /*  6. isPrimary guard for multi-touch / pinch                       */
  /*  7. Proper leading+trailing throttle                              */
  /*  8. Sidebar edge-swipe protection                                 */
  /*  9. Visibility change abort                                       */
  /* 10. Document-level touch locks                                    */
  /* ---------------------------------------------------------------- */

  _getContainer() {
    return this.shadowRoot?.querySelector(".container");
  }

  /** Extract X coordinate from pointer or touch event (iOS fallback). */
  _getEventX(ev) {
    if (ev.clientX !== undefined && ev.clientX !== 0) return ev.clientX;
    if (ev.changedTouches?.[0]) return ev.changedTouches[0].clientX;
    if (ev.touches?.[0]) return ev.touches[0].clientX;
    return ev.clientX || 0;
  }

  /** Frame-based bounding rect cache to avoid layout thrashing. */
  _getSliderRect() {
    const frameId = this._sliderFrameId || 0;
    if (this._sliderRectCache && this._sliderRectCacheFrame === frameId) {
      return this._sliderRectCache;
    }
    const rect = this._getContainer()?.getBoundingClientRect();
    this._sliderRectCache = rect;
    this._sliderRectCacheFrame = frameId;
    if (!this._sliderFrameRaf) {
      this._sliderFrameRaf = requestAnimationFrame(() => {
        this._sliderFrameId = (this._sliderFrameId || 0) + 1;
        this._sliderFrameRaf = null;
      });
    }
    return rect;
  }

  _pctFromPointer(ev) {
    const rect = this._getSliderRect();
    if (!rect) return 0;
    const x = this._getEventX(ev);
    return Math.max(0, Math.min(100, ((x - rect.left) / rect.width) * 100));
  }

  _updateFillVisual(pct) {
    const fill = this.shadowRoot?.querySelector(".fill");
    if (fill) fill.style.width = `${pct}%`;
  }

  _onPointerDown(ev) {
    if (ev.button && ev.button !== 0) return;
    if (!ev.isPrimary) return; // Ignore secondary touches (pinch)

    // Don't start drag on sub-buttons or icons
    if (ev.target.closest("button, .sub-btn, .sub-m3")) return;

    // Sidebar edge-swipe protection (HA mobile sidebar)
    if (ev.pointerType === "touch" && ev.clientX <= 30) return;
    // Home-indicator protection: a touch that starts on the bottom edge is
    // the iOS/Android swipe that closes or switches the app, not a tap.
    if (ev.pointerType === "touch" && window.innerHeight - ev.clientY <= 24) return;

    this._startX = ev.clientX;
    this._startY = ev.clientY;
    this._dragging = false;
    this._scrollIntent = false;
    this._pointerId = ev.pointerId;
    this._sliderRectCache = null;

    // Detect immediate drag vs long-press vs scroll
    this._onEarlyMoveRef = this._onEarlyMove.bind(this);
    window.addEventListener("pointermove", this._onEarlyMoveRef);

    this._longPressTimer = setTimeout(() => {
      this._longPressTimer = null;
      if (!this._scrollIntent) this._startDrag(ev);
    }, 200);

    this._onUpRef = this._onPointerUp.bind(this);
    window.addEventListener("pointerup", this._onUpRef);
    window.addEventListener("pointercancel", this._onUpRef);
  }

  /** Fires during the 200ms detection phase before drag starts. */
  _onEarlyMove(ev) {
    if (this._dragging || this._scrollIntent) return;
    const dx = Math.abs(ev.clientX - this._startX);
    const dy = Math.abs(ev.clientY - this._startY);

    // Secondary axis dominance → scroll intent, abort slider
    if (dy > 10 && dy > dx + 4) {
      this._scrollIntent = true;
      this._pressController.release();
      this._abortSlider();
      return;
    }

    // Horizontal movement >6px with dominance → quick-slide
    if (dx > 6 && dx >= dy) {
      clearTimeout(this._longPressTimer);
      this._longPressTimer = null;
      this._startDrag(ev);
    }
  }

  _startDrag(ev) {
    if (this._dragging) return;
    this._dragging = true;
    this._pressController.release();
    this._dragStartTime = Date.now();
    this._sliderRectCache = null;

    // Remove early detection listener
    if (this._onEarlyMoveRef) {
      window.removeEventListener("pointermove", this._onEarlyMoveRef);
      this._onEarlyMoveRef = null;
    }

    // Capture pointer for reliable tracking
    const container = this._getContainer();
    try {
      container?.setPointerCapture(this._pointerId);
    } catch (_) {}

    // Disable CSS transitions + lock touch actions
    container?.classList.add("is-dragging");

    // Document-level touch lock to prevent scroll breakthrough
    document.documentElement.style.setProperty("touch-action", "none");
    document.documentElement.style.setProperty("overscroll-behavior", "contain");

    // Attach drag move listener to both element and window (iOS reliability)
    this._onDragMoveRef = this._onDragMove.bind(this);
    window.addEventListener("pointermove", this._onDragMoveRef);
    if (container) {
      container.addEventListener("touchmove", this._preventTouch, { passive: false });
    }

    // Listen for visibility changes (tab switch during drag)
    this._onVisibilityRef = () => {
      if (document.hidden) this._cleanupSlider();
    };
    document.addEventListener("visibilitychange", this._onVisibilityRef);

    // Apply initial position
    const pct = this._pctFromPointer(ev);
    this._updateFillVisual(pct);
    this._throttledSetValue(pct);
  }

  _preventTouch(ev) {
    ev.preventDefault();
  }

  _onDragMove(ev) {
    if (ev.pointerType === "touch") ev.preventDefault();
    const pct = this._pctFromPointer(ev);
    this._updateFillVisual(pct);
    this._throttledSetValue(pct);
  }

  _onPointerUp(ev) {
    if (this._startX == null) return;

    // iOS workaround: ignore spurious pointercancel within 150ms of drag start
    // — but arm a fallback so a REAL cancel (no pointerup ever follows) still
    // releases the drag and the page scroll-lock.
    if (ev.type === "pointercancel" && this._dragStartTime) {
      if (Date.now() - this._dragStartTime < 150) {
        clearTimeout(this._graceTimer);
        this._graceTimer = setTimeout(() => this._cleanupSlider(), 400);
        return;
      }
    }
    clearTimeout(this._graceTimer);

    if (this._dragging) {
      const pct = this._pctFromPointer(ev);
      this._updateFillVisual(pct);
      this._setSliderValue(pct);
      this._fireHaptic("light");
    } else if (!this._scrollIntent && ev.type === "pointerup" && !document.hidden) {
      // Only a real lift is a tap. A pointercancel without a drag means the
      // system took the touch over (the swipe that closes the app), and a
      // hidden page means the app went away under the finger: neither may
      // toggle the light.
      this._handleTap();
    }

    this._cleanupSlider();
  }

  _abortSlider() {
    clearTimeout(this._longPressTimer);
    this._longPressTimer = null;
    if (this._onEarlyMoveRef) {
      window.removeEventListener("pointermove", this._onEarlyMoveRef);
      this._onEarlyMoveRef = null;
    }
  }

  _cleanupSlider() {
    clearTimeout(this._graceTimer);
    this._abortSlider();
    this._startX = null;
    this._dragging = false;
    this._scrollIntent = false;
    this._dragStartTime = null;
    this._sliderRectCache = null;

    // Flush pending throttled call
    if (this._throttleTimeout) {
      clearTimeout(this._throttleTimeout);
      this._throttleTimeout = null;
    }

    const container = this._getContainer();

    // Re-enable CSS transitions + remove touch locks
    container?.classList.remove("is-dragging");
    document.documentElement.style.removeProperty("touch-action");
    document.documentElement.style.removeProperty("overscroll-behavior");

    // Remove touchmove prevention
    if (container) {
      container.removeEventListener("touchmove", this._preventTouch);
    }

    // Release pointer
    try {
      container?.releasePointerCapture(this._pointerId);
    } catch (_) {}

    // Remove visibility listener
    if (this._onVisibilityRef) {
      document.removeEventListener("visibilitychange", this._onVisibilityRef);
      this._onVisibilityRef = null;
    }

    if (this._onDragMoveRef) {
      window.removeEventListener("pointermove", this._onDragMoveRef);
      this._onDragMoveRef = null;
    }
    if (this._onUpRef) {
      window.removeEventListener("pointerup", this._onUpRef);
      window.removeEventListener("pointercancel", this._onUpRef);
      this._onUpRef = null;
    }
  }

  /* ---- Leading+trailing throttle for service calls (200ms) ------ */

  _throttledSetValue(pct) {
    const now = Date.now();
    this._lastSliderArgs = pct;

    if (this._throttleTimeout) return; // Already scheduled, just update queued value

    const elapsed = now - (this._lastSliderCall || 0);
    if (elapsed >= 200) {
      this._lastSliderCall = now;
      this._setSliderValue(pct);
    } else {
      this._throttleTimeout = setTimeout(() => {
        this._throttleTimeout = null;
        this._lastSliderCall = Date.now();
        this._setSliderValue(this._lastSliderArgs);
      }, 200);
    }
  }

  /* ---- Slider value dispatch ------------------------------------ */

  _setSliderValue(pct) {
    if (!this.hass) return;
    const entityId = this.config.entity;

    if (this._domain === "light") {
      // Clamp minimum to 1% unless slider_turn_off is enabled
      let adjustedPct = pct;
      if (!this.config.slider_turn_off && adjustedPct < 1) {
        adjustedPct = 1;
      }

      const brightness = Math.round((adjustedPct / 100) * 255);
      if (brightness <= 3 && this.config.slider_turn_off) {
        this._callService("light", "turn_off", {
          entity_id: entityId,
        });
      } else {
        this._callService("light", "turn_on", {
          entity_id: entityId,
          brightness: Math.max(brightness, 1),
        });
      }
      return;
    }

    if (this._domain === "cover") {
      this._callService("cover", "set_cover_position", {
        entity_id: entityId,
        position: Math.max(0, Math.min(100, Math.round(pct))),
      });
      return;
    }
  }

  /* ---- Sub-button click handler --------------------------------- */

  /** "rich" once any sub-button is drawn with Materia's own button (wider gaps). */
  _subButtonsClass(subButtons) {
    return subButtons.every(isPlainSubButton) ? "" : "rich";
  }

  /** One sub-button entry: the plain icon button, or Materia buttons (sub-buttons.js). */
  _renderSubButton(btn) {
    if (isPlainSubButton(btn)) {
      return html`
        <button class="sub-btn" data-own-press title=${btn.name || ""} aria-label=${btn.name || this.hass?.states?.[btn.entity]?.attributes?.friendly_name || nothing} @click=${(ev) => this._handleSubButton(btn, ev)}>
          <ha-icon .icon=${btn.icon}></ha-icon>
        </button>
      `;
    }
    const active = this._isActive && !this._isTonal && !this._isUnavailable?.(this._stateObj);
    return html`<span
      class="sub-m3 ${active ? "active" : ""}"
      data-own-press
      style=${active ? `--mx-tile-fg:${this._getTextColor()};--mx-tile-bg:${this._getContainerBg()};` : ""}
      @click=${(ev) => ev.stopPropagation()}
    >
      ${subButtonConfigs(btn, this.config.entity).filter(drawable).map(
        (cfg) => html`<materia-button class=${cfg.wide ? (cfg.label ? "joined" : "joined icon") : ""} .hass=${this.hass} .config=${cfg}></materia-button>`
      )}
    </span>`;
  }

  _handleSubButton(btn, ev) {
    ev.stopPropagation();
    this._handleAction(btn.tap_action);
  }

  /* ---- Tap handler ---------------------------------------------- */

  _handleTap() {
    if (this.config.tap_action) {
      this._handleAction(this.config.tap_action);
    } else if (this.config.entity) {
      this._callService("homeassistant", "toggle", {
        entity_id: this.config.entity,
      });
    }
  }

  get _hasAction() {
    const { tap_action: tap, entity } = this.config;
    return tap ? (tap.action ?? "none") !== "none" : !!entity;
  }

  /** Enter and Space work as a tap. A sub-button handles its own keys. */
  _onKey = pressKey(() => this._handleTap());

  /** On a card that is a slider, the arrows, Home and End also set the level. */
  _onSliderKey(ev) {
    this._onKey(ev);
    if (ev.target !== ev.currentTarget) return;
    const now = this._keyLevel ?? this._fillPercent;
    const step = { ArrowRight: 5, ArrowUp: 5, ArrowLeft: -5, ArrowDown: -5, Home: -100, End: 100 }[ev.key];
    if (!step) return;
    ev.preventDefault();
    this._keyLevel = Math.max(0, Math.min(100, now + step));
    // The device answers late: the next press counts from the chosen level.
    clearTimeout(this._keyTimer);
    this._keyTimer = setTimeout(() => (this._keyLevel = null), 1500);
    this._updateFillVisual(this._keyLevel);
    this._throttledSetValue(this._keyLevel);
  }

  /** What a screen reader and the keyboard need of the face of the card. */
  _faceRole(showSlider, level, text) {
    if (showSlider) return { role: "slider", tab: "0", name: this._name || nothing, now: level, min: 0, max: 100, text: text || nothing, key: this._onSliderKey };
    const none = { name: nothing, now: nothing, min: nothing, max: nothing, text: nothing };
    return this._hasAction ? { ...none, role: "button", tab: "0", key: this._onKey } : { ...none, role: nothing, tab: nothing, key: undefined };
  }

  /* ---- Render --------------------------------------------------- */

  render() {
    if (!this.config || !this.hass) return html``;
    if (this.config.variant === "weather") return html`<materia-card-weather .hass=${this.hass} .config=${this.config}></materia-card-weather>`;

    const stateObj = this._stateObj;
    const unavailable = this.config.entity ? this._isUnavailable(stateObj) : false;
    const isActive = !unavailable && this._isActive;
    const isTonal = this._isTonal;
    const showSlider = !unavailable && this._showSlider;
    const subButtons = unavailable ? [] : this._subButtons;

    const containerBg = this._getContainerBg();
    const textColor = this._getTextColor();
    const iconColor = this._getIconColor(textColor, unavailable);

    // Fill reflects the live level (cover position / light brightness), which is
    // already 0 when closed/off — do NOT gate it on _isActive, or a cover stuck
    // in the transient "opening"/"closing" state would snap the bar to 0 while
    // its position is still changing live.
    const fillPct = showSlider ? this._fillPercent : 0;
    const sliderColor =
      this._domainConfig.sliderColor || this._domainConfig.colorActive;

    const icon = this._icon;
    // Primary art over the fallback as TWO background layers, not one — same
    // trick materia-media uses (see src/elements/media/index.js). A CSS
    // background has no error event, so this is the only way to recover from
    // a URL that resolves but 404s or fails to decode: layers paint in
    // order, and a layer that fails to decode just reveals the one behind it.
    // Empty layers (nothing set, or a template that resolved to nothing) is
    // the common case and renders the icon exactly as before.
    const image = this._image;
    const fb = this.config.fallback_image;
    const layers = [image, fb && fb !== image ? fb : null]
      .filter(Boolean)
      .map((u) => `url('${u}')`)
      .join(", ");
    const energy = this._isEnergy;
    const flow = energy ? energyFlow(this.hass, this.config) : null;
    const stateDisplay = energy ? "" : unavailable ? t("unavailable", this.hass) : this._stateDisplay;

    // Optionally merge the subtitle into the state line ("State · Subtitle")
    // instead of stacking it on its own row above the state.
    // Without its entity, the subtitle can be out of date.
    const subtitle = unavailable ? "" : this._subtitle || (energy ? (flow ? this._energyText(flow) : t("unavailable", this.hass)) : "");
    const inlineSubtitle = this.config.subtitle_inline !== false;
    const stateLine =
      inlineSubtitle && subtitle
        ? stateDisplay
          ? subtitle === BLANK ? stateDisplay : `${stateDisplay} · ${subtitle}`
          : subtitle
        : stateDisplay;
    const face = this._faceRole(showSlider, fillPct, stateLine);
    const unfolds = this._ownCards.length > 0;
    const opens = this._hasNavigateAction && !unfolds;

    return html`
      <ha-card class=${unfolds ? "unfold-head" : ""} style=${unfolds ? `--unfold-bg:${containerBg};color:${textColor};` : nothing}>
        <div
          class="container ${unfolds ? "unfold-main" : ""} ${showSlider || this._hasAction ? "tap" : ""} ${this.config.grid_options?.rows === 1 ? "one-row" : ""} ${unavailable ? "unavailable" : ""} ${opens ? "opens" : ""} ${showSlider ? "slider-active" : ""} ${[NEUTRAL, "transparent"].includes(containerBg) && /--(primary-text-color|md-sys-color-on-surface)\)/.test(textColor) ? "neutral" : ""}"
          style="background-color: ${containerBg}; color: ${textColor};"
          @pointerdown=${showSlider ? this._onPointerDown : undefined}
          role=${face.role}
          tabindex=${face.tab}
          aria-label=${face.name}
          aria-valuemin=${face.min}
          aria-valuemax=${face.max}
          aria-valuenow=${face.now}
          aria-valuetext=${face.text}
          @click=${showSlider ? undefined : () => this._handleTap()}
          @keydown=${face.key}
        >
          ${showSlider
            ? html`
                <div
                  class="fill"
                  style="width: ${fillPct}%; background-color: ${sliderColor}; opacity: 1;"
                ></div>
              `
            : ""}

          <div class="icon-container">
            ${layers
              ? html`<div class="thumb-wrap">
                  ${icon
                    ? html`<ha-icon class="thumb-fallback" .icon=${icon} style="color: ${iconColor};"></ha-icon>`
                    : html`<ha-state-icon class="thumb-fallback" .hass=${this.hass} .stateObj=${stateObj} style="color: ${iconColor};"></ha-state-icon>`}
                  <div class="thumb" style="background-image: ${layers};"></div>
                </div>`
              : icon
                ? html`<ha-icon .icon=${icon} style="color: ${iconColor};"></ha-icon>`
                : html`<ha-state-icon
                    .hass=${this.hass}
                    .stateObj=${stateObj}
                    style="color: ${iconColor};"
                  ></ha-state-icon>`}
          </div>

          <div class="name-container">
            ${flow
              ? html`<div class="name-line">
                  <div class="name">${this._name}</div>
                  <div class="value">${this._energyValue(flow.grid)}</div>
                </div>`
              : html`<div class="name">${this._name}</div>`}
            ${!inlineSubtitle && subtitle
              ? html`<div class="subtitle">${subtitle}</div>`
              : ""}
            ${stateLine
              ? html`<div class="state">${stateLine}</div>`
              : ""}
            ${energy ? this._renderGridBar(flow) : nothing}
          </div>

          ${opens
            ? html`<ha-icon class="chevron" icon="mdi:chevron-right"></ha-icon>`
            : ""}

          ${subButtons.length
            ? html`
                <div class="sub-buttons ${this._subButtonsClass(subButtons)}">
                  ${subButtons.map((btn) => this._renderSubButton(btn))}
                </div>
              `
            : nothing}
        </div>
        ${unfolds ? unfoldButton({ open: this._expanded, name: this._name, hass: this.hass, onClick: this._toggleExpand }) : nothing}
      </ha-card>
      ${unfolds
        ? html`<div class="collapsible ${this._expanded ? "expanded" : ""}" ?inert=${!this._expanded}>
            <div class="collapsible-inner">
              <div class="unfold-body" style="grid-template-columns:repeat(${Number(this.config.columns) || 2},minmax(0,1fr))">${this._childCards}</div>
            </div>
          </div>`
        : nothing}
    `;
  }

  /* ---- Card sizing ---------------------------------------------- */

  getGridOptions() {
    return { columns: 12, rows: this.config && this._ownCards.length ? "auto" : 1.5 };
  }

  getCardSize() {
    return this._expanded ? 3 + this._ownCards.length : 2;
  }

  /* ---- Styles --------------------------------------------------- */

  static styles = [
    hostStyles,
    motionTokens,
    haCardReset,
    unavailableStyles,
    rowCardStyles,
    fillBarStyles,
    styles,
    unfoldStyles,
  ];
}

/* ------------------------------------------------------------------ */
/*  Registration                                                      */
/* ------------------------------------------------------------------ */

customElements.define("materia-card", MateriaCard);

window.customCards = window.customCards || [];
window.customCards.push({
  type: "materia-card",
  name: "Materia Card",
  description: "Universal entity card. Auto-detects lights, covers, devices, locks, and scenes.",
  preview: true,
});
