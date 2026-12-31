import { html } from "lit";
import { MAX_BUTTONS, entityOptions } from "../../utils/entity-options.js";
import { SmartEditorBase, isTemplate } from "../../utils/smart-editor.js";
import { choiceField } from "../../utils/choice-field.js";
import { stateSelector } from "../../utils/editor-helpers.js";
import { itemListField } from "../../utils/item-list.js";
import { t } from "../../utils/i18n.js";
import { stateColorsField } from "../../elements/menu/state-colors-field.js";
import "../../utils/card-list-editor.js";

const text = { text: {} };

/** The cards that the editor offers for a row with settings. */
export const SETTING_TYPES = [
  {
    title: "ed_cp_types_settings",
    types: {
      "custom:materia-switch": "mdi:toggle-switch-outline",
      "custom:materia-level": "mdi:tune-variant",
      "custom:materia-checkbox": "mdi:checkbox-marked-outline",
      "custom:materia-time-input": "mdi:clock-outline",
    },
  },
  {
    title: "ed_cp_types_choices",
    types: {
      "custom:materia-button-group": "mdi:view-week-outline",
      "custom:materia-bar-select": "mdi:dock-right",
      "custom:materia-chips": "mdi:label-outline",
      "custom:materia-menu": "mdi:menu-down",
      "custom:materia-toggle-chip": "mdi:check-circle-outline",
    },
  },
  {
    title: "e_cp_buttons",
    types: {
      "custom:materia-button": "mdi:gesture-tap-button",
      "custom:materia-split-button": "mdi:arrow-split-vertical",
    },
  },
  {
    title: "ed_cp_types_schedules",
    types: {
      "custom:materia-schedule": "mdi:calendar-clock-outline",
      "custom:materia-weekly-scheduler": "mdi:calendar-week-outline",
    },
  },
  {
    title: "ed_cp_types_layout",
    types: {
      "custom:materia-heading": "mdi:format-title",
      "custom:materia-spacer": "mdi:arrow-expand-vertical",
    },
  },
];

/** The kind of a row: "section" (settings), "menu" or "buttons". */
export const kindOf = (row) => (["menu", "buttons"].includes(row?.style) ? row.style : "section");

/** What the row shows when it is closed. */
export const closedText = (row) => (row?.info != null ? "text" : row?.info_entity ? "state" : "none");

/**
 * The page of one row below the dial. `row` is the item of `sections`, and
 * `links` is true when the settings open in a pop-up.
 */
class MateriaClimateRowEditor extends SmartEditorBase {
  static properties = {
    row: { attribute: false },
    links: { type: Boolean },
    _closed: { state: true },
    _own: { state: true },
  };

  willUpdate(changed) {
    super.willUpdate?.(changed);
    if (changed.has("row")) this.setConfig(this.row);
  }

  _formData() {
    return { compact: false, ...this._config, style: kindOf(this._config) };
  }

  get _sections() {
    const kind = kindOf(this._config);
    return [
      {
        title: "e_content",
        fields: [
          choiceField(this, {
            name: "style",
            top: true,
            label: "ed_cp_kind",
            options: [["section", "ed_cp_settings"], ["menu", "e_menu"], ["buttons", "e_cp_buttons"]],
            write: (value) => this._setField("style", value),
          }),
          { name: "title", top: true, label: "e_title", template: true, selector: text },
          { name: "icon", top: true, label: "e_icon", template: true, selector: { icon: {} } },
          ...(kind === "section" ? this._settings : this._choices(kind)),
        ],
      },
    ];
  }

