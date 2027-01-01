import { html } from "lit";
import { SmartEditorBase, DISABLED_FIELD } from "../../utils/smart-editor.js";
import { choiceField } from "../../utils/choice-field.js";
import { stateSelector } from "../../utils/editor-helpers.js";
import { itemListField, textItem } from "../../utils/item-list.js";
import { t } from "../../utils/i18n.js";

const text = { text: {} };

class MateriaCarouselEditor extends SmartEditorBase {
  /** The rule of the card: `carousel`, then the old `wrap`, then the name of the card. */
  _formData() {
    const c = this._config ?? {};
    return { sort_history_days: 30, ...c, carousel: c.carousel != null ? !!c.carousel : c.wrap != null ? !c.wrap : c.type === "custom:materia-carousel" };
  }

  _setCarousel(value) {
    const { wrap, ...rest } = this._config;
    this._commit({ ...rest, carousel: value });
  }

  get _sections() {
    const { entity, items, sort_by_history: sorted } = this._config ?? {};
    // A tile with its own entity does not use the entity of the card.
    const ownEntities = Array.isArray(items) && items.some((item) => item?.entity);
    return [
      {
        title: "e_content",
        fields: [
          ...(entity || !ownEntities ? [{ name: "entity", label: "ed_ca_entity", helper: "ed_ca_entity_help", selector: { entity: {} } }] : []),
          ...(entity
            ? [
                { name: "attribute", top: true, sub: true, helper: "ed_btn_attribute_help", selector: { attribute: { entity_id: entity } } },
                { name: "multi_select", label: "e_multi_select_state", top: true, sub: true, selector: { boolean: {} } },
              ]
            : []),
        ],
      },
      {
        title: "e_behavior",
        icon: "mdi:sort",
        fields: [
          { name: "sort_by_history", label: "ed_ca_sort", selector: { boolean: {} } },
          ...(sorted
            ? [{ name: "sort_history_days", label: "ed_ca_days", sub: true, selector: { number: { min: 1, max: 365, mode: "box", unit_of_measurement: t("ed_ca_days_unit", this.hass) } } }]
            : []),
        ],
      },
      {
        title: "e_appearance",
        fields: [
          choiceField(this, {
            name: "carousel",
            label: "ed_ly_arrangement",
            options: [[false, "ed_ca_grid"], [true, "ed_ca_scroll"]],
            write: (value) => this._setCarousel(value),
          }),
          { name: "color", label: "ed_ca_color", color: true, template: true, selector: text },
          { name: "color_on", label: "ed_ca_color_on", color: true, template: true, selector: text },
        ],
      },
      { title: "e_advanced", fields: [DISABLED_FIELD] },
    ];
  }

  /** `match` is for a tile with its own entity, `value` for the entity of the card. */
  _itemSchema = (item) => [
    { name: "label", label: "ed_btn_text", selector: text },
    { name: "icon", selector: { icon: {} } },
    { name: "secondary", label: "e_second_text_templa", selector: text },
    ...(item?.entity ? [] : [{ name: "value", label: "ed_ca_value", helper: "ed_ca_value_help", selector: stateSelector(this._config.entity) }]),
    { name: "entity", label: "ed_bg_own_entity", helper: "ed_ca_own_entity_help", selector: { entity: {} } },
    ...(item?.entity ? [{ name: "match", label: "ed_ca_match", helper: "ed_ca_match_help", selector: stateSelector(item.entity) }] : []),
    { name: "tap_action", label: "ed_own_action", helper: "ed_ca_action_help", selector: { ui_action: { default_action: "none" } } },
  ];

  _renderExtra() {
    return itemListField(this, "items", this._config?.items, {
      schema: this._itemSchema,
      ...textItem,
      itemLabel: (item, i) => (typeof item === "string" ? item : item.label) || item.value || t("e_item_n", this.hass, { n: i + 1 }),
      newItem: () => ({ label: "" }),
      min: 1,
      addLabel: "ed_ca_tiles",
      addText: "ed_ca_add",
    });
  }
}

customElements.define("materia-carousel-editor", MateriaCarouselEditor);
