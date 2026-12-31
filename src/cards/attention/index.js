import { LitElement, html, nothing } from "lit";
import { ActionMixin } from "../../utils/action-handler.js";
import { t } from "../../utils/i18n.js";
import { vacuumAlerts } from "../../utils/vacuum-status.js";
import { activeItems, findRules } from "./model.js";
import { triggeringEntities } from "../../utils/conditions.js";
import { styles } from "./styles.js";
import { loadEditors } from "../../utils/load-editors.js";
import { DragScroll } from "../../utils/drag-scroll.js";
import { PressController } from "../../utils/press.js";
import { loadCardHelpers } from "../../styles/shared.js";
import { clockOptions } from "../../utils/locale.js";


const LATER_KEY = "materia_attention_later";
const SYNC = "materia-attention-sync";

/** Rules by card name, so a copy elsewhere on the page can use them (`rules_from`). */
export const RULES = new Map();

/** The person's put-off list, once loaded on this page: later cards (and a
 *  return to the view) start from it instead of from "nothing put off". */
let laterCache = null;

/** Rules fetched from the dashboard config, by card name: for a copy on another
 *  view (a wall tablet opening straight on it) whose main card never loaded. */
const FETCHED = new Map();
let watchingDashboard = false;

/** The editor's "this rule is open" signal: the card's editor preview shows that rule. */
export const PREVIEW_EVENT = "materia-attention-preview";

/**
 * materia-attention — "needs attention": a list of rules, shown only while
 * they hold, most urgent first. Hidden when nothing needs attention.
 *
 * A carousel: one roomy card per item, swiped sideways (or dragged with a
 * mouse), the next peeking in; the dots underneath carry each item's level,
 * so "one red, two yellow" reads without swiping. One item fills the card.
 *
 * Rules clear themselves: an item shows while its conditions (HA's card
 * condition editor) hold, so "water the plant" goes away when the soil is wet
 * again. Nothing is ticked off by hand. A `type: vacuum` item brings in the
 * robot-vacuum hero's own alerts (errors, water, worn parts) for that machine.
 *
 *   items[]: name, secondary (both may be templates), icon,
 *            level (urgent | warning | info), conditions, entity (tap opens
 *            it), action + action_label (a quick-action button), tap_action
 *            action2 + action2_label (a second button, e.g. "Cameras"),
 *            later + later_hours (a "Later" button: hidden for a while, per
 *            person), or { type: vacuum, entity, brand }
 *   later_hours: the card's default for Later (24, a day)
 *   heading:     optional title above the carousel ("{n}" = the count), shown
 *                and hidden together with the card
 *   id:          a name, so a second copy can use these rules
 *   Put-off items stay at the end of the carousel, in neutral colours with
 *   "Show now", as long as anything is still active.
 *   layout:      horizontal (a carousel, the default), vertical (a list that
 *                scrolls up and down) or frame (see `card`)
 *   card:        FRAME (layout: frame). The card holds this one card (a swipe card on a wall
 *                tablet) and never hides. While something needs attention a
 *                one-line strip of the most urgent item sits above it, with
 *                "+N" for the rest; a tap anywhere on the strip opens the
 *                list, where a tap on an item opens its details; in a fixed-height cell the held card is
 *                scaled down to make room instead of being cut off, at its full
 *                width. The strip
 *                swaps the held card for the full list on a sheet, which
 *                goes back by itself after `return_seconds` (10; 0 = never).
 *   mode: later  the second copy (rules_from: <id>), placed lower on the page:
 *                it shows only when everything has been put off (the main card
 *                then hides), and hides again when something comes up.
 */
class MateriaAttention extends ActionMixin(LitElement) {
  /** Holds the pressed shape on touch (see utils/press.js). */
  _pressController = new PressController(this, ".act");
  static properties = {
    hass: { attribute: false },
    config: { state: true },
    preview: { type: Boolean },
    _later: { state: true },
    _page: { state: true },
    _open: { state: true },
  };

  static styles = styles;

  static async getConfigElement() {
    await loadEditors();
    return document.createElement("materia-attention-editor");
  }

