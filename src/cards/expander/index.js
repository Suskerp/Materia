import { LitElement, html, svg, nothing } from "lit";
import { ActionMixin, BLANK } from "../../utils/action-handler.js";
import { RulesMixin } from "../../utils/rules.js";
import { DisabledMixin, disabledConditionStyles } from "../../utils/conditions.js";
import { updateCards } from "../../utils/child-cards.js";
import { EditedCard } from "../../utils/edited-card.js";
import { t } from "../../utils/i18n.js";
import { styles } from "./styles.js";
import { loadEditors } from "../../utils/load-editors.js";
import { PressController } from "../../utils/press.js";
import { motionTiming } from "../../utils/motion.js";
import { followFold } from "../../utils/follow-fold.js";
import { glideTime, progressRing, progressValue } from "../../utils/progress-ring.js";

/**
 * Disclosure container (materia-expander): a materia-switch row that opens.
 *
 * Design 18a — an automation row shows its ONE important control inline (the
 * M3 switch: is this automation on?) and puts everything else behind a door:
 * preset chips, a read-only summary, a link to the detail page. A column of
 * these reads as a list of automations, not a wall of settings, and the header
 * is metrically identical to materia-switch (same stylesheet) so the two mix
 * in one column without a single pixel of drift.
 *
 * `entity` is OPTIONAL — with one, the header wears a switch and its state
 * drives the row's tone; without one it is a plain titled drawer (a section
 * header that folds). name, icon, secondary, color, color_on, switch_color and
 * switch_color_on behave exactly as materia-switch's, secondary and the colors
 * templatable, and so is icon. size: large makes the header as tall as a
 * materia-card, for a drawer between navigation rows. progress (a percentage:
 * sensor, number or template) draws a ring around the icon, in progress_color.
 * flat: true drops the chrome for nesting.
 *
 * Tapping the header toggles the door; tapping the switch toggles the entity
 * and stops there (a thumb aiming at the switch must never also open the row).
 *
 * Children are built ONCE and kept as element references, so folding the row
 * shut and open again neither rebuilds a card nor loses its internal state,
 * and hass keeps flowing to them while they are out of the DOM.
 */
class MateriaExpander extends DisabledMixin(RulesMixin(ActionMixin(LitElement))) {
  /** Holds the pressed shape on touch (see utils/press.js). */
  _pressController = new PressController(this, ".switch-target");
  static properties = {
    hass: { attribute: false },
    config: { state: true },
    _open: { state: true },
    /** Set by HA on the card in the editor's preview. */
    preview: { type: Boolean },
    _cards: { state: true },
    _resolvedName: { state: true },
    _resolvedIcon: { state: true },
    _resolvedSecondary: { state: true },
    _resolvedColor: { state: true },
    _resolvedColorOn: { state: true },
    _resolvedSwitchColor: { state: true },
    _resolvedSwitchColorOn: { state: true },
    _resolvedProgress: { state: true },
    _resolvedProgressColor: { state: true },
  };

  static styles = [styles, disabledConditionStyles];

  static async getConfigElement() {
    await loadEditors();
    return document.createElement("materia-expander-editor");
  }

  static getStubConfig(hass) {
    const ids = Object.keys(hass?.states || {});
    const entity = ids.find((e) => /^(automation|switch|input_boolean)\./.test(e));
    // The chevron only shows with a card inside. Without it, the example looks like a switch.
    const inside = ids.find((e) => e.startsWith("light.")) ?? ids.find((e) => e.startsWith("sensor.")) ?? entity;
    const cards = inside ? [{ type: "tile", entity: inside }] : [];
    return entity ? { entity, cards } : { name: t("stub_details", hass), cards };
  }

  setConfig(config) {
    if (!config.entity && !config.name) {
      throw new Error("Materia Expander: name is required when there is no entity");
    }
    this.config = config;
    // Initial state is config, not a reset: HA re-runs setConfig on every
    // editor keystroke, and slamming the door on each one would be unusable.
    // Left unset until the user taps: _isOpen falls back to `expanded`, or to
    // open in the editor's preview, which HA rebuilds on every change.
    const sig = JSON.stringify(config.cards || []);
    if (this.__cardsSig !== sig) {
      this.__cardsSig = sig;
      this._buildCards();
    }
  }

