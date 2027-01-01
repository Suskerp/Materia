import { html } from "lit";
import { mediaAttributesSection } from "../../utils/media-attributes-editor.js";
import { choiceField } from "../../utils/choice-field.js";
import { SmartEditorBase } from "../../utils/smart-editor.js";
import { openedBy, withPanels } from "../panel-host/openers.js";
import "../../utils/card-list-editor.js";
import "../../utils/panels-editor.js";

const DEFAULT_TIMEOUT = 10;
const pixels = { number: { min: 0, max: 64, mode: "box", unit_of_measurement: "px" } };

class MateriaArtScopeEditor extends SmartEditorBase {
  _formData() {
    const data = { layout: "stack", gap: 16, background: true, panel_timeout: DEFAULT_TIMEOUT, fill: true, ...this._config };
    return { padding: data.background === false ? 0 : 16, ...data, close_itself: Number(data.panel_timeout) > 0 };
  }

  get _sections() {
    const { layout, close_itself: closes } = this._formData();
    const kiosk = layout === "kiosk";
    return [
      {
        title: "e_content",
        fields: [
          { name: "entity", label: "ed_power_player", helper: "ed_as_player_help", required: true, selector: { entity: { domain: "media_player" } } },
          choiceField(this, {
            name: "layout",
            top: true,
            label: "ed_ly_arrangement",
            wrap: true,
            options: [["stack", "e_stack"], ["row", "e_row"], ["grid", "e_grid"], ["kiosk", "e_kiosk"]],
            write: (value) => this._setField("layout", value),
          }),
          ...(layout === "grid" ? [{ name: "columns", top: true, sub: true, placeholder: "2", helper: "ed_as_columns_help", selector: { text: {} } }] : []),
          { name: "cards", render: () => this._cardList(kiosk) },
          { name: "live", label: "e_scope_live", helper: "e_scope_live_help", selector: { template: {} } },
        ],
      },
      // Only the kiosk has panels.
      ...(kiosk
        ? [
            {
              title: "ed_panels",
              icon: "mdi:dock-right",
              fields: [
                { name: "panels", render: () => this._panelList() },
                { name: "close_itself", label: "ed_ph_close_itself", selector: { boolean: {} } },
                ...(closes
                  ? [{ name: "panel_timeout", label: "ed_ph_seconds", sub: true, selector: { number: { min: 1, max: 300, step: 1, mode: "box", unit_of_measurement: "s" } } }]
                  : []),
              ],
            },
          ]
        : []),
      {
        title: "e_appearance",
        fields: [
          ...(kiosk ? [{ name: "fill", label: "e_fill_screen_height", selector: { boolean: {} } }] : []),
          { name: "background", label: "e_draw_surfac", selector: { boolean: {} } },
          { name: "gap", label: "ed_ph_gap", selector: pixels },
          { name: "padding", label: "e_paddin_px", selector: pixels },
        ],
      },
      mediaAttributesSection(this),
    ];
  }

  /** The switch "Close by itself" writes `panel_timeout`, where 0 is off. */
  _setField(name, value) {
    if (name !== "close_itself") {
      super._setField(name, value);
      return;
    }
    if (value) super._setField("panel_timeout", this._seconds);
    else {
      this._seconds = this._config.panel_timeout;
      super._setField("panel_timeout", 0);
    }
  }

  _cardList(kiosk) {
    return html`<materia-card-list-editor
      .hass=${this.hass}
      .lovelace=${this.lovelace}
      .cards=${Array.isArray(this._config.cards) ? this._config.cards : []}
      .label=${"e_cards"}
      .hint=${kiosk ? "e_kiosk_cards_hint" : undefined}
      @value-changed=${(e) => {
        e.stopPropagation();
        this._commit({ ...this._config, cards: e.detail.value });
      }}
    ></materia-card-list-editor>`;
  }

  _panelList() {
    return html`<materia-panels-editor
      .hass=${this.hass}
      .lovelace=${this.lovelace}
      .panels=${this._config.panels}
      .describe=${(id) => openedBy(this._config, id, this.hass)}
      @value-changed=${(e) => {
        e.stopPropagation();
        this._commit(withPanels(this._config, e.detail.value));
      }}
    ></materia-panels-editor>`;
  }
}

customElements.define("materia-art-scope-editor", MateriaArtScopeEditor);