  static getStubConfig(hass) {
    // One example rule that always holds (the sun always has a state), so the picker shows a real item.
    return { heading: t("attention_title", hass), items: [{ name: t("stub_water_plants", hass), secondary: `${t("stub_moisture", hass)} 12 %`, icon: "mdi:water-outline", level: "warning", entity: "sun.sun", conditions: [{ condition: "state", entity: "sun.sun", state_not: "unavailable" }] }] };
  }

  setConfig(config) {
    this.config = { items: [], ...config };
    this.classList.toggle("vertical", config.layout === "vertical");
    this.classList.toggle("frame-host", this._frame);
    this._makeChild();
    if (config.id) {
      RULES.set(config.id, this.config.items);
      window.dispatchEvent(new Event(SYNC));
    }
  }

  /** Its own rules, or (the later copy) those of the card it names. */
  get _rules() {
    const from = this.config.rules_from;
    if (!from) return this.config.items ?? [];
    if (!RULES.has(from)) this._fetchRules(from);
    return RULES.get(from) ?? [];
  }

  /** The named card is not on this view: read its rules from the dashboard's config, once per page. */
  _fetchRules(id) {
    if (FETCHED.has(id) || !this.hass?.connection) return;
    // The dashboard was saved: what was read from it is out of date. Without
    // this a borrowed list kept showing removed alerts until a full reload.
    if (!watchingDashboard) {
      watchingDashboard = true;
      this.hass.connection
        .subscribeEvents(() => {
          for (const fetched of FETCHED.keys()) RULES.delete(fetched);
          FETCHED.clear();
          window.dispatchEvent(new Event(SYNC));
        }, "lovelace_updated")
        .catch(() => { watchingDashboard = false; });
    }
    const dashboard = location.pathname.split("/")[1];
    const url_path = !dashboard || dashboard === "lovelace" ? null : dashboard;
    FETCHED.set(
      id,
      this.hass.connection
        .sendMessagePromise({ type: "lovelace/config", url_path })
        .then((config) => {
          const rules = findRules(config, id);
          if (rules && !RULES.has(id)) {
            RULES.set(id, rules);
            window.dispatchEvent(new Event(SYNC));
          }
        })
        .catch(() => {}),
    );
  }

  get _vertical() {
    return this.config.layout === "vertical";
  }

  /* ---- frame: one held card, the alerts above it ---- */

  /** A frame: `layout: frame` with a card to hold. (A card without a layout
   *  is a frame too: that is how 0.87.0 stored it.) */
  get _frame() {
    const c = this.config;
    return !!c?.card?.type && c.mode !== "later" && (c.layout == null || c.layout === "frame");
  }

  async _makeChild() {
    const cfg = this._frame ? this.config.card : null;
    const key = cfg ? JSON.stringify(cfg) : "";
    if (key === this._childKey) return;
    this._childKey = key;
    if (!cfg) {
      this._childEl = null;
      return;
    }
    const helpers = await loadCardHelpers();
    if (key !== this._childKey) return;
    try {
      const el = await helpers.createCardElement(cfg);
      if (key !== this._childKey) return;
      el.hass = this.hass;
      this._childEl = el;
    } catch (_) {
      this._childEl = null;
    }
    this.requestUpdate();
  }

  /** A cell with a set number of rows: the held card is scaled, not squeezed. */
  get _fixedHeight() {
    const rows = this.config.grid_options?.rows;
    return rows != null && rows !== "" && Number.isFinite(Number(rows));
  }

  /** Scale the held card so it and the strip fit the cell together. */
  _fit() {
    const scaled = this.renderRoot?.querySelector(".scaled");
    if (!scaled) return;
    const strip = this.renderRoot.querySelector(".strip");
    const height = this.clientHeight;
    if (!this._fixedHeight || !(height > 0)) {
      scaled.style.height = "";
      scaled.style.width = "";
      scaled.style.transform = "";
      return;
    }
    const used = strip ? strip.offsetHeight + 8 : 0;
    const scale = used ? Math.max(0.5, (height - used) / height) : 1;
    scaled.style.height = `${height}px`;
    // Laid out that much WIDER, so that once scaled it is exactly as wide as
    // the cell again: its edges stay in line with the strip above it.
    scaled.style.width = scale < 1 ? `${(100 / scale).toFixed(3)}%` : "";
    scaled.style.transform = scale < 1 ? `scale(${scale.toFixed(4)})` : "";
    // Animate only later changes (an alert coming or going), not the first layout.
    if (!this._fitted) requestAnimationFrame(() => { this._fitted = true; scaled.classList.add("ready"); });
    else scaled.classList.add("ready");
  }