  _cardConfigs() {
    return Array.isArray(this.config?.cards) ? this.config.cards : [];
  }

  _edited = new EditedCard(this, () => (this._cards ?? []).map((el, i) => [el, ["cards", i]]), "_open");

  /** For EditedCard: the number of cards changed in the editor. */
  _showCards() {
    this._open = true;
  }

  _buildCards() {
    const sig = this.__cardsSig;
    const configs = this._cardConfigs();
    if (!configs.length) this._cards = null;
    else
      updateCards(this, this._cards, configs, (els) => {
        // A later setConfig can be ready first.
        if (this.__cardsSig === sig) this._cards = els;
      });
  }

  /** True when the body should show: it has cards and the row is open (or
   *  always open). Cards still being built do not count as a close. */
  get _bodyOpen() {
    return this._cardConfigs().length > 0 && (this._isOpen || this._alwaysOpen);
  }

  /* THE FOLD. The body is mounted while open AND while it folds away, so the
     close can animate; once folded it leaves the DOM again (the cards keep
     their state and their hass, see the header). _mounted: in the DOM;
     _unfolded: at full height. Opening mounts it folded and unfolds it on the
     next update, so the grid-template-rows transition has a start to run from. */
  willUpdate(changed) {
    super.willUpdate?.(changed);
    this._trackProgress();
    const open = this._bodyOpen;
    if (open && !this._mounted) {
      this._mounted = true;
      // The first paint, or a body that never folds, lands open: nothing to animate.
      this._unfolded = !this.hasUpdated || this._alwaysOpen;
    } else if (open) {
      clearTimeout(this._foldTimer);
    } else if (this._mounted && this._unfolded) {
      this._unfolded = false;
      clearTimeout(this._foldTimer);
      this._foldTimer = setTimeout(() => {
        if (this._bodyOpen) return;
        this._mounted = false;
        this.requestUpdate();
      }, motionTiming("standard-default-spatial").duration);
    }
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    clearTimeout(this._foldTimer);
    // A fold cut short by leaving the page finishes at once.
    if (!this._unfolded) this._mounted = false;
  }

  /** The cards are not in the DOM while the row is closed. */
  get _needsEveryHass() {
    return !!this._cards;
  }

  updated(changed) {
    super.updated?.(changed);
    if (this._mounted && !this._unfolded && this._bodyOpen) {
      // Commit the folded start before unfolding, or there is nothing to transition from.
      this.renderRoot.querySelector(".fold")?.getBoundingClientRect();
      this._unfolded = true;
      this.requestUpdate();
    }
    // Only a tap scrolls the page, not a row that starts open.
    if (changed.has("_open")) {
      this._stopFollow?.();
      this._stopFollow = this._open && !changed.has("config") ? followFold(this) : null;
    }
    if (changed.has("hass") && this.hass) {
      // name went through raw while secondary was resolved, so a templated
      // name printed literal Jinja on the dashboard. The inconsistency was the
      // bug, not the template.
      this._resolveField("name", "_resolvedName");
      this._resolveField("icon", "_resolvedIcon");
      this._resolveField("secondary", "_resolvedSecondary");
      this._resolveField("color", "_resolvedColor");
      this._resolveField("color_on", "_resolvedColorOn");
      this._resolveField("switch_color", "_resolvedSwitchColor");
      this._resolveField("switch_color_on", "_resolvedSwitchColorOn");
      this._resolveField("progress", "_resolvedProgress");
      this._resolveField("progress_color", "_resolvedProgressColor");
      // Children are fed even while collapsed, so opening the row never
      // reveals a card showing yesterday's state for a frame.
      if (this._cards) for (const el of this._cards) el.hass = this.hass;
    }
  }

  get _stateObj() {
    return this.config?.entity ? this.hass?.states[this.config.entity] : null;
  }

