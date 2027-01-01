import { LitElement, html, nothing } from "lit";
import { t } from "../../utils/i18n.js";
import { ActionMixin } from "../../utils/action-handler.js";
import { DisabledMixin, disabledConditionStyles } from "../../utils/conditions.js";
import { PressController } from "../../utils/press.js";
import { unavailableStyles } from "../../styles/card-styles.js";
import { MOTION } from "../../utils/motion.js";
import { styles, PRESETS, SIZES } from "./styles.js";
import { OverflowController, outerCorners, overflowStyles, sizer, walk } from "../../utils/overflow.js";
import { isSplitButton } from "./kind.js";
import { SheetOpenerMixin } from "../../primitives/sheet.js";
import {
  MEDIA_GROUPS,
  MediaGroupMixin,
  mediaGroupStyles,
  renderToolbar,
  renderTransport,
} from "./media-groups.js";
import "../button/index.js";
import "../split-button/index.js";
import { selectCall } from "../../utils/entity-options.js";
import { loadEditors } from "../../utils/load-editors.js";
import { entityIcon } from "../../utils/entity-icon.js";

/**
 * M3 button group. The spec describes ONE component with two configurations,
 * so both live here behind `group`:
 *
 *   connected (default) — buttons joined with 2dp seams into a segmented
 *                control, driven by an entity's state/attribute. Configured
 *                with `options`.
 *   standard  — buttons spaced in a row, each with its own action and variant;
 *                entries with `options` render as split buttons. Configured
 *                with `buttons`.
 *
 *   transport — prev / play-pause / next of a media player (media-groups.js).
 *   toolbar   — shuffle / repeat / volume / custom buttons of a media player
 *               as a connected group on its own container (media-groups.js).
 *
 * `group` defaults to `connected` so every existing config keeps working, and
 * the old `materia-icon-row` type forwards here as `group: standard`.
 *
 * Note `variant` is the SURFACE style (filled/tonal) — it predates this merge,
 * which is why the configuration axis is `group` and not `variant`.
 */
export class MateriaButtonGroup extends MediaGroupMixin(SheetOpenerMixin(DisabledMixin(ActionMixin(LitElement)))) {
  /** Standard group: marks the pressed button (held briefly after a quick tap) so it can widen. */
  _rowPress = new PressController(this, ".row > materia-button, .row > materia-split-button");

  _overflow = new OverflowController(this);

  static properties = {
    hass: { attribute: false },
    config: { state: true },
    preview: { type: Boolean },
    /** UNCONTROLLED mode. With no `entity` in config the group has nothing to
     *  read, so it keeps its own selection and reports it as `option-selected`
     *  instead. That is what lets a card compose a real M3 button group for
     *  state it owns itself — a picker's tabs, a mocked control — rather than
     *  hand-rolling a lookalike row that then drifts from this element's
     *  shape, sizes and motion. `value` seeds it; the group owns it after. */
    value: { type: String },
    _localValue: { state: true },
    _optimisticValue: { state: true },
    _optimisticEntities: { state: true },
    _optimisticActive: { state: true },
    _resolvedColorActive: { state: true },
    _resolvedColorOnActive: { state: true },
  };

  static async getConfigElement() {
    await loadEditors();
    return document.createElement("materia-button-group-editor");
  }

  static getStubConfig(hass) {
    const entity = Object.keys(hass?.states || {}).find(e => e.startsWith("input_select.") || e.startsWith("select.")) || "";
    // Without options, the group shows the options of the entity.
    if (entity) return { entity };
    return { options: [1, 2].map((n) => ({ label: t("stub_option", hass, { n }), value: String(n) })) };
  }

  static styles = [unavailableStyles, styles, overflowStyles, mediaGroupStyles, disabledConditionStyles];

  setConfig(config) {
    if (MEDIA_GROUPS.has(config.group)) {
      // The media groups size themselves (transport: the tuned 88 px row,
      // toolbar: 52 px buttons); an explicit `size` still wins for transport.
      if (!config.entity) throw new Error("entity is required");
      this.config = { ...config };
      return;
    }
    this.config = {
      size: "m",
      ...config,
    };
  }