  _setOpen(open, e) {
    e?.stopPropagation();
    // A tap must not leave a focus ring behind on a button that is about to go.
    if (e?.type === "click" && e.detail > 0) e.currentTarget?.blur?.();
    this._open = open;
    clearTimeout(this._returnTimer);
    // `return_seconds`: back to the held card after this long without a touch
    // (10 by default, 0 = stay until closed).
    const seconds = this.config.return_seconds == null || this.config.return_seconds === "" ? 10 : Number(this.config.return_seconds);
    if (open && seconds > 0) this._returnTimer = setTimeout(() => { this._open = false; }, seconds * 1000);
  }

  get _laterMode() {
    return this.config.mode === "later";
  }

  /** Active items first; put-off ones at the end (marked `off`) while anything is
   *  still active. Everything put off: the main card hides and the later copy
   *  shows them instead. */
  get _items() {
    // Editor preview with a rule open: show that rule, whether or not it holds.
    if (this.preview && this._previewRule) {
      const rules = this._rules;
      const key = JSON.stringify(this._previewRule);
      const index = rules.findIndex((r) => JSON.stringify(r) === key);
      if (index >= 0) {
        const rule = rules[index];
        if (rule.type === "battery") {
          const low = activeItems([rule], this.hass).map((i) => ({ ...i, index }));
          // Nothing low right now: a sample, so the open item still shows something.
          return low.length
            ? low
            : [{ key: `b${index}-sample`, index, level: rule.level || "warning", name: t("attention_battery_sample", this.hass), icon: rule.icon || "mdi:battery-low", later: rule.later }];
        }
        if (rule.type !== "vacuum")
          return [{ ...rule, key: `r${index}`, index, level: ["urgent", "warning", "info"].includes(rule.level) ? rule.level : "warning" }];
        const alerts = activeItems([rule], this.hass, (entity, brand) => vacuumAlerts(this.hass, entity, brand));
        // No alerts right now: a sample, so the open vacuum item still shows something.
        return alerts.length
          ? alerts
          : [{
              key: `v${index}-sample`,
              index,
              level: "urgent",
              name: this.hass.states[rule.entity]?.attributes?.friendly_name ?? rule.entity ?? "",
              secondary: t(rule.errors_only ? "attention_vacuum_sample_errors" : "attention_vacuum_sample", this.hass),
              icon: "mdi:robot-vacuum-alert",
              entity: rule.entity,
              later: rule.later,
            }];
      }
    }
    // Until the put-off list is known, a card that uses it shows nothing,
    // or everything would flash up for a moment on every page load.
    if (this._usesLater && !this._later) return [];
    const later = this._later ?? {};
    const now = Date.now();
    const all = activeItems(this._rules, this.hass, (entity, brand) => vacuumAlerts(this.hass, entity, brand));
    const isOff = (i) => later[this._laterKey(i)] > now;
    const on = all.filter((i) => !isOff(i));
    const off = all.filter(isOff).map((i) => ({ ...i, off: true }));
    if (this._laterMode) return on.length ? [] : off;
    return on.length ? [...on, ...off] : [];
  }

  /* ---- "Later": hidden for a while, per person, without helpers. Kept in
     Home Assistant's own per-user frontend store (frontend/set_user_data),
     so it follows the person across their devices and clears itself. ---- */

  _laterKey(item) {
    return String(item.later_key ?? (item.key[0] === "r" ? this._rules[item.index]?.name ?? item.key : item.name));
  }

  get _usesLater() {
    return this._laterMode || this._rules.some((i) => i?.later);
  }

  async _loadLater() {
    if (this._laterLoaded || !this.hass?.connection) return;
    this._laterLoaded = true;
    if (laterCache) this._later = laterCache;
    try {
      const r = await this.hass.connection.sendMessagePromise({ type: "frontend/get_user_data", key: LATER_KEY });
      this._later = laterCache = r?.value ?? {};
    } catch (_) {
      this._later ??= {};
    }
    this._wakeLater();
  }

