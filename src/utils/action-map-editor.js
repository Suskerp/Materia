import { html } from "lit";
import { stateSelector } from "./editor-helpers.js";
import { t } from "./i18n.js";
import "./item-list.js";

const schema = (entity, hass) => [
  {
    name: "state",
    required: true,
    helper: "e_use_defaul_for",
    selector: stateSelector(entity, { extra_options: [{ value: "default", label: t("ed_state_other", hass) }] }),
  },
  { name: "tap_action", label: "sched_action", selector: { ui_action: {} } },
];

/** The editor list for `tap_action_map`: one action per state of the entity. */
export const ActionMapMixin = (Base) =>
  class extends Base {
    static properties = { _actionRows: { state: true } };

    setConfig(config) {
      super.setConfig(config);
      // The editor keeps the rows here, so a row without an action stays in the list.
      this._actionRows ??= Object.entries(config.tap_action_map || {}).map(([state, tap_action]) => ({ state, tap_action }));
    }

    /** The list, as a field for the actions of the editor. */
    get _actionMapField() {
      return { name: "tap_action_map", render: () => this._renderActionMap() };
    }

    _renderActionMap() {
      return html`<materia-item-list-editor
        .hass=${this.hass}
        .items=${this._actionRows}
        .schema=${schema(this._config.entity, this.hass)}
        .itemLabel=${(row, i) => (row.state === "default" ? t("ed_state_other", this.hass) : row.state) || t("e_mapping_n", this.hass, { n: i + 1 })}
        .newItem=${() => ({ state: "" })}
        addLabel="e_action_mappings"
        addText="e_mapping_add"
        @value-changed=${(e) => {
          e.stopPropagation();
          this._writeMappings(e.detail.value);
        }}
      ></materia-item-list-editor>`;
    }

    _writeMappings(rows) {
      this._actionRows = rows;
      const map = Object.fromEntries(rows.filter((r) => r.state && r.tap_action).map((r) => [r.state, r.tap_action]));
      const next = { ...this._config };
      if (Object.keys(map).length) next.tap_action_map = map;
      else delete next.tap_action_map;
      // A new row without an action does not change the card.
      if (JSON.stringify(next) !== JSON.stringify(this._config)) this._commit(next);
    }
  };
