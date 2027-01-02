import { html } from "lit";
import { SmartEditorBase, DISABLED_FIELD } from "../../utils/smart-editor.js";
import { choiceField } from "../../utils/choice-field.js";
import { t } from "../../utils/i18n.js";
import { cardNames } from "../../utils/card-list-editor.js";
import { arrangementOf, columnsOf, followGrow, withArrangement } from "./layout.js";

const LAST = "last";

class MateriaStackEditor extends SmartEditorBase {
  /** What an earlier arrangement used, for when the user goes back to it. */
  _kept = {};

  _formData() {
    const { grow, ...config } = this._config;
    return {
      gap: 16,
      joined: false,
      ...config,
      arrangement: arrangementOf(config),
      columns: columnsOf(config),
      // The card uses the last card for all other values.
      grow: Number.isInteger(grow) ? String(grow) : LAST,
    };
  }

  _setField(name, value) {
    if (name === "grow") value = value === LAST || value == null ? undefined : Number(value);
    super._setField(name, value);
  }

  _arrange(value) {
    const { columns, grow } = this._config;
    if (columnsOf(this._config) > 1) this._kept.columns = columns;
    if (grow !== undefined) this._kept.grow = grow;
    this._commit(withArrangement(this._config, value, this._kept));
  }

  get _cards() {
    return Array.isArray(this._config.cards) ? this._config.cards : [];
  }

  get _sections() {
    const { arrangement, columns, joined } = this._formData();
    return [
      {
        title: "ed_layout",
        icon: "mdi:view-dashboard-outline",
        belowList: true,
        fields: [
          choiceField(this, {
            name: "arrangement",
            label: "ed_ly_arrangement",
            options: [["column", "e_stack", "mdi:view-sequential"], ["row", "e_row", "mdi:view-column"], ["grid", "e_grid", "mdi:view-grid"]],
            write: (value) => this._arrange(value),
          }),
          ...(arrangement === "grid"
            ? [
                choiceField(this, {
                  name: "columns",
                  label: "f_columns",
                  sub: true,
                  // A number from YAML can be higher.
                  options: [...new Set([2, 3, 4, columns])].map((n) => [n, String(n)]),
                  write: (value) => this._setField("columns", value),
                }),
              ]
            : []),
          { name: "joined", label: "ed_ly_connect", selector: { boolean: {} } },
          ...(joined ? [] : [{ name: "gap", label: "ed_ly_gap", sub: true, selector: { number: { min: 0, max: 64, mode: "box", unit_of_measurement: "px" } } }]),
          ...(arrangement === "column" && !joined
            ? [
                {
                  name: "grow",
                  label: "ed_ly_grow",
                  required: true,
                  selector: {
                    select: {
                      mode: "dropdown",
                      options: [{ value: LAST, label: "ed_ly_last" }, ...cardNames(this._cards, this.hass).map((label, i) => ({ value: String(i), label }))],
                    },
                  },
                },
              ]
            : []),
        ],
      },
      { title: "e_disabled", belowList: true, fields: [DISABLED_FIELD] },
    ];
  }

  _renderExtra() {
    return html`<materia-card-list-editor
      .hass=${this.hass}
      .lovelace=${this.lovelace}
      .cards=${this._cards}
      .label=${t("ed_cards", this.hass)}
      conditions
      @value-changed=${(e) => {
        e.stopPropagation();
        const cards = e.detail.value;
        const next = { ...this._config, cards };
        delete this._kept.grow;
        if (Number.isInteger(next.grow)) next.grow = followGrow(next.grow, this._cards, cards);
        if (next.grow === undefined) delete next.grow;
        this._commit(next);
      }}
    ></materia-card-list-editor>`;
  }
}

customElements.define("materia-stack-editor", MateriaStackEditor);
