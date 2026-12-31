import { LitElement, html, css, nothing } from "lit";
import { computeHelper, computeLabel, sortableList } from "./editor-helpers.js";
import { localize, t, tr } from "./i18n.js";
import "./i18n-editor.js";
import {
  DEFAULT_TOOLBAR,
  toolbarList,
  toolbarType,
  toggleToolbarBuiltin,
  toolbarCustoms,
  setToolbarCustoms,
  stationFormData,
  stationFromForm,
  menuItemForm,
  menuItemFromForm,
  tileItemForm,
  tileItemFromForm,
  alertForm,
  alertFromForm,
} from "./media-editor-model.js";

/**
 * Editor controls of the expressive media family. None of them shows YAML:
 * they edit the same config shapes the cards read (zones lists, toolbar
 * `buttons`, stations), through HA selectors. Keys they do not know are kept.
 */

const fire = (el, value) =>
  el.dispatchEvent(new CustomEvent("value-changed", { detail: { value }, bubbles: true, composed: true }));

const shared = css`
  :host {
    display: block;
  }
  .stack {
    display: flex;
    flex-direction: column;
    gap: 12px;
  }
  .caption {
    font-size: 12px;
    font-weight: 500;
    color: var(--secondary-text-color);
  }
  ha-selector {
    display: block;
  }
`;


/* ------------------------------------------------------------------ */
/*  Sortable list of items, each edited with an ha-form schema          */
/* ------------------------------------------------------------------ */

class MateriaItemListEditor extends LitElement {
  static properties = {
    hass: { attribute: false },
    items: { attribute: false },
    /** an ha-form schema, or item -> schema when items differ in kind */
    schema: { attribute: false },
    /** item -> header text */
    itemLabel: { attribute: false },
    /** item -> form data / (item, formValue) -> item: for legacy shapes */
    toForm: { attribute: false },
    fromForm: { attribute: false },
    newItem: { attribute: false },
    /** (item, update(nextItem)) -> extra controls under the form (a card slot …) */
    itemExtra: { attribute: false },
    addLabel: { type: String },
    /** the items are chosen elsewhere: no add or delete here */
    fixed: { type: Boolean },
    /** the card needs at least this many items */
    min: { type: Number },
    _expanded: { state: true },
  };

  static styles = [
    shared,
    css`
      .head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        font-weight: 600;
        font-size: 14px;
      }
      .item {
        border: 1px solid var(--divider-color, rgba(0, 0, 0, 0.12));
        border-radius: 12px;
        margin-top: 8px;
        overflow: hidden;
      }
      .item-head {
        display: flex;
        align-items: center;
        gap: 4px;
        padding: 4px 4px 4px 12px;
        background: var(--secondary-background-color, rgba(0, 0, 0, 0.04));
      }
      .item-head span {
        flex: 1;
        font-size: 13px;
        font-weight: 500;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .item-body {
        padding: 8px 12px 12px;
      }
      .drag-handle {
        cursor: grab;
        opacity: 0.5;
        --mdc-icon-size: 20px;
      }
    `,
  ];

  get _items() {
    return Array.isArray(this.items) ? this.items : [];
  }

  _write(items) {
    fire(this, items);
  }

  /** Tell the editor around us which item is open (null: none), e.g. to preview it. */
  updated(changed) {
    super.updated?.(changed);
    if (changed.has("_expanded")) {
      this.dispatchEvent(new CustomEvent("item-expanded", { detail: { index: this._expanded ?? null }, bubbles: true, composed: true }));
    }
  }

  _add() {
    const items = [...this._items, this.newItem ? this.newItem() : {}];
    this._expanded = items.length - 1;
    this._write(items);
  }

  _remove(i) {
    const items = [...this._items];
    if (items.length <= (this.min ?? 0)) return;
    items.splice(i, 1);
    if (this._expanded === i) this._expanded = null;
    this._write(items);
  }

  _move(from, to) {
    const items = [...this._items];
    const [m] = items.splice(from, 1);
    items.splice(to, 0, m);
    if (this._expanded === from) this._expanded = to;
    this._write(items);
  }

  _replace(i, item) {
    const items = [...this._items];
    items[i] = item;
    this._write(items);
  }