  get _resolvedOptions() {
    if (this.config.options?.length) return this.config.options;
    const stateObj = this.hass?.states[this.config.entity];
    const domain = this.config.entity?.split(".")[0];
    if ((domain === "input_select" || domain === "select") && stateObj?.attributes?.options) {
      return stateObj.attributes.options.map(opt => ({
        label: this._capitalize(opt),
        value: opt,
        tap_action: {
          action: "perform-action",
          perform_action: `${domain}.select_option`,
          data: { option: opt },
          target: { entity_id: this.config.entity },
        },
      }));
    }
    return [];
  }

  get _activeValue() {
    // Uncontrolled: no entity to read, so the local selection IS the value.
    if (!this.config?.entity) return this._localValue ?? String(this.value ?? "");
    if (this._optimisticValue != null) return this._optimisticValue;
    const entity = this.hass?.states[this.config.entity];
    if (this.config.attribute) return String(entity?.attributes?.[this.config.attribute] ?? "");
    return entity?.state ?? "";
  }

  /** States that read as "off"/inactive for a truthy per-button toggle. */
  _truthy(state) {
    const s = String(state ?? "").toLowerCase();
    return s !== "" && !["off", "closed", "idle", "standby", "unavailable",
      "unknown", "not_home", "false", "0", "none", "auto_off"].includes(s);
  }

  /** Active state of an option that carries its OWN entity. */
  _entityOptionActive(opt) {
    const eid = opt.entity;
    const optim = this._optimisticEntities?.[eid];
    const st = this.hass?.states[eid]?.state;
    // Empty-string value (editor leftover) means "no expected value".
    if (opt.value != null && opt.value !== "") {
      const target = String(opt.value).toLowerCase();
      if (optim && optim.value != null) return optim.value === target;
      return String(st ?? "").toLowerCase() === target;
    }
    if (optim && optim.active != null) return optim.active;
    return this._truthy(st);
  }

  /** Truthy interpretation of a rendered template result. */
  _tplTruthy(v) {
    if (typeof v === "boolean") return v;
    const s = String(v ?? "").trim().toLowerCase();
    return ["true", "on", "yes", "1", "open", "home", "active"].includes(s);
  }

  _isOptionActive(opt, i) {
    // Highest precedence: an explicit per-option `active` — a template
    // (attribute-based logic etc.) or a literal boolean.
    if (opt.active != null) {
      if (this._isTemplate(opt.active)) {
        const optim = this._optimisticActive?.[i];
        if (optim) return optim.active;
        return this._tplTruthy(this._tplResults?.[`optActive${i}`]);
      }
      return this._tplTruthy(opt.active);
    }
    // Per-button entity wins over the group entity, so related controls with
    // their own state can be combined in one group.
    if (opt.entity) return this._entityOptionActive(opt);
    if (this.config.multi_select) {
      const stateStr = this._activeValue;
      const values = stateStr.split(",").map(v => v.trim().toLowerCase()).filter(Boolean);
      return values.includes(String(opt.value).toLowerCase());
    }
    return String(opt.value) === this._activeValue;
  }

  _getActiveColors() {
    const colorActive = this._resolvedColorActive || this.config.color_active;
    const colorOnActive = this._resolvedColorOnActive || this.config.color_on_active;
    if (colorActive && colorOnActive) {
      return { active: colorActive, onActive: colorOnActive };
    }
    if (this.config.preset && PRESETS[this.config.preset]) {
      return PRESETS[this.config.preset];
    }
    // M3 guardrail: unstyled groups default to the SECONDARY selected-toggle
    // family, not solid primary — one primary element per surface.
    return PRESETS.secondary;
  }