  get _on() {
    return this._stateObj?.state === "on";
  }

  /** Open or closed. The first rule that applies decides:
   *  - a card inside is open in the editor: open
   *  - the user tapped: what the user chose
   *  - `expanded: true`: open
   *  - in the editor's preview: open */
  get _isOpen() {
    return this._edited.path[0] === "cards" || (this._open ?? (this.config?.expanded === true || this.preview === true));
  }

  /** `collapsible: false`: a grouped card whose cards always show (no chevron, no fold). */
  get _alwaysOpen() {
    return this.config?.collapsible === false;
  }

  /** 0..1, or null for no ring. `progress` is a percentage: a sensor, a number or a template. */
  get _progress() {
    const raw = this.config?.progress;
    if (this._isTemplate(raw)) return progressValue(this._resolvedProgress);
    return progressValue(this.hass?.states[raw]?.state ?? raw);
  }

  /** Times the steps of the progress, so the ring can glide from one to the next. */
  _trackProgress() {
    const p = this._progress;
    const last = this._lastProgress;
    if (p === (last?.p ?? null)) return;
    const at = performance.now();
    this._glide = p === null || !last ? null : glideTime(last.p, p, at - last.at);
    this._lastProgress = p === null ? null : { p, at };
  }

  _renderRing(p) {
    const ring = progressRing(p);
    return html`<svg class="ring" viewBox="0 0 48 48" aria-hidden="true"
      style=${this._glide ? `--exp-glide:${this._glide}ms linear` : ""}>
      ${ring.track
        ? svg`<path class="ring-track" pathLength="360" d=${ring.circle}
            stroke-dasharray=${ring.track.dash} stroke-dashoffset=${ring.track.offset}></path>`
        : nothing}
      <path class="ring-active ${ring.waving ? "waving" : ""}" pathLength="360" d=${ring.path}
        stroke-dasharray=${ring.active}></path>
    </svg>`;
  }

  _toggleOpen() {
    if (!this._cardConfigs().length || this._alwaysOpen) return;
    this._open = !this._isOpen;
    this._fireHaptic("light");
  }

  _toggleEntity(ev) {
    // The switch is its own target: toggling must not also work the door.
    ev.stopPropagation();
    this._handleAction(this.config.tap_action || { action: "toggle", entity: this.config.entity });
    this._fireHaptic("light");
  }