  /** Put an item off (`back` false) or bring it back now (`back` true); every copy on the page follows. */
  _snooze(e, item, back = false) {
    e.stopPropagation();
    this._fireHaptic("light");
    const now = Date.now();
    const later = Object.fromEntries(Object.entries(this._later ?? {}).filter(([, until]) => until > now));
    if (back) delete later[this._laterKey(item)];
    else later[this._laterKey(item)] = now + (Number(item.later_hours) || Number(this.config.later_hours) || 24) * 3600e3;
    this._later = laterCache = later;
    this.hass.connection.sendMessagePromise({ type: "frontend/set_user_data", key: LATER_KEY, value: later }).catch(() => {});
    window.dispatchEvent(new CustomEvent(SYNC, { detail: later }));
    this._wakeLater();
  }

  connectedCallback() {
    super.connectedCallback();
    this._onSync ??= (e) => {
      if (e.detail) {
        this._later = e.detail;
        this._wakeLater();
      } else this.requestUpdate();
    };
    window.addEventListener(SYNC, this._onSync);
    this._onPreview ??= (e) => {
      this._previewRule = e.detail?.rule ?? null;
      this.requestUpdate();
    };
    window.addEventListener(PREVIEW_EVENT, this._onPreview);
  }

  /** Re-render when the first hidden item is due back. */
  _wakeLater() {
    clearTimeout(this._laterTimer);
    const next = Math.min(...Object.values(this._later ?? {}).filter((u) => u > Date.now()));
    if (Number.isFinite(next)) this._laterTimer = setTimeout(() => this.requestUpdate(), Math.min(next - Date.now() + 500, 2 ** 31 - 1));
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    // Home Assistant takes a card that hid itself out of the page. Such a card
    // must keep listening, or it never hears that it should come back (the
    // put-off copy, the main card once something is shown again).
    window.removeEventListener(PREVIEW_EVENT, this._onPreview);
    clearTimeout(this._returnTimer);
    this._resize?.disconnect();
    if (!this.hidden) {
      clearTimeout(this._laterTimer);
      clearTimeout(this._forTimer);
      window.removeEventListener(SYNC, this._onSync);
    }
  }

  /** The card that it shows can be outside the DOM. */
  get _needsEveryHass() {
    return true;
  }

  updated(changed) {
    super.updated?.(changed);
    if (!this.hass || !this.config) return;
    const rules = this._rules;
    if (this._usesLater) this._loadLater();
    // "For at least N minutes" turns true with time, not with a state change: look again every 30 s.
    clearTimeout(this._forTimer);
    if (rules.some((i) => i?.for_minutes > 0)) this._forTimer = setTimeout(() => this.requestUpdate(), 30000);
    rules.forEach((item, i) => {
      this._resolveTemplateValue(`n${i}`, item?.name);
      this._resolveTemplateValue(`s${i}`, item?.secondary);
    });
    if (this._childEl && changed.has("hass")) this._childEl.hass = this.hass;
    if (this._frame) {
      this._resize ??= new ResizeObserver(() => this._fit());
      this._resize.observe(this);
      this._fit();
    }
    const count = this._items.length;
    // A frame always shows: it holds another card.
    const hide = !this.preview && count === 0 && !this._frame;
    if (hide !== this.hidden) {
      this.hidden = hide;
      // The class too: a swipe card (simple-swipe-card) drops a slide whose card has it.
      this.classList.toggle("hidden", hide);
      this.dispatchEvent(new Event("card-visibility-changed", { bubbles: true, composed: true }));
    }
  }