  /** Standard group: a spaced row of independent buttons.
   *
   *  Size is the GROUP's, not each button's — M3 sizes a button group as one
   *  unit, so a per-button `size` is deliberately dropped here. Everything
   *  else (variant, icon, disabled, tap_action_map, …) stays per-button. */
  _renderStandard() {
    const { bar, align, gap = bar ? 4 : 8, padding = 4 } = this.config;
    const size = this.config.size || "m";
    if (!this.config.buttons?.length) return this._renderNote("bg_no_buttons");

    return html`
      <ha-card>
        <div class="row ${align === "start" ? "start" : ""} ${bar ? "bar" : ""}" style="gap: ${gap}px; padding-block: ${padding}px;">
          ${(this.config.buttons || []).map((btn) => {
            const { size: _perButtonSize, type: _t, ...rest } = btn;
            const cfg = { variant: "filled", ...rest, size };
            return isSplitButton(btn)
              ? html`<materia-split-button .hass=${this.hass} .config=${cfg}></materia-split-button>`
              : html`<materia-button .hass=${this.hass} .config=${cfg}></materia-button>`;
          })}
        </div>
      </ha-card>
    `;
  }

  /** In place of a group without content, which is not visible. */
  _renderNote(key) {
    return html`<ha-card><div class="note">${t(key, this.hass)}</div></ha-card>`;
  }