  render() {
    if (!this.hass || !this.config) return html``;
    const hasEntity = !!this.config.entity;
    const st = this._stateObj;
    if (hasEntity && !st) {
      return html`<ha-card class="row exp off">
        <div class="head">
          <div class="r-text">
            <span class="r-name">${t("entity_not_found_with_id", this.hass, { entity: this.config.entity })}</span>
          </div>
        </div>
      </ha-card>`;
    }

    const on = hasEntity && this._on;
    const unavailable = hasEntity && this._isUnavailable(st);
    const name = this._templatePending("name", "_resolvedName") ? BLANK :
      (this._isTemplate(this.config.name) ? this._resolvedName : this.config.name) ||
      st?.attributes.friendly_name ||
      this.config.entity;
    const icon = this._templatePending("icon", "_resolvedIcon") ? "" :
      (this._isTemplate(this.config.icon) ? this._resolvedIcon : this.config.icon) ||
      st?.attributes.icon ||
      (hasEntity ? (on ? "mdi:toggle-switch" : "mdi:toggle-switch-off-outline") : "m3of:tune");
    const secondary = this.config.secondary
      ? this._templatePending("secondary", "_resolvedSecondary")
        ? BLANK
        : this._isTemplate(this.config.secondary)
          ? this._resolvedSecondary
          : this.config.secondary
      : st
        ? (this.hass.formatEntityState?.(st) ?? st.state)
        : "";
    const bg = this._isTemplate(this.config.color) ? (this._resolvedColor || "").trim() : this.config.color;
    const fg = this._isTemplate(this.config.color_on) ? (this._resolvedColorOn || "").trim() : this.config.color_on;
    const track = this._isTemplate(this.config.switch_color)
      ? (this._resolvedSwitchColor || "").trim()
      : this.config.switch_color;
    const thumb = this._isTemplate(this.config.switch_color_on)
      ? (this._resolvedSwitchColorOn || "").trim()
      : this.config.switch_color_on;

    const showSwitch = hasEntity && this.config.show_switch !== false;
    // Only a row with a switch shows on/off tones. Without one it is a plain
    // drawer in the card colour, like the navigation rows beside it.
    const tone = showSwitch ? (on ? "on" : "off") : "plain";
    const hasBody = this._cardConfigs().length > 0;
    const open = hasBody && (this._isOpen || this._alwaysOpen);
    const foldable = hasBody && !this._alwaysOpen;
    const progress = this._progress;
    const accent = this._isTemplate(this.config.progress_color)
      ? (this._resolvedProgressColor || "").trim()
      : this.config.progress_color;
    const label = progress === null
      ? name
      : `${name}, ${new Intl.NumberFormat(this.hass.locale?.language || this.hass.language, { style: "percent" }).format(progress)}`;

    return html`
      <ha-card
        class="row exp ${tone} ${open ? "open" : ""} ${bg ? "colored" : ""} ${fg || (bg && bg !== "transparent") ? "" : "quiet"} ${progress === null ? "" : "has-progress"} ${this.config.flat ? "flat" : ""} ${this.config.size === "large" ? "large" : ""} ${unavailable ? "unavailable" : ""}"
        style="${bg ? `background:${bg};` : ""}${fg ? `color:${fg};` : ""}${accent ? `--exp-progress:${accent};` : ""}"
      >
        <div class="head">
          <button
            type="button"
            class="disclosure"
            aria-expanded=${foldable ? (open ? "true" : "false") : nothing}
            aria-label=${foldable ? `${label}: ${t(open ? "expander_collapse" : "expander_expand", this.hass)}` : label}
            aria-describedby=${secondary ? "second" : nothing}
            ?disabled=${!foldable}
            @click=${this._toggleOpen}
          >
            <span class="lead">
              ${progress === null ? nothing : this._renderRing(progress)}
              <ha-icon class="r-icon" .icon=${icon}></ha-icon>
            </span>
            <span class="r-text">
              <span class="r-name">${name}</span>
              ${secondary ? html`<span class="r-sub" id="second">${secondary}</span>` : ""}
            </span>
            ${foldable ? html`<ha-icon class="chev" .icon=${"mdi:chevron-down"}></ha-icon>` : nothing}
          </button>
          ${showSwitch && foldable ? html`<span class="split" aria-hidden="true"></span>` : nothing}
          ${showSwitch
            ? html`<button
                type="button"
                class="switch-target"
                role="switch"
                aria-checked=${on ? "true" : "false"}
                aria-label=${name}
                @click=${this._toggleEntity}
              ><span
                  class="m3-switch ${on ? "on" : ""}"
                  style="${track ? `--ms-track:${track};` : ""}${thumb ? `--ms-thumb:${thumb};` : ""}"
                ><i></i></span></button>`
            : nothing}
        </div>
        ${this._mounted && this._cards
          ? html`<div
              class="fold ${this._unfolded ? "open" : ""}"
              ?inert=${!this._unfolded}
              aria-hidden=${this._unfolded ? "false" : "true"}
            >
              <div class="fold-inner">
                <div class="body">
                  <div class="sep"></div>
                  ${this._cards}
                </div>
              </div>
            </div>`
          : nothing}
      </ha-card>
    `;
  }

  getGridOptions() {
    return { columns: 12, rows: "auto" };
  }

  getCardSize() {
    return this._isOpen && this._cards ? 1 + this._cards.length : 1;
  }
}

customElements.define("materia-expander", MateriaExpander);

window.customCards = window.customCards || [];
window.customCards.push({
  type: "materia-expander",
  name: "Materia Expander",
  description: "Switch row that opens — the one control that matters stays inline, everything else lives behind the chevron.",
  preview: true,
});