  _update(i, value) {
    const items = [...this._items];
    const old = items[i];
    items[i] = this.fromForm ? this.fromForm(old, value) : { ...old, ...value };
    this._write(items);
  }

  render() {
    if (!this.hass) return nothing;
    const items = this._items;
    return html`
      <div class="head">
        <span>${tr(this.addLabel, this.hass) ?? ""}</span>
        ${this.fixed ? nothing : html`<ha-icon-button .label=${t("e_add", this.hass)} @click=${this._add}><ha-icon icon="mdi:plus"></ha-icon></ha-icon-button>`}
      </div>
      ${sortableList(
        (from, to) => this._move(from, to),
        items.map(
          (item, i) => html`<div class="item">
            <div class="item-head">
              <ha-icon class="drag-handle" icon="mdi:drag"></ha-icon>
              <span>${(this.itemLabel ? this.itemLabel(item) : "") || `${i + 1}`}</span>
              <ha-icon-button @click=${() => (this._expanded = this._expanded === i ? null : i)}>
                <ha-icon icon=${this._expanded === i ? "mdi:chevron-up" : "mdi:chevron-down"}></ha-icon>
              </ha-icon-button>
              ${this.fixed ? nothing : html`<ha-icon-button .disabled=${items.length <= (this.min ?? 0)} @click=${() => this._remove(i)}><ha-icon icon="mdi:delete"></ha-icon></ha-icon-button>`}
            </div>
            ${this._expanded === i
              ? html`<div class="item-body">
                  <materia-form
                    .hass=${this.hass}
                    .data=${this.toForm ? this.toForm(item) : item}
                    .schema=${localize(typeof this.schema === "function" ? this.schema(item) : this.schema, this.hass)}
                    .computeLabel=${computeLabel}
                    .computeHelper=${computeHelper}
                    @value-changed=${(e) => {
                      e.stopPropagation();
                      this._update(i, e.detail.value);
                    }}
                  ></materia-form>
                  ${this.itemExtra ? this.itemExtra(item, (next) => this._replace(i, next)) : nothing}
                </div>`
              : nothing}
          </div>`
        )
      )}
    `;
  }
}

customElements.define("materia-item-list-editor", MateriaItemListEditor);

/** An item list as an editor field: use it in the `render` of the field. */
export const itemListField = (editor, name, items, { schema, itemLabel, toForm, fromForm, newItem, min, addLabel }) => html`
  <materia-item-list-editor
    .hass=${editor.hass}
    .items=${Array.isArray(items) ? items : []}
    .schema=${schema}
    .itemLabel=${itemLabel}
    .toForm=${toForm}
    .fromForm=${fromForm}
    .newItem=${newItem}
    .min=${min}
    addLabel=${addLabel}
    @value-changed=${(e) => {
      e.stopPropagation();
      editor._setField(name, e.detail.value.length ? e.detail.value : undefined);
    }}
  ></materia-item-list-editor>
`;

/* ------------------------------------------------------------------ */
/*  Stations                                                            */
/* ------------------------------------------------------------------ */

const STATION_SCHEMA = [
  { name: "name", label: "e_name", selector: { text: {} } },
  { name: "image", label: "e_logo_url", selector: { text: {} } },
  { name: "tap_action", label: "sched_action", selector: { ui_action: { default_action: "perform-action" } } },
];

const ACTIVE_ATTRIBUTES = ["media_album_name", "media_title", "media_channel", "media_artist", "media_series_title", "source", "state"];

/** Tile grid items: a station's fields plus `icon` and `match`. */
const tileSchemas = {};
const tileItemSchema = (hass) => (tileSchemas[hass?.locale?.language ?? ""] ??= [
  ...STATION_SCHEMA.slice(0, 2),
  { name: "icon", label: t("ed_tile_icon", hass), selector: { icon: {} } },
  {
    name: "match",
    label: t("ed_tile_match", hass),
    selector: { select: { multiple: true, custom_value: true, options: [] } },
  },
  STATION_SCHEMA[2],
]);

/** The tile grid's `active.attributes` options. */
export const ACTIVE_ATTRIBUTES_SELECTOR = {
  select: { multiple: true, custom_value: true, options: ACTIVE_ATTRIBUTES },
};