  render() {
    if (!this.hass || !this.config) return html``;
    if (this.config.group === "standard") return this._renderStandard();
    if (this.config.group === "transport") return renderTransport(this);
    if (this.config.group === "toolbar") return renderToolbar(this);

    const stateObj = this.config.entity ? this.hass.states[this.config.entity] : undefined;
    const unavailable = stateObj ? this._isUnavailable(stateObj) : false;

    const sizeKey = this.config.size || "m";
    const { height, innerCorner, pressedCorner } = SIZES[sizeKey] || SIZES.m;
    // A card that builds the group can set another height on a wide screen.
    const outerR = "calc(var(--visual-height) / 2)";
    const activeValue = this._activeValue;
    const colors = this._getActiveColors();
    const options = this._resolvedOptions;
    const variant = this.config.variant || "tonal";
    if (!options.length) {
      const fromEntity = /^(input_)?select\./.test(this.config.entity ?? "");
      return this.preview && !fromEntity ? this._renderNote("bg_no_options") : html``;
    }

    const multiSelect = this.config.multi_select;
    const columns = this.config.columns || 0;
    // Too wide for one row: the rest is in a menu. See utils/overflow.js.
    const connected = !multiSelect && !this.config.equal_width && options.length > 1;
    const active = options.flatMap((opt, i) => (this._isOptionActive(opt, i) ? [i] : []));
    const { row: shown, rest, tight } = connected ? this._overflow.split(options.length, active) : { row: options.map((_, i) => i), rest: [] };
    const places = shown.length + (rest.length ? 1 : 0);
    // Without its own icon and text, the button shows the icon of its entity.
    const entityOnly = (opt) => opt.entity && !opt.icon && !opt.label;
    const nameOf = (opt, i) =>
      opt.aria_label || opt.label || (entityOnly(opt) && this.hass.states[opt.entity]?.attributes.friendly_name) || String(opt.value ?? `Option ${i + 1}`);
    const content = (opt) => html`
      ${opt.icon ? html`<ha-icon .icon=${opt.icon}></ha-icon>` : entityOnly(opt) ? entityIcon(this.hass, this.hass.states[opt.entity]) : ""}
      ${opt.label ? html`<span>${opt.label}</span>` : ""}
    `;

    return html`
      <ha-card style="--visual-height:var(--bg-height, ${height}px);">
        <div class="group ${unavailable ? 'unavailable' : ''} ${multiSelect ? 'multi' : ''} ${this.config.equal_width ? 'equal-width' : ''} ${tight ? 'tight' : ''}"
          role="group"
          aria-label=${this.config.aria_label || this.config.name || t("e_options", this.hass)}
          style="${multiSelect ? "--btn-height" : "height"}:max(48px, var(--visual-height)); ${columns ? `--btn-columns: ${columns};` : ''}"
          @keydown=${(e) => walk(e, [...this.renderRoot.querySelectorAll(".group > button:not([disabled])")])}>
          ${shown.map((i, place) => {
            const opt = options[i];
            const isActive = active.includes(i);

            // M3 Expressive icon-toggle morph: selected buttons go SQUARE
            // (rounded-square) instead of pill when active_shape: square.
            // Must be visibly SQUARER than the inactive inner corners, or the
            // morph is invisible at large sizes.
            const squareActive = this.config.active_shape === "square";
            const activeR = squareActive ? `${innerCorner}px` : outerR;
            const shape = (or, ir) => outerCorners(place, places).map((o) => (o ? or : ir)).join(" ");
            // A multi-select is a set of independent toggle buttons, not a
            // segmented control with shared seams. M3 toggle buttons invert
            // their resting shape on selection: round -> square here.
            const radius = multiSelect
              ? (isActive ? activeR : outerR)
              : shape(isActive ? activeR : outerR, isActive ? activeR : `${innerCorner}px`);
            const pressed = multiSelect ? `${pressedCorner}px` : shape(outerR, `${sizeKey === "s" ? 4 : pressedCorner}px`);

            // colors: set by a card that builds the group, so a tap shows the
            // new choice in its own color at once.
            const bg = isActive ? opt.colors?.[0] ?? colors.active : undefined;
            const fg = isActive ? opt.colors?.[1] ?? colors.onActive : undefined;
            return html`
              <button
                type="button"
                data-option=${i}
                style="--pressed-radius: ${pressed};"
                aria-pressed=${isActive ? "true" : "false"}
                aria-label=${nameOf(opt, i)}
                ?disabled=${unavailable || opt.disabled === true}
                @click=${(event) => this._handleOptionTap(opt, event)}
              >
                <span
                  class="button-surface ${isActive ? "active" : "inactive"} ${variant}"
                  style="border-radius: ${radius};${isActive ? ` background: ${bg}; color: ${fg};` : ""}"
                >
                  ${content(opt)}
                </span>
              </button>
            `;
          })}
          ${this._overflow.button(
            rest.map((i) => ({
              label: nameOf(options[i], i),
              icon: options[i].icon,
              active: active.includes(i),
              disabled: options[i].disabled === true,
              pick: () => {
                this._handleOptionTap(options[i]);
                this._overflow.focus(`[data-option="${i}"]`);
              },
            })),
            {
              style: `--pressed-radius: ${[pressedCorner, "", "", pressedCorner].map((px) => (px ? `${sizeKey === "s" ? 4 : px}px` : outerR)).join(" ")};`,
              disabled: unavailable,
              content: (icon) => html`<span class="button-surface inactive ${variant}" style="border-radius: ${innerCorner}px ${outerR} ${outerR} ${innerCorner}px;">${icon}</span>`,
            }
          )}
        </div>
        ${connected ? sizer(options.map((opt) => html`<span class="button-surface">${content(opt)}</span>`), html`<span class="more"></span>`) : nothing}
      </ha-card>
    `;
  }

  _playSelectionMotion(el) {
    if (!el?.animate || window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches) return;
    const spring = MOTION["expressive-fast-spatial"];
    this.__selectionMotion?.cancel();
    cancelAnimationFrame(this.__selectionFrame);
    // Touch often has no painted :active frame. Wait until parent-owned
    // selection has rendered, then show the actual connected pressed shape
    // returning to its selected shape on the same spatial spring as CSS.
    this.__selectionFrame = requestAnimationFrame(() => {
      const pressed = getComputedStyle(el.parentElement).getPropertyValue('--pressed-radius').trim();
      this.__selectionMotion = el.animate(
        [{ borderRadius: pressed, transform: 'scale(0.96)' }, { borderRadius: el.style.borderRadius, transform: 'scale(1)' }],
        { duration: spring.ms, easing: spring.easing, fill: 'none' }
      );
    });
  }

