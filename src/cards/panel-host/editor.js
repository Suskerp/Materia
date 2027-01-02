import { html } from "lit";
import { choiceField } from "../../utils/choice-field.js";
import { mediaAttributesSection } from "../../utils/media-attributes-editor.js";
import { isPlayer } from "../../utils/media-editor-model.js";
import { SmartEditorBase } from "../../utils/smart-editor.js";
import { t } from "../../utils/i18n.js";
import { openedBy, withPanels } from "./openers.js";
import "../../utils/card-list-editor.js";
import "../../utils/panels-editor.js";

const DEFAULT_TIMEOUT = 30;
const pixels = { number: { min: 0, max: 64, mode: "box", unit_of_measurement: "px" } };
const COLOR_OPTIONS = ["entity", "image"];

class MateriaPanelHostEditor extends SmartEditorBase {
  _formData() {
    const data = { timeout: DEFAULT_TIMEOUT, gap: 16, ...this._config };
    return { padding: data.background ? 16 : 0, ...data, mode: data.mode === "sheet" ? "sheet" : "inline", colors: this._colorsFrom, close_itself: Number(data.timeout) > 0 };
  }

  /** Where the colors come from: none, entity or image. */
  get _colorsFrom() {
    return COLOR_OPTIONS.find((option) => this._config?.[option]) ?? this._chosen ?? "none";
  }

  _chooseColors(from) {
    const config = { ...this._config };
    this._old ??= {};
    for (const option of COLOR_OPTIONS) {
      if (config[option]) this._old[option] = config[option];
      delete config[option];
    }
    if (this._old[from]) config[from] = this._old[from];
    this._chosen = from;
    if (JSON.stringify(config) !== JSON.stringify(this._config)) this._commit(config);
    else this.requestUpdate();
  }

  get _sections() {
    const { mode, layout, colors, background, close_itself: closes } = this._formData();
    // The kiosk is not ready, so the editor does not offer it. A config that has it keeps it.
    const kiosk = layout === "kiosk";
    const player = isPlayer(this._config?.entity);
    const inline = kiosk || mode === "inline";
    return [
      { title: "e_content", icon: "mdi:card-text-outline", fields: [{ name: "cards", render: () => this._cardList() }] },
      {
        title: "ed_ph_colors",
        icon: "mdi:palette-swatch-outline",
        fields: [
          choiceField(this, {
            name: "colors",
            label: "ed_ph_colors_from",
            options: [["none", "ed_ph_colors_none"], ["entity", "ed_ph_colors_entity"], ["image", "ed_ph_colors_image"]],
            write: (value) => this._chooseColors(value),
          }),
          ...(colors === "entity"
            ? [{ name: "entity", label: "ed_ph_entity", helper: "ed_ph_entity_help", sub: true, selector: { entity: { domain: ["media_player", "person", "camera", "image"] } } }]
            : []),
          ...(colors === "image" ? [{ name: "image", label: "ed_ph_image", helper: "ed_ph_image_help", sub: true, selector: { text: {} } }] : []),
        ],
      },
      {
        title: "ed_panels",
        icon: "mdi:dock-window",
        fields: [
          { name: "panels", render: () => this._panelList() },
          ...(kiosk
            ? []
            : [
                choiceField(this, {
                  name: "mode",
                  label: "ed_ph_mode",
                  options: [["inline", "ed_ph_inline"], ["sheet", "ed_ph_sheet"]],
                  write: (value) => this._setField("mode", value),
                }),
              ]),
          // A pop-up does not close by itself.
          ...(inline ? [{ name: "close_itself", label: "ed_ph_close_itself", selector: { boolean: {} } }] : []),
          ...(inline && closes
            ? [{ name: "timeout", label: "ed_ph_seconds", sub: true, selector: { number: { min: 1, max: 300, step: 1, mode: "box", unit_of_measurement: "s" } } }]
            : []),
        ],
      },
      {
        title: "e_appearance",
        icon: "mdi:palette-outline",
        fields: [
          { name: "background", label: "e_draw_surfac", selector: { boolean: {} } },
          ...(background || kiosk ? [{ name: "padding", label: "e_paddin_px", sub: true, selector: pixels }] : []),
          { name: "gap", label: "ed_ph_gap", selector: pixels },
        ],
      },
      ...(player
        ? [
            {
              title: "ed_ph_stream",
              icon: "mdi:radio",
              fields: [
                { name: "live_entity", label: "ed_ph_live_entity", helper: "ed_ph_live_entity_help", selector: { entity: { domain: "media_player" } } },
                ...(this._config.live_entity
                  ? [{ name: "live_sources", label: "ed_ph_live_sources", helper: "ed_ph_live_sources_help", sub: true, selector: { select: { multiple: true, custom_value: true, mode: "dropdown", options: this._sources() } } }]
                  : []),
              ],
            },
            mediaAttributesSection(this),
          ]
        : []),
    ];
  }

  /** The switch "Close by itself" writes `timeout`, where 0 is off. */
  _setField(name, value) {
    if (name !== "close_itself") {
      super._setField(name, value);
      return;
    }
    if (value) super._setField("timeout", this._seconds);
    else {
      this._seconds = this._config.timeout;
      super._setField("timeout", 0);
    }
  }

  _sources() {
    const { source, source_list: list } = this.hass?.states[this._config.entity]?.attributes ?? {};
    return [...new Set([...(Array.isArray(list) ? list : []), source].filter(Boolean).map(String))];
  }

  _cardList() {
    return html`<materia-card-list-editor
      .hass=${this.hass}
      .lovelace=${this.lovelace}
      .cards=${Array.isArray(this._config.cards) ? this._config.cards : []}
      .label=${t("ed_cards", this.hass)}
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

customElements.define("materia-panel-host-editor", MateriaPanelHostEditor);
