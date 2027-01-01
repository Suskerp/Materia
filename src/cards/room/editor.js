import { html } from "lit";
import { SmartEditorBase } from "../../utils/smart-editor.js";
import { buttonFields, buttonSource, cardDefaults, colorFields, sliderFields, textFields } from "../card/fields.js";
import { choiceField } from "../../utils/choice-field.js";
import "../../utils/card-list-editor.js";

class MateriaRoomEditor extends SmartEditorBase {
  _formData() {
    return { columns: 2, button_source: buttonSource(this._config), ...cardDefaults(this._config, this.hass) };
  }

  get _sections() {
    return [
      {
        title: "e_content",
        icon: "mdi:card-text-outline",
        fields: [
          { name: "entity", required: true, selector: { entity: {} } },
          { name: "name", template: true, selector: { text: {} } },
          ...textFields(this),
          ...sliderFields(this),
          ...buttonFields(this),
        ],
      },
      {
        title: "e_room_cards",
        icon: "mdi:view-grid-outline",
        fields: [
          choiceField(this, {
            name: "columns",
            label: "e_room_columns",
            options: [[1, "1"], [2, "2"]],
            write: (value) => this._setField("columns", value),
          }),
          { name: "cards", render: (cards) => this._cardList(cards) },
        ],
      },
      {
        title: "e_appearance",
        icon: "mdi:palette-outline",
        fields: [
          {
            name: "icon",
            template: true,
            selector: { icon: {} },
            context: { icon_entity: "entity" },
          },
          { name: "icon_color", label: "ed_mn_icon_color", color: true, template: true, selector: { text: {} } },
          ...colorFields(this),
        ],
      },
      {
        title: "e_actions",
        icon: "mdi:gesture-tap",
        fields: [
          { name: "tap_action", selector: { ui_action: { default_action: "toggle" } } },
        ],
      },
    ];
  }

  _cardList(cards) {
    return html`<materia-card-list-editor
      .hass=${this.hass}
      .lovelace=${this.lovelace}
      .cards=${cards}
      @value-changed=${(e) => {
        e.stopPropagation();
        this._commit({ ...this._config, cards: e.detail.value });
      }}
    ></materia-card-list-editor>`;
  }
}

customElements.define("materia-room-editor", MateriaRoomEditor);
