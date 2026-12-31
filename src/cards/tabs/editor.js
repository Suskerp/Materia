import { html } from "lit";
import { SmartEditorBase, DISABLED_FIELD } from "../../utils/smart-editor.js";
import { itemListField } from "../../utils/item-list.js";
import "../../utils/card-list-editor.js";
import { t } from "../../utils/i18n.js";
import { showEditedTab } from "./index.js";

class MateriaTabsEditor extends SmartEditorBase {
  disconnectedCallback() {
    super.disconnectedCallback();
    showEditedTab(null);
  }

  _formData() {
    return { vertical: true, ...this._config };
  }

  get _sections() {
    return [
      {
        title: "e_tabs",
        icon: "mdi:tab",
        fields: [
          {
            name: "entity",
            label: "e_entity_holdin_select3",
            helper: "e_leave_empty_for",
            selector: { entity: { domain: ["input_select", "select", "input_text"] } },
          },
          { name: "attribute", label: "e_attrib_instea_state", selector: { text: {} } },
          { name: "vertical", label: "e_vertic_rail_off", selector: { boolean: {} } },
          { name: "variant", label: "e_tabs_variant", selector: { select: { mode: "dropdown", options: [{ value: "connected", label: "e_tabs_connected" }, { value: "secondary", label: "e_tabs_secondary" }] } } },
          { name: "fill", label: "e_tabs_fill", selector: { boolean: {} } },
          { name: "selected", label: "e_tabs_selected", helper: "e_tabs_selected_help", template: true, selector: { text: {} } },
          { name: "preset", label: "e_tabs_preset", selector: { select: { mode: "dropdown", options: [{ value: "secondary", label: "e_tabs_preset_secondary" }, { value: "primary", label: "e_tabs_preset_primary" }] } } },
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
      { name: "label", selector: { text: {} } },
      { name: "value", label: "e_value_entity_state", selector: { text: {} } },
      { name: "icon", selector: { icon: {} } },
      { name: "count", label: "e_tabs_count", selector: { template: {} } },
      { name: "max_height", label: "e_tab_max_height", helper: "e_tab_max_height_help", selector: { text: {} } },
      { name: "tap_action", label: "e_action_overri_select2", selector: { ui_action: { default_action: "none" } } },
    ];
  }

  get _buttonSchema() {
    return [
      { name: "name", label: "e_name", selector: { text: {} } },
      { name: "icon", selector: { icon: {} } },
      { name: "active", label: "e_active_templa_overri", selector: { template: {} } },
      { name: "disabled_when", label: "e_disabl_when", selector: { condition: {} } },
      { name: "tap_action", label: "sched_action", selector: { ui_action: { default_action: "none" } } },
    ];
  }

  _itemCards(item) {
    if (Array.isArray(item?.cards)) return item.cards;
    return item?.card ? [item.card] : [];
  }

  /** Buttons only exist on the horizontal bar, so their list only shows there. */
  _renderExtra() {
    const horizontal = this._config.vertical === false || this._config.variant === "secondary";
    const name = (key) => (item, i) => item.label || item.name || item.value || t(key, this.hass, { n: i + 1 });
    return html`
      ${itemListField(this, "items", this._config.items, {
        schema: this._itemSchema,
        itemLabel: name("e_tab_n"),
        toForm: (item) => ({ ...item, max_height: [item.max_height ?? ""].flat().join(", ") }),
        fromForm: (item, value) => {
          const next = { ...item, ...value };
          if (!next.max_height) delete next.max_height;
          return next;
        },
        itemExtra: (item, update) => this._renderCards(item, update),
        newItem: () => ({ label: "", value: "", icon: "" }),
        min: 1,
        // The preview shows the tab that is open here.
        onOpen: showEditedTab,
        addLabel: "e_tabs",
        addText: "ed_add_tab",
      })}
      ${horizontal
        ? itemListField(this, "buttons", this._config.buttons, {
            schema: this._buttonSchema,
            itemLabel: name("e_button_n"),
            newItem: () => ({ name: "", icon: "" }),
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
      .addButton=${cards.length > 0}
      @value-changed=${(e) => {
        e.stopPropagation();
        const { card, ...rest } = item;
        update({ ...rest, cards: e.detail.value });
      }}
    ></materia-card-list-editor>`;
  }

}

customElements.define("materia-tabs-editor", MateriaTabsEditor);
