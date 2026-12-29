import { html, css } from "lit";
import { computeLabel, sortableList } from "../../utils/editor-helpers.js";
import { SmartEditorBase, DISABLED_FIELD } from "../../utils/smart-editor.js";
import "../../utils/card-list-editor.js";
import { localize, t } from "../../utils/i18n.js";

class MateriaTabsEditor extends SmartEditorBase {
  static properties = {
    _expanded: { state: true },
  };

  static styles = [
    SmartEditorBase.styles,
    css`
      .options-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        margin-top: 16px;
        font-weight: 600;
        font-size: 14px;
      }
      .option-card {
        border: 1px solid var(--divider-color, rgba(0, 0, 0, 0.12));
        border-radius: 12px;
        margin-top: 8px;
        overflow: hidden;
      }
      .option-header {
        display: flex;
        align-items: center;
        gap: 4px;
        padding: 4px 4px 4px 12px;
        background: var(--secondary-background-color, rgba(0, 0, 0, 0.04));
      }
      .option-header span {
        flex: 1;
        font-size: 13px;
        font-weight: 500;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .option-body {
        padding: 8px 12px 12px;
        display: flex;
        flex-direction: column;
        gap: 8px;
      }
      .option-body materia-form {
        display: block;
        width: 100%;
      }
    `,
  ];

  setConfig(config) {
    super.setConfig(config);
    this._expanded ??= null;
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
      { name: "tap_action", label: "e_action_overri_select2", selector: { ui_action: { default_action: "none" } } },
    ];
  }

  _itemCards(item) {
    if (Array.isArray(item?.cards)) return item.cards;
    return item?.card ? [item.card] : [];
  }

  _renderExtra() {
    const items = this._config.items || [];
    return html`
      <div class="options-header">
        <span>${t("e_tabs", this.hass)}</span>
        <ha-icon-button @click=${this._addItem}>
          <ha-icon icon="mdi:plus"></ha-icon>
        </ha-icon-button>
      </div>

      ${sortableList(
        (from, to) => this._moveItem(from, to),
        items.map(
          (item, i) => html`
            <div class="option-card">
              <div class="option-header">
                <ha-icon class="drag-handle" icon="mdi:drag"></ha-icon>
                <span>${item.label || item.value || t("e_tab_n", this.hass, { n: i + 1 })}</span>
                <ha-icon-button @click=${() => this._toggleExpand(i)}>
                  <ha-icon icon=${this._expanded === i ? "mdi:chevron-up" : "mdi:chevron-down"}></ha-icon>
                </ha-icon-button>
                <ha-icon-button @click=${() => this._removeItem(i)}>
                  <ha-icon icon="mdi:delete"></ha-icon>
                </ha-icon-button>
              </div>
              ${this._expanded === i ? this._renderItemBody(item, i) : ""}
            </div>
          `
        )
      )}
    `;
  }

  _renderItemBody(item, i) {
    const cards = this._itemCards(item);
    return html`
      <div class="option-body">
        <materia-form
          .hass=${this.hass}
          .data=${item}
          .schema=${localize(this._itemSchema, this.hass)}
          .computeLabel=${computeLabel}
          @value-changed=${(e) => this._updateItem(i, e.detail.value)}
        ></materia-form>

        <materia-card-list-editor
          .hass=${this.hass}
          .lovelace=${this.lovelace}
          .cards=${cards}
          .label=${"e_tab_cards"}
          .addButton=${cards.length > 0}
          @value-changed=${(e) => {
            e.stopPropagation();
            this._writeCards(i, e.detail.value);
          }}
        ></materia-card-list-editor>
      </div>
    `;
  }

  /** All card writes normalize onto `cards` (dropping one-card `card`
   *  sugar), so the editor and the card read the same key. */
  _writeCards(i, cards) {
    const items = [...(this._config.items || [])];
    const item = { ...items[i], cards };
    delete item.card;
    items[i] = item;
    this._commit({ ...this._config, items });
  }

  _addItem() {
    const items = [...(this._config.items || []), { label: "", value: "", icon: "" }];
    this._expanded = items.length - 1;
    this._commit({ ...this._config, items });
  }

  _removeItem(index) {
    const items = [...(this._config.items || [])];
    items.splice(index, 1);
    if (this._expanded === index) this._expanded = null;
    this._commit({ ...this._config, items });
  }

  _moveItem(from, to) {
    const items = [...(this._config.items || [])];
    const [m] = items.splice(from, 1);
    items.splice(to, 0, m);
    if (this._expanded === from) this._expanded = to;
    this._commit({ ...this._config, items });
  }

  _updateItem(index, value) {
    const items = [...(this._config.items || [])];
    // Spread preserves keys the form doesn't manage (cards, card).
    items[index] = { ...items[index], ...value };
    this._commit({ ...this._config, items });
  }

  _toggleExpand(i) {
    this._expanded = this._expanded === i ? null : i;
  }
}

customElements.define("materia-tabs-editor", MateriaTabsEditor);
