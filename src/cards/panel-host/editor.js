import { html } from "lit";
import { choiceField } from "../../utils/choice-field.js";
import { isTemplate, SmartEditorBase } from "../../utils/smart-editor.js";
import { t } from "../../utils/i18n.js";
import { openersOf, withPanels } from "./openers.js";
import "../../utils/card-list-editor.js";
import "../../utils/panels-editor.js";

const DEFAULT_TIMEOUT = 30;

/** Materia opens this panel from each volume button, without an action in the config. */
const VOLUME = "volume";

const readable = (text) => typeof text === "string" && !!text.trim() && !isTemplate(text);

class MateriaPanelHostEditor extends SmartEditorBase {
  _formData() {
    const data = { timeout: DEFAULT_TIMEOUT, gap: 16, ...this._config };
    return { ...data, mode: data.mode === "sheet" ? "sheet" : "inline", close_itself: Number(data.timeout) > 0 };
  }

  get _sections() {
    const { mode, close_itself: closes } = this._formData();
    return [
      { title: "e_content", icon: "mdi:card-text-outline", fields: [{ name: "cards", render: () => this._cardList() }] },
      {
        title: "ed_panels",
        icon: "mdi:dock-window",
        fields: [
          { name: "panels", render: () => this._panelList() },
          choiceField(this, {
            name: "mode",
            label: "ed_ph_mode",
            options: [["inline", "ed_ph_inline"], ["sheet", "ed_ph_sheet"]],
            write: (value) => this._setField("mode", value),
          }),
          // A pop-up does not close by itself.
          ...(mode === "inline" ? [{ name: "close_itself", label: "ed_ph_close_itself", selector: { boolean: {} } }] : []),
          ...(mode === "inline" && closes
            ? [{ name: "timeout", label: "ed_ph_seconds", sub: true, selector: { number: { min: 1, max: 300, step: 1, mode: "box", unit_of_measurement: "s" } } }]
            : []),
        ],
      },
      {
        title: "e_appearance",
        icon: "mdi:palette-outline",
        fields: [{ name: "gap", label: "ed_ph_gap", selector: { number: { min: 0, max: 64, mode: "box", unit_of_measurement: "px" } } }],
      },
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
      .describe=${(id) => this._openedBy(id)}
      @value-changed=${(e) => {
        e.stopPropagation();
        this._commit(withPanels(this._config, e.detail.value));
      }}
    ></materia-panels-editor>`;
  }

  /** The buttons that open the panel, for the second line of its row. */
  _openedBy(id) {
    const names = openersOf(this._config, id).map((opener) => this._nameOf(opener));
    if (names.length) return t("ed_ph_opened_by", this.hass, { names: [...new Set(names)].join(", ") });
    return id === VOLUME ? "" : t("ed_ph_not_opened", this.hass);
  }

  _nameOf(opener) {
    const own = [opener.name, opener.label, opener.title, opener.heading].find(readable);
    return own || this.hass.states[opener.entity]?.attributes.friendly_name || t("ed_ph_button", this.hass);
  }
}

customElements.define("materia-panel-host-editor", MateriaPanelHostEditor);
