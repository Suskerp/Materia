import { html } from "lit";
import { SmartEditorBase, DISABLED_FIELD } from "../../utils/smart-editor.js";
import { toneField } from "../../utils/tone-field.js";
import { option } from "../../elements/button/fields.js";
import { itemListField } from "../../utils/item-list.js";
import "../../utils/card-list-editor.js";
import { t } from "../../utils/i18n.js";
import { showEditedTab } from "./index.js";

/** The value of a tab: the label when there is no value. */
const tabValue = ({ value, label }) => String(value == null || value === "" ? label ?? "" : value);

class MateriaTabsEditor extends SmartEditorBase {
  disconnectedCallback() {
    super.disconnectedCallback();
    showEditedTab(null);
  }

  _formData() {
    return { variant: "connected", vertical: true, fill: false, preset: "secondary", ...this._config };
  }

  /** The buttons and `fill` are only for a horizontal bar. */
  get _isHorizontal() {
    return this._config?.vertical === false || this._config?.variant === "secondary";
  }

  get _sections() {
    const { entity, items, buttons, variant, title } = this._config ?? {};
    const secondary = variant === "secondary";
    const tabs = (Array.isArray(items) ? items : []).map((item) => (typeof item === "string" ? { label: item } : item ?? {}));
    return [
      {
        title: "e_content",
        fields: [
          { name: "entity", label: "ed_tb_entity", helper: "ed_tb_entity_help", selector: { entity: { domain: ["input_select", "select", "input_text"] } } },
          entity
            ? { name: "attribute", top: true, sub: true, helper: "ed_btn_attribute_help", selector: { attribute: { entity_id: entity } } }
            : {
                name: "selected",
                label: "ed_tb_first",
                helper: "ed_tb_first_help",
                template: true,
                selector: { select: { mode: "dropdown", custom_value: true, options: tabs.map((tab) => tabValue(tab)).filter(Boolean).map((value) => ({ value, label: tabs.find((tab) => tabValue(tab) === value).label || value })) } },
              },
        ],
      },
      {
        title: "e_appearance",
        fields: [
          option(this, "variant", "f_style", [["connected", "ed_sw_buttons"], ["secondary", "ed_tb_line"]]),
          ...(secondary
            ? []
            : [
                { name: "vertical", label: "ed_tb_vertical", selector: { boolean: {} } },
                ...(this._isHorizontal && buttons?.length ? [{ name: "fill", label: "ed_tb_fill", selector: { boolean: {} } }] : []),
                toneField(this, {
                  name: "preset",
                  label: "ed_tb_color",
                  options: [
                    ["secondary", "e_secondary", "var(--md-sys-color-secondary-container)"],
                    ["primary", "e_primary", "var(--md-sys-color-primary)"],
                  ],
                  write: (value) => this._setField("preset", value),
                }),
              ]),
        ],
      },
      {
        title: "e_advanced",
        fields: [{ name: "aria_label", label: "ed_btn_reader", ...(title ? { placeholder: String(title) } : {}), selector: { text: {} } }, DISABLED_FIELD],
      },
    ];
  }

  /** The value is for the entity. Without an entity, it only shows when it is set. */
  _itemSchema = (item) => [
    { name: "label", label: "ed_btn_text", selector: { text: {} } },
    { name: "icon", selector: { icon: {} } },
    ...(this._config.entity || tabValue({ value: item?.value })
      ? [{ name: "value", label: this._config.entity ? "ed_tb_state" : "f_value", helper: "ed_tb_state_help", selector: { text: {} } }]
      : []),
    { name: "count", label: "ed_tb_count", helper: "ed_tb_count_help", selector: { template: {} } },
    { name: "max_height", label: "e_tab_max_height", helper: "e_tab_max_height_help", selector: { text: {} } },
    { name: "tap_action", label: "ed_own_action", helper: "ed_tb_action_help", selector: { ui_action: { default_action: "none" } } },
  ];

  get _buttonSchema() {
    return [
      { name: "name", label: "ed_btn_reader", selector: { text: {} } },
      { name: "icon", selector: { icon: {} } },
      { name: "active", label: "ed_btn_on_template", selector: { template: {} } },
      { name: "disabled_when", label: "ed_btn_off", helper: "ed_btn_off_help", selector: { condition: {} } },
      { name: "tap_action", label: "ed_btn_tap", selector: { ui_action: { default_action: "none" } } },
    ];
  }

  _itemCards(item) {
    if (Array.isArray(item?.cards)) return item.cards;
    return item?.card ? [item.card] : [];
  }

  /** Buttons only exist on the horizontal bar, so their list only shows there. */
  _renderExtra() {
    const name = (key) => (item, i) => item.label || item.name || item.value || t(key, this.hass, { n: i + 1 });
    return html`
      ${itemListField(this, "items", this._config.items, {
        schema: this._itemSchema,
        itemLabel: name("e_tab_n"),
        toForm: (item) => ({ ...item, max_height: [item.max_height ?? ""].flat().join(", ") }),
        fromForm: (item, value) => {
          const next = { ...item, ...value };
          if (!next.max_height) delete next.max_height;
          // An empty value has priority over the label in the config: leave it out.
          if (!tabValue({ value: next.value })) delete next.value;
          return next;
        },
        itemExtra: (item, update) => this._renderCards(item, update),
        newItem: () => ({ label: "" }),
        min: 1,
        // The preview shows the tab that is open here.
        onOpen: showEditedTab,
        addLabel: "e_tabs",
        addText: "ed_add_tab",
      })}
      ${this._isHorizontal
        ? itemListField(this, "buttons", this._config.buttons, {
            schema: this._buttonSchema,
            itemLabel: name("e_button_n"),
            newItem: () => ({ name: "" }),
            keepEmpty: true,
            addLabel: "e_tabs_buttons",
            addText: "ed_add_button",
          })
        : ""}
    `;
  }

  /** The cards of a tab. A change writes `cards`, also for a tab with one `card`. */
  _renderCards(item, update) {
    const cards = this._itemCards(item);
    return html`<materia-card-list-editor
      .hass=${this.hass}
      .lovelace=${this.lovelace}
      .cards=${cards}
      .label=${"e_tab_cards"}
      @value-changed=${(e) => {
        e.stopPropagation();
        const { card, ...rest } = item;
        update({ ...rest, cards: e.detail.value });
      }}
    ></materia-card-list-editor>`;
  }
}

customElements.define("materia-tabs-editor", MateriaTabsEditor);