/** Stations list control for a SmartEditor `render` field (`tiles`: a tile grid's item form). */
export function stationsField(editor, value, key = "stations", tiles = false) {
  return html`<materia-item-list-editor
    .hass=${editor.hass}
    .items=${value ?? []}
    .schema=${tiles ? tileItemSchema(editor.hass) : STATION_SCHEMA}
    .itemLabel=${(st) => st?.name}
    .toForm=${tiles ? tileItemForm : stationFormData}
    .fromForm=${tiles ? tileItemFromForm : stationFromForm}
    .newItem=${() => ({ name: "" })}
    addLabel=${key === "stations" ? "media_stations" : "e_items"}
    @value-changed=${(e) => {
      e.stopPropagation();
      editor._setField(key, e.detail.value?.length ? e.detail.value : undefined);
    }}
  ></materia-item-list-editor>`;
}

/* ------------------------------------------------------------------ */
/*  Power entities: { entity, name } rows                               */
/* ------------------------------------------------------------------ */

/**
 * A list menu's `items` (materia-menu list mode, a media header's power menu)
 * for a SmartEditor `render` field; `write(items|undefined)` stores them.
 */
export function menuItemsField(editor, value, write, label = "ed_menu_items") {
  const h = editor.hass;
  return html`<materia-item-list-editor
    .hass=${h}
    .items=${Array.isArray(value) ? value : []}
    .schema=${(item) => menuItemSchema(h, menuItemForm(item).type)}
    .itemLabel=${(p) => menuItemLabel(p, h)}
    .toForm=${menuItemForm}
    .fromForm=${menuItemFromForm}
    .newItem=${() => ({})}
    addLabel=${label}
    @value-changed=${(e) => {
      e.stopPropagation();
      write(e.detail.value?.length ? e.detail.value : undefined);
    }}
  ></materia-item-list-editor>`;
}

const menuItemLabel = (p, h) => {
  const f = menuItemForm(p);
  if (f.type === "divider") return t("ed_menu_divider", h);
  if (f.type === "all") return t("ed_menu_all", h);
  return f.name || h?.states?.[f.entity]?.attributes?.friendly_name || f.entity || t("ed_menu_switch", h);
};

const menuItemSchemas = {};
const menuItemSchema = (hass, type) =>
  (menuItemSchemas[`${hass?.locale?.language ?? ""}|${type}`] ??= [
    { name: "type", label: t("ed_menu_item_type", hass), selector: { select: { mode: "dropdown", options: [
      { value: "entity", label: t("ed_menu_switch", hass) },
      { value: "divider", label: t("ed_menu_divider", hass) },
      { value: "all", label: t("ed_menu_all", hass) },
    ] } } },
    ...(type === "entity"
      ? [
          { name: "entity", label: t("ed_menu_entity", hass),
            selector: { entity: { domain: ["media_player", "input_boolean", "switch", "light", "fan"] } } },
          { name: "name", label: t("ed_power_name", hass), selector: { text: {} } },
          { name: "in_all", label: t("ed_menu_in_all", hass), selector: { boolean: {} } },
        ]
      : []),
  ]);

/** A hero's `alerts` list (first match wins) for a SmartEditor `render` field.
 *  `severity`: the card also has a severity for each alert. */
export function alertsField(editor, value, severity = false) {
  const h = editor.hass;
  return html`<materia-item-list-editor
    .hass=${h}
    .items=${Array.isArray(value) ? value : value ? [value] : []}
    .schema=${alertSchema(h, severity)}
    .itemLabel=${(a) => a?.text || a?.entity}
    .toForm=${alertForm}
    .fromForm=${alertFromForm}
    .newItem=${() => ({ text: "" })}
    addLabel=${t("ed_alerts", h)}
    @value-changed=${(e) => {
      e.stopPropagation();
      const next = { ...editor._config };
      delete next.alert;
      if (e.detail.value?.length) next.alerts = e.detail.value;
      else delete next.alerts;
      editor._commit(next);
    }}
  ></materia-item-list-editor>`;
}