  _handleOptionTap(opt, event) {
    // A templated `active` only changes once Home Assistant has run the action
    // AND re-rendered the template. Without a prediction the tap played its
    // spring back to the OLD shape and the real change morphed it a second
    // time a moment later, a visible double bounce. Predict the flip now so
    // the one spring lands on the new shape; the pin is released as soon as
    // the template renders a different value, or after a short timeout when
    // the action did not change it (reality wins either way).
    const i = (this._resolvedOptions || []).indexOf(opt);
    if (i >= 0 && opt.active != null && this._isTemplate(opt.active) && (opt.tap_action || opt.on_select)) {
      const baseline = this._tplResults?.[`optActive${i}`];
      this._optimisticActive = { ...this._optimisticActive, [i]: { baseline, active: !this._isOptionActive(opt, i) } };
      this._optActiveTimers = this._optActiveTimers || {};
      clearTimeout(this._optActiveTimers[i]);
      this._optActiveTimers[i] = setTimeout(() => {
        const { [i]: _, ...rest } = this._optimisticActive || {};
        this._optimisticActive = rest;
      }, 3000);
    }
    this._playSelectionMotion(event?.currentTarget?.querySelector?.(".button-surface"));
    // Uncontrolled: own the selection and announce it. Returns early, because
    // there is no entity to be optimistic about and no service to call.
    if (!this.config.entity && !opt.entity && !opt.tap_action) {
      const v = String(opt.value);
      if (this.config.multi_select) {
        const cur = this._activeValue.split(",").map((x) => x.trim()).filter(Boolean);
        const i = cur.findIndex((x) => x.toLowerCase() === v.toLowerCase());
        if (i >= 0) cur.splice(i, 1);
        else cur.push(v);
        this._localValue = cur.join(",");
      } else {
        this._localValue = v;
      }
      this._fireHaptic("selection");
      this.dispatchEvent(new CustomEvent("option-selected", {
        detail: { value: this._localValue, option: opt },
        bubbles: true,
        composed: true,
      }));
      return;
    }

    // A connected group IS a picker, so choosing in it is a SELECTION change
    // rather than an impact — the subtle effect, per Google's "frequent
    // interactions should be very subtle". _handleAction's own `light` is
    // swallowed by the de-dupe, so this replaces it rather than adding to it.
    this._fireHaptic("selection");

    if (opt.entity) {
      // Optimistically flip just this button's own entity. `baseline` is the
      // state at tap time: the moment the REAL state moves at all, the pin is
      // dropped — linked entities/automations may land somewhere else than
      // predicted, and reality must win over the prediction.
      const eid = opt.entity;
      const st = String(this.hass?.states[eid]?.state ?? "");
      const next = opt.value != null && opt.value !== ""
        ? { baseline: st, value: String(opt.value).toLowerCase() }
        : { baseline: st, active: !this._truthy(st) };
      this._optimisticEntities = { ...this._optimisticEntities, [eid]: next };
      this._optEntityTimers = this._optEntityTimers || {};
      clearTimeout(this._optEntityTimers[eid]);
      this._optEntityTimers[eid] = setTimeout(() => {
        const { [eid]: _, ...rest } = this._optimisticEntities || {};
        this._optimisticEntities = rest;
      }, 10000);
    } else if (!this.config.multi_select) {
      const entity = this.hass?.states[this.config.entity];
      this._optimisticBaseline = this.config.attribute
        ? String(entity?.attributes?.[this.config.attribute] ?? "")
        : String(entity?.state ?? "");
      this._optimisticValue = String(opt.value);
      clearTimeout(this._optimisticTimer);
      this._optimisticTimer = setTimeout(() => { this._optimisticValue = null; }, 10000);
    }

    if (typeof opt.on_select === "function") {
      Promise.resolve(opt.on_select(opt.value, opt)).catch((error) => {
        console.error("materia-button-group: option selection failed", error);
      });
    } else if (opt.tap_action) {
      // Per-option entity rides along so `action: toggle` (and more-info)
      // target THIS button's entity, not the group's.
      this._handleAction(opt.entity ? { entity: opt.entity, ...opt.tap_action } : opt.tap_action);
    } else if (opt.entity) {
      this._fireMoreInfo(opt.entity);
    } else if (this.config.entity) {
      // An option of a select or a water heater without its own action selects its value.
      const call = !this.config.attribute && opt.value != null && opt.value !== "" && selectCall(this.config.entity, String(opt.value));
      if (call) this._callService(...call);
      else this._fireMoreInfo(this.config.entity);
    }
  }

