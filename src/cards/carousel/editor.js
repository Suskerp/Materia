import { html } from "lit";
import { SmartEditorBase, DISABLED_FIELD } from "../../utils/smart-editor.js";
import { itemListField } from "../../utils/item-list.js";
import { t } from "../../utils/i18n.js";

class MateriaCarouselEditor extends SmartEditorBase {
  _formData() {
    return { ...this._config };
  }

  get _sections() {
    const sortable = !!this._config?.sort_by_history;
    // A tracked entity and per-item entities are two DIFFERENT ways of
    // reading selection — mutually exclusive in practice, since an item's
    // own entity already wins per-tile (see _tap/render). Showing the
    // tracked-entity fields on a card that's fully per-item (a room of
    // independent booleans) is just noise nobody needs to read past.
    const hasItemEntities = (this._config?.items || []).some((i) => i.entity);
    return [
      {
        title: "e_content",
        icon: "mdi:card-text-outline",
        fields: [
          ...(hasItemEntities
            ? []
            : [
                {
                  name: "entity",
                  label: "e_entity_holdin_select",
                  helper: "e_only_needed_when",
                  selector: { entity: {} },
                },
                { name: "attribute", label: "e_attrib_instea_state", selector: { text: {} } },
                { name: "multi_select", label: "e_multi_select_state", selector: { boolean: {} } },
              ]),
          {
            name: "carousel",
            label: "e_carous_horizo_scroll",
            selector: { boolean: {} },
          },
        ],
      },
      {
        title: "e_auto_sort",
        icon: "mdi:sort-variant",
        fields: [
          {
            name: "sort_by_history",
            label: "e_sort_by_pick",
            helper: "e_reads_tracke_entity",
            selector: { boolean: {} },
          },
          ...(sortable
            ? [{
                name: "sort_history_days",
                label: "e_histor_window_in",
                default: 30,
                selector: { number: { min: 1, max: 365, mode: "box" } },
              }]
            : []),
        ],
      },
      {
        title: "e_appearance",
        icon: "mdi:palette-outline",
        fields: [
          { name: "color", label: "e_select_tile_color", color: true, template: true, selector: { text: {} } },
          { name: "color_on", label: "e_select_tile_text", color: true, template: true, selector: { text: {} } },
        ],
      },
      {
        title: "e_disabled",
        icon: "mdi:cancel",
        expanded: false,
        fields: [DISABLED_FIELD],
      },
    ];
  }

  get _itemSchema() {
    return [
      { name: "label", template: true, selector: { text: {} } },
      { name: "icon", template: true, selector: { icon: {} } },
      { name: "secondary", label: "e_second_line_option", selector: { text: {} } },
      {
        name: "entity",
        label: "e_entity_option_tile",
        helper: "e_room_s_own",
        selector: { entity: {} },
      },
      { name: "value", label: "e_value_when_there", selector: { text: {} } },
      { name: "match", label: "e_carousel_match", helper: "e_carousel_match_help", selector: { text: {} } },
      {
        name: "tap_action",
        label: "e_action_overri_defaul",
        selector: { ui_action: { default_action: "none" } },
      },
    ];
  }

  _renderExtra() {
    return itemListField(this, "items", this._config?.items, {
      schema: this._itemSchema,
      itemLabel: (item, i) => item.label || item.value || t("e_item_n", this.hass, { n: i + 1 }),
      newItem: () => ({ label: "", icon: "" }),
      min: 1,
      addLabel: "e_items",
      addText: "ed_add_item",
    });
  }

}

customElements.define("materia-carousel-editor", MateriaCarouselEditor);