  /** The fields of a row with settings. */
  get _settings() {
    const { cards, entity, title } = this._config;
    const closed = this._closed ?? closedText(this._config);
    return [
      {
        name: "closed",
        render: () =>
          choiceField(this, {
            name: "closed",
            label: this.links ? "ed_cp_below_title" : "e_cp_info",
            options: [["none", "ed_cp_none"], ["text", "ed_cp_own_text"], ["state", "e_state"]],
            write: (value) => this._setClosed(value),
          }).render(this._closed ?? closedText(this._config)),
      },
      ...(closed === "text" ? [{ name: "info", label: "ed_cp_text", sub: true, template: true, selector: text }] : []),
      ...(closed === "state" ? [{ name: "info_entity", label: "e_entity", sub: true, selector: { entity: {} } }] : []),
      ...(this.links ? [{ name: "heading", label: "ed_cp_heading", ...(title && !isTemplate(title) ? { placeholder: title } : {}), selector: text }] : []),
      // An older row can have an entity in place of cards. It then holds a menu.
      ...(entity && !cards ? [{ name: "entity", label: "ed_cp_menu_entity", selector: { entity: {} } }] : []),
      {
        name: "cards",
        render: (value) => html`<materia-card-list-editor
          .hass=${this.hass}
          .lovelace=${this.lovelace}
          .label=${"ed_cp_settings"}
          .types=${SETTING_TYPES}
          .cards=${value}
          @value-changed=${(e) => {
            e.stopPropagation();
            this._commit({ ...this._config, cards: e.detail.value });
          }}
        ></materia-card-list-editor>`,
      },
      {
        name: "actions",
        render: (value) =>
          itemListField(this, "actions", value, {
            addLabel: this.links ? "ed_cp_actions_popup" : "ed_cp_actions_open",
            addText: "ed_add_button",
            schema: [
              { name: "label", label: "ed_cp_text", selector: text },
              { name: "icon", label: "e_icon", selector: { icon: {} } },
              { name: "tap_action", selector: { ui_action: {} } },
            ],
            itemLabel: (action, i) => action.label || t("e_button_n", this.hass, { n: i + 1 }),
            fromForm: (action, value) => this._filled({ ...action, ...value }),
            newItem: () => ({}),
          }),
      },
    ];
  }

  /** While the page is open, the editor restores the value of the other choice. */
  _setClosed(value) {
    const { info, info_entity, ...rest } = this._config;
    this._kept = { ...this._kept, ...(info != null ? { info } : {}), ...(info_entity ? { info_entity } : {}) };
    this._closed = value;
    const key = { text: "info", state: "info_entity" }[value];
    this._commit(key && this._kept[key] ? { ...rest, [key]: this._kept[key] } : rest);
  }

  /** The fields of a row with a menu or buttons. */
  _choices(kind) {
    const own = this._own ?? !!this._config.options?.length;
    return [
      { name: "entity", label: "e_entity", helper: "ed_cp_entity_help", selector: { entity: {} } },
      ...(kind === "buttons"
        ? [
            choiceField(this, {
              name: "compact",
              label: "e_cp_buttons",
              options: [[false, "ed_cp_words"], [true, "ed_cp_icons"]],
              write: (value) => this._setField("compact", value || undefined),
            }),
          ]
        : []),
      { name: kind === "buttons" ? "info" : "substate", label: "e_cp_substate", helper: kind === "buttons" ? "ed_cp_second_help" : undefined, template: true, selector: text },
      {
        name: "source",
        render: () =>
          choiceField(this, {
            name: "source",
            label: "e_options",
            options: [["entity", "ed_cp_from_entity"], ["own", "e_buttons_own"]],
            write: (value) => this._setSource(value),
          }).render(this._own ?? !!this._config.options?.length ? "own" : "entity"),
      },
      ...(own ? [this._optionList(kind)] : []),
      ...(kind === "menu" ? [{ name: "state_colors", render: () => stateColorsField(this) }] : []),
    ];
  }

  /** "My own" starts with the options of the entity. */
  _setSource(value) {
    const { options, ...rest } = this._config;
    if (options?.length) this._ownOptions = options;
    this._own = value === "own";
    if (value !== "own") return this._commit(rest);
    const list = this._ownOptions ?? entityOptions(rest.entity, this.hass?.states?.[rest.entity]);
    return this._commit(list.length ? { ...rest, options: list.map((option) => this._filled(option)) } : rest);
  }

  _optionList(kind) {
    return {
      name: "options",
      render: (value) => html`${itemListField(this, "options", value, {
          addText: "e_add_option",
          schema: [
            { name: "label", label: "e_name", selector: text },
            { name: "value", label: "ed_cp_option_state", required: true, selector: stateSelector(this._config.entity) },
            { name: "icon", label: "e_icon", selector: { icon: {} } },
            { name: "secondary", label: "e_extra_text", selector: { template: {} } },
          ],
          itemLabel: (option, i) => option.label || option.value || t("e_option_n", this.hass, { n: i + 1 }),
          itemText: (option) => (isTemplate(option.secondary) ? "" : option.secondary),
          fromForm: (option, form) => this._filled({ ...option, ...form }),
          newItem: () => ({}),
        })}
        ${kind === "buttons" ? html`<div class="field-helper" style="margin-top:0">${t("e_cp_buttons_max", this.hass, { n: MAX_BUTTONS })}</div>` : ""}`,
    };
  }

  _filled(item) {
    return Object.fromEntries(Object.entries(item).filter(([, value]) => value != null && value !== ""));
  }
}

customElements.define("materia-climate-row-editor", MateriaClimateRowEditor);