const alertSchemas = {};
const alertSchema = (hass, severity) =>
  (alertSchemas[`${hass?.locale?.language ?? ""}|${severity}`] ??= [
    { name: "entity", label: t("ed_alert_entity", hass), selector: { entity: {} } },
    { name: "state", label: t("ed_alert_state", hass), selector: { select: { multiple: true, custom_value: true, options: [] } } },
    { name: "text", label: t("ed_alert_text", hass), selector: { text: {} } },
    { name: "icon", selector: { icon: {} } },
    ...(severity
      ? [{ name: "severity", label: t("ed_alert_severity", hass), selector: { select: { mode: "dropdown", options: ["error", "warning", "info"].map((value) => ({ value, label: t(`ed_alert_${value}`, hass) })) } } }]
      : []),
    { name: "color", label: t("ed_alert_color", hass), selector: { text: {} } },
    { name: "color_on", label: t("ed_alert_color_on", hass), selector: { text: {} } },
    { name: "tap_action", label: t("ed_alert_action", hass), selector: { ui_action: {} } },
  ]);

/** Stable per language, so ha-form keeps its controls across renders. */
/* ------------------------------------------------------------------ */
/*  Toolbar buttons: built-in chips + custom list                       */
/* ------------------------------------------------------------------ */

const CUSTOM_BUTTON_SCHEMA = [
  { name: "icon", label: "e_icon", selector: { icon: {} } },
  { name: "label", label: "e_label", selector: { text: {} } },
  { name: "tap_action", label: "sched_action", selector: { ui_action: { default_action: "perform-action" } } },
];
const BUILTIN_LABELS = { shuffle: "media_shuffle", repeat: "media_repeat", volume: "media_volume" };

class MateriaToolbarButtonsEditor extends LitElement {
  static properties = {
    hass: { attribute: false },
    /** The toolbar's `buttons` (undefined = the default shuffle, repeat, volume). */
    value: { attribute: false },
  };

  static styles = [
    shared,
    css`
      .chips {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
      }
      .chip {
        height: 32px;
        padding: 0 12px 0 8px;
        display: inline-flex;
        align-items: center;
        gap: 6px;
        border-radius: 8px;
        border: 1px solid var(--divider-color, rgba(0, 0, 0, 0.2));
        background: none;
        color: var(--primary-text-color);
        font: inherit;
        font-size: 14px;
        cursor: pointer;
      }
      .chip ha-icon {
        --mdc-icon-size: 18px;
        visibility: hidden;
      }
      .chip[aria-pressed="true"] {
        background: var(--md-sys-color-secondary-container, rgba(var(--rgb-primary-color, 3, 169, 244), 0.15));
        color: var(--md-sys-color-on-secondary-container, var(--primary-text-color));
        border-color: transparent;
      }
      .chip[aria-pressed="true"] ha-icon {
        visibility: visible;
      }
    `,
  ];

  /** The default list is written as no `buttons` key at all. */
  _emit(list) {
    fire(this, JSON.stringify(list) === JSON.stringify(DEFAULT_TOOLBAR) ? undefined : list);
  }

  render() {
    if (!this.hass) return nothing;
    const list = toolbarList(this.value);
    const has = (t) => list.some((b) => toolbarType(b) === t);
    return html`<div class="stack">
      <div class="chips" role="group" aria-label=${t("e_buttons", this.hass)}>
        ${Object.entries(BUILTIN_LABELS).map(
          ([type, label]) => html`<button
            class="chip"
            aria-pressed=${has(type) ? "true" : "false"}
            @click=${() => this._emit(toggleToolbarBuiltin(this.value, type, !has(type)))}
          ><ha-icon icon="mdi:check"></ha-icon>${t(label, this.hass)}</button>`
        )}
      </div>
      <materia-item-list-editor
        .hass=${this.hass}
        .items=${toolbarCustoms(this.value)}
        .schema=${CUSTOM_BUTTON_SCHEMA}
        .itemLabel=${(b) => b?.label || b?.icon}
        .newItem=${() => ({ icon: "mdi:gesture-tap" })}
        addLabel="e_own_buttons"
        @value-changed=${(e) => {
          e.stopPropagation();
          this._emit(setToolbarCustoms(this.value, e.detail.value));
        }}
      ></materia-item-list-editor>
    </div>`;
  }
}

customElements.define("materia-toolbar-buttons-editor", MateriaToolbarButtonsEditor);

/* ------------------------------------------------------------------ */
/*  Sections for SmartEditor-based editors                              */
/* ------------------------------------------------------------------ */