  /** Home Assistant refused the action: show the real state again. */
  _onRefused() {
    clearTimeout(this._optimisticTimer);
    this._optimisticValue = null;
    this._optimisticEntities = null;
    this._optimisticActive = null;
    this._pendingMode = null;
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    clearTimeout(this._optimisticTimer);
    this.__selectionMotion?.cancel();
    cancelAnimationFrame(this.__selectionFrame);
    for (const t of Object.values(this._optEntityTimers || {})) clearTimeout(t);
    for (const t of Object.values(this._optActiveTimers || {})) clearTimeout(t);
  }

  updated(changedProps) {
    // Reaches SheetOpenerMixin, which keeps an open volume sheet live.
    super.updated?.(changedProps);
    // Release a predicted templated `active` once its template re-renders.
    if (this._optimisticActive && Object.keys(this._optimisticActive).length) {
      const next = { ...this._optimisticActive };
      let changed = false;
      for (const [i, optim] of Object.entries(next)) {
        if (this._tplResults?.[`optActive${i}`] !== optim.baseline) {
          delete next[i];
          clearTimeout(this._optActiveTimers?.[i]);
          changed = true;
        }
      }
      if (changed) this._optimisticActive = next;
    }
    if (changedProps.has("hass") && this.hass) {
      this._resolveField("color_active", "_resolvedColorActive");
      this._resolveField("color_on_active", "_resolvedColorOnActive");
      // Per-option active templates (attribute-based active states).
      this._resolvedOptions.forEach((opt, i) => {
        if (opt.active != null) this._resolveTemplateValue(`optActive${i}`, opt.active);
      });
    }
    if (changedProps.has("hass") && this._optimisticValue != null) {
      const entity = this.hass?.states[this.config.entity];
      const actual = this.config.attribute
        ? String(entity?.attributes?.[this.config.attribute] ?? "")
        : String(entity?.state ?? "");
      // Release the pin when the real state matches the prediction OR when it
      // moved AT ALL from the tap-time baseline — the entity updated, and the
      // real state must win (predictions can land wrong: case differences,
      // rejected calls, automations picking a different option).
      if (
        actual.toLowerCase() === this._optimisticValue.toLowerCase() ||
        (this._optimisticBaseline != null && actual !== this._optimisticBaseline)
      ) {
        this._optimisticValue = null;
        this._optimisticBaseline = null;
        clearTimeout(this._optimisticTimer);
      }
    }
    // Clear per-entity optimism once HA reflects ANY real movement (linked
    // entities/automations may flip siblings or land differently than the
    // predicted toggle — reality wins as soon as it arrives).
    if (changedProps.has("hass") && this._optimisticEntities) {
      let changed = false;
      const next = { ...this._optimisticEntities };
      for (const [eid, optim] of Object.entries(next)) {
        const st = String(this.hass?.states[eid]?.state ?? "");
        const settled = (optim.baseline != null && st !== optim.baseline)
          || (optim.value != null
            ? st.toLowerCase() === optim.value
            : this._truthy(st) === optim.active);
        if (settled) {
          delete next[eid];
          clearTimeout(this._optEntityTimers?.[eid]);
          changed = true;
        }
      }
      if (changed) this._optimisticEntities = next;
    }
  }

  getCardSize() {
    return 1;
  }
}

customElements.define("materia-button-group", MateriaButtonGroup);

window.customCards = window.customCards || [];
window.customCards.push({
  type: "materia-button-group",
  name: "Materia Button Group",
  description: "M3 button group — connected (segmented, entity-driven), standard (a spaced row of buttons), or a media transport / toolbar.",
  preview: true,
});