  _text(item, field) {
    // A low battery: the device, then "Battery 12 %", "Battery almost empty · 8 %" or "Battery low".
    if (item.key[0] === "b" && field === "s" && item.entity && item.secondary)
      return item.secondary.replace("{value}", item.battery == null ? "" : `${Math.round(item.battery)} %`).trim();
    if (item.key[0] === "b" && field === "s" && item.entity)
      return item.battery == null
        ? t("attention_battery_low", this.hass)
        : t(item.critical ? "attention_battery_critical" : "attention_battery", this.hass, { value: `${Math.round(item.battery)} %` });
    if (item.key[0] !== "r") return field === "n" ? item.name : item.secondary;
    const raw = field === "n" ? item.name : item.secondary;
    const text = this._isTemplate(raw) ? this._tplResults?.[`${field}${item.index}`] ?? "" : raw;
    if (text) return text;
    // No text of its own. Name: the entity's name. Detail: what triggered it,
    // its value for one entity ("12 %"), name and value for several
    // ("Spots remote 18 % · Lamps remote 15 %").
    if (field === "n") return this.hass.states[item.entity]?.attributes?.friendly_name ?? "";
    const ids = triggeringEntities(item.conditions, this.hass);
    const value = (id) => {
      const st = this.hass.states[id];
      return st ? this.hass.formatEntityState?.(st) ?? st.state : "";
    };
    // One watched entity: just its value. Several: always say which one, even when only one matches.
    if (ids.length === 1 && triggeringEntities(item.conditions, this.hass, true).length === 1) return value(ids[0]);
    return ids.map((id) => `${this.hass.states[id]?.attributes?.friendly_name ?? id} ${value(id)}`).join(" · ");
  }

  _tap(item) {
    const action = item.tap_action ?? (item.entity ? { action: "more-info", entity: item.entity } : null);
    if (action) this._handleAction(action);
  }

  _quick(e, item) {
    e.stopPropagation();
    if (item.reset) {
      this._fireHaptic("light");
      this._callService("button", "press", {}, { entity_id: item.reset });
    } else this._handleAction(item.action);
  }

  _laterBtn(item) {
    return item.off
      ? html`<button class="act later" @click=${(e) => this._snooze(e, item, true)}>${t("attention_show_now", this.hass)}</button>`
      : html`<button class="act later" @click=${(e) => this._snooze(e, item)}>${t("attention_later", this.hass)}</button>`;
  }

  /** "Put off until 18:00" (the later copy's detail line). */
  _until(item) {
    const lang = this.hass.locale?.language;
    const d = new Date(this._later?.[this._laterKey(item)]);
    const clock = d.toLocaleTimeString(lang, clockOptions(this.hass, { hour: "2-digit", minute: "2-digit" }));
    // Today: just the time. Tomorrow: "tomorrow 15:18". Later: "Thu 15:18".
    const days = Math.round((new Date(d).setHours(0, 0, 0, 0) - new Date().setHours(0, 0, 0, 0)) / 864e5);
    const time =
      days <= 0 ? clock
      : days === 1 ? t("attention_tomorrow", this.hass, { time: clock })
      : `${d.toLocaleDateString(lang, { weekday: "short" })} ${clock}`;
    return t("attention_later_until", this.hass, { time });
  }

  _label(item) {
    return item.reset ? t("reset", this.hass) : item.action ? item.action_label || t("attention_do", this.hass) : null;
  }

  get _dragger() {
    return (this.__drag ??= new DragScroll({ snap: true }));
  }

  _itemTpl(i, only, extra = "") {
    const label = this._label(i);
    const secondary = i.off ? this._until(i) : this._text(i, "s");
    return html`<div class="page item ${extra} ${i.off ? "off" : i.level} ${only ? "only" : ""}" @click=${() => !this._dragger.didDrag() && this._tap(i)}>
      <span class="badge"><ha-icon .icon=${i.icon || this.hass.states[i.entity]?.attributes?.icon || "mdi:alert-circle-outline"}></ha-icon></span>
      <span class="body"><span class="name">${this._text(i, "n")}</span>${secondary ? html`<span class="detail">${secondary}</span>` : nothing}</span>
      <div class="acts">${label ? html`<button class="act" @click=${(e) => this._quick(e, i)}>${label}</button>` : nothing}${i.action2 ? html`<button class="act second" @click=${(e) => { e.stopPropagation(); this._handleAction(i.action2); }}>${i.action2_label || t("attention_do", this.hass)}</button>` : nothing}${i.later || i.off ? this._laterBtn(i) : nothing}</div>
    </div>`;
  }

