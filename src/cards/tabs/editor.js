import { html, css } from "lit";
import { computeHelper, computeLabel, sortableList } from "../../utils/editor-helpers.js";
import { SmartEditorBase, DISABLED_FIELD } from "../../utils/smart-editor.js";
import "../../utils/card-list-editor.js";
import { localize, t } from "../../utils/i18n.js";
import { showEditedTab } from "./index.js";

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

  /** The preview follows the tab that is open here. */
  updated(changed) {
    super.updated?.(changed);
    if (changed.has("_expanded")) showEditedTab(this._expanded?.key === "items" ? this._expanded.i : null);
  }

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
    return html`
      ${this._renderList("items", "e_tabs", "e_tab_n", (item, i) => this._renderItemBody(item, i))}
      ${horizontal
        ? this._renderList("buttons", "e_tabs_buttons", "e_button_n", (button, i) => html`
            <div class="option-body">${this._renderForm("buttons", this._buttonSchema, button, i)}</div>
          `)
        : ""}
    `;
  }

  _renderList(key, title, rowTitle, body) {
    const items = this._config[key] || [];
    const isOpen = (i) => this._expanded?.key === key && this._expanded.i === i;
    return html`
      <div class="options-header">
        <span>${t(title, this.hass)}</span>
        <ha-icon-button @click=${() => this._addItem(key)}>
          <ha-icon icon="mdi:plus"></ha-icon>
        </ha-icon-button>
      </div>

      ${sortableList(
        (from, to) => this._moveItem(key, from, to),
        items.map(
          (item, i) => html`
            <div class="option-card">
              <div class="option-header">
                <ha-icon class="drag-handle" icon="mdi:drag"></ha-icon>
                <span>${item.label || item.name || item.value || t(rowTitle, this.hass, { n: i + 1 })}</span>
                <ha-icon-button @click=${() => (this._expanded = isOpen(i) ? null : { key, i })}>
                  <ha-icon icon=${isOpen(i) ? "mdi:chevron-up" : "mdi:chevron-down"}></ha-icon>
                </ha-icon-button>
                <ha-icon-button .disabled=${key === "items" && items.length < 2} @click=${() => this._removeItem(key, i)}>
                  <ha-icon icon="mdi:delete"></ha-icon>
                </ha-icon-button>
              </div>
              ${isOpen(i) ? body(item, i) : ""}
            </div>
          `
        )
      )}
    `;
  }

  _renderForm(key, schema, data, i) {
    return html`
      <materia-form
        .hass=${this.hass}
        .data=${data}
        .schema=${localize(schema, this.hass)}
        .computeLabel=${computeLabel}
        .computeHelper=${computeHelper}
        @value-changed=${(e) => this._updateItem(key, i, e.detail.value)}
      ></materia-form>
    `;
  }

  _renderItemBody(item, i) {
    const cards = this._itemCards(item);
    return html`
      <div class="option-body">
        ${this._renderForm("items", this._itemSchema, { ...item, max_height: [item.max_height ?? ""].flat().join(", ") }, i)}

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

  _addItem(key) {
    const added = key === "items" ? { label: "", value: "", icon: "" } : { name: "", icon: "" };
    const items = [...(this._config[key] || []), added];
    this._expanded = { key, i: items.length - 1 };
    this._commit({ ...this._config, [key]: items });
  }

  _removeItem(key, index) {
    const items = [...(this._config[key] || [])];
    if (key === "items" && items.length < 2) return; // the card needs one
    items.splice(index, 1);
    if (this._expanded?.key === key) this._expanded = null;
    this._commit({ ...this._config, [key]: items });
  }

  _moveItem(key, from, to) {
    const items = [...(this._config[key] || [])];
    const [m] = items.splice(from, 1);
    items.splice(to, 0, m);
    if (this._expanded?.key === key) this._expanded = this._expanded.i === from ? { key, i: to } : null;
    this._commit({ ...this._config, [key]: items });
  }

  _updateItem(key, index, value) {
    const items = [...(this._config[key] || [])];
    // Spread preserves keys the form doesn't manage (cards, card).
    items[index] = { ...items[index], ...value };
    if (!items[index].max_height) delete items[index].max_height;
    this._commit({ ...this._config, [key]: items });
  }
}

customElements.define("materia-tabs-editor", MateriaTabsEditor);