  _renderFrame(items) {
    const active = items.filter((i) => !i.off);
    const top = active[0];
    const open = !!this._open && items.length > 0;
    const title = String(this.config.heading || t("attention_title", this.hass)).replace("{n}", active.length);
    return html`<div class="frame ${this._fixedHeight ? "fixed" : ""} ${open ? "open" : ""}">
      ${top
        ? html`<div
            class="strip item ${top.level}"
            role="button"
            tabindex=${open ? "-1" : "0"}
            aria-label=${t("attention_show_all", this.hass, { n: items.length })}
            @click=${(e) => this._setOpen(true, e)}
            @keydown=${(e) => {
              if (e.key !== "Enter" && e.key !== " ") return;
              e.preventDefault();
              this._setOpen(true, e);
            }}
          >
            <span class="badge"><ha-icon .icon=${top.icon || this.hass.states[top.entity]?.attributes?.icon || "mdi:alert-circle-outline"}></ha-icon></span>
            <span class="body"><span class="name">${this._text(top, "n")}</span>${this._text(top, "s") ? html`<span class="detail">${this._text(top, "s")}</span>` : nothing}</span>
            ${active.length > 1 || items.length > active.length
              ? html`<span class="act later more" aria-hidden="true">${active.length > 1 ? `+${active.length - 1}` : ""}<ha-icon icon="mdi:chevron-right"></ha-icon></span>`
              : top.later ? this._laterBtn(top) : nothing}
          </div>`
        : nothing}
      <div class="fit"><div class="scaled">${this._childEl ?? nothing}</div></div>
      ${open
        ? html`<div class="sheet" @pointerdown=${() => this._setOpen(true)}>
            <div class="sheet-head">
              <span class="sheet-title">${title}</span>
              ${active.length ? html`<span class="count ${top.level}">${active.length}</span>` : nothing}
              <button class="close" aria-label=${t("attention_back", this.hass)} @click=${(e) => this._setOpen(false, e)}><ha-icon icon="mdi:close"></ha-icon></button>
            </div>
            <div class="list">${items.map((i) => this._itemTpl(i, true, "row"))}</div>
          </div>`
        : nothing}
    </div>`;
  }

  render() {
    if (!this.hass || !this.config) return nothing;
    const items = this._items;
    if (this._frame) return this._renderFrame(items);
    if (!items.length)
      return this.preview
        ? html`<ha-card><div class="empty"><ha-icon icon="mdi:check-circle-outline"></ha-icon>${t("attention_none", this.hass)}</div></ha-card>`
        : nothing;
    const page = Math.min(this._page ?? 0, items.length - 1);
    // An optional heading lives inside the card, so it disappears with it.
    const heading = this.config.heading ? String(this.config.heading).replace("{n}", items.length) : "";
    const vertical = this._vertical;
    // Vertical (a page in a sideways swipe card): the items scroll up and down
    // natively (touch, wheel); a mouse drag is left to the swipe card around it.
    const drag = vertical ? {} : this._dragger;
    return html`<ha-card class=${vertical ? "vertical" : ""}>
      ${heading ? html`<div class="heading">${heading}</div>` : nothing}
      <div class="pages" @pointerdown=${drag.down} @pointermove=${drag.move} @pointerup=${drag.up} @pointercancel=${drag.up} @scroll=${(e) => {
        const p = vertical ? this._nearest(e.currentTarget) : Math.round(e.currentTarget.scrollLeft / (e.currentTarget.firstElementChild?.offsetWidth + 8 || 1));
        if (p !== this._page) this._page = p;
      }}>
        ${items.map((i) => this._itemTpl(i, items.length === 1))}
      </div>
      ${items.length > 1
        ? html`<div class="dots ${vertical ? "side" : ""}" aria-hidden="true">${items.map((i, n) => html`<span class="pip ${i.off ? "off" : i.level} ${n === page ? "on" : ""}"></span>`)}</div>`
        : nothing}
    </ha-card>`;
  }

  /** The item at the top of a vertical list (items differ in height). */
  _nearest(el) {
    const top = el.scrollTop + 1;
    const pages = [...el.children];
    if (el.scrollTop + el.clientHeight >= el.scrollHeight - 2) return pages.length - 1;
    let n = 0;
    pages.forEach((p, i) => p.offsetTop - el.offsetTop <= top && (n = i));
    return n;
  }

  getCardSize() {
    return 1;
  }

  getGridOptions() {
    return { columns: 12, rows: "auto", min_columns: 6 };
  }
}

customElements.define("materia-attention", MateriaAttention);

window.customCards = window.customCards || [];
window.customCards.push({
  type: "materia-attention",
  name: "Materia Needs attention",
  description: "Rules that show only while they hold, most urgent first, as a carousel; hides itself when nothing needs attention.",
  preview: true,
});
