import { html, css } from "lit";
import { computeHelper, computeLabel } from "./editor-helpers.js";
import { localize, t } from "./i18n.js";

const SCHEMA = [
  { name: "state", required: true, helper: "e_use_defaul_for", selector: { text: {} } },
  { name: "tap_action", label: "sched_action", selector: { ui_action: {} } },
];

/** The editor list for `tap_action_map`: one action per state of the entity. */
export const ActionMapMixin = (Base) =>
  class extends Base {
    static properties = { _mapExpanded: { state: true }, _actionRows: { state: true } };

    static mapStyles = css`
      .section-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        margin-top: 16px;
        font-weight: 600;
        font-size: 14px;
      }
      .mapping-card {
        border: 1px solid var(--divider-color, rgba(0, 0, 0, 0.12));
        border-radius: 12px;
        margin-top: 8px;
        overflow: hidden;
      }
      .mapping-header {
        display: flex;
        align-items: center;
        gap: 4px;
        padding: 4px 4px 4px 12px;
        background: var(--secondary-background-color, rgba(0, 0, 0, 0.04));
      }
      .mapping-header span {
        flex: 1;
        font-size: 13px;
        font-weight: 500;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .mapping-body {
        padding: 8px 12px 12px;
      }
      .mapping-body materia-form {
        display: block;
        width: 100%;
      }
    `;

    setConfig(config) {
      super.setConfig(config);
      // The editor keeps the rows here, so a row without an action stays in the list.
      this._actionRows ??= Object.entries(config.tap_action_map || {}).map(([state, tap_action]) => ({ state, tap_action }));
    }

    _renderActionMap() {
      return html`
        <div class="section-header">
          <span>${t("e_action_mappings", this.hass)}</span>
          <ha-icon-button .label=${t("e_mapping_add", this.hass)} @click=${this._addMapping}>
            <ha-icon icon="mdi:plus"></ha-icon>
          </ha-icon-button>
        </div>
        ${this._actionRows.map(
          (row, i) => html`
            <div class="mapping-card">
              <div class="mapping-header">
                <span>${row.state || t("e_mapping_n", this.hass, { n: i + 1 })}</span>
                <ha-icon-button @click=${() => (this._mapExpanded = this._mapExpanded === i ? null : i)}>
                  <ha-icon icon=${this._mapExpanded === i ? "mdi:chevron-up" : "mdi:chevron-down"}></ha-icon>
                </ha-icon-button>
                <ha-icon-button @click=${() => this._removeMapping(i)}>
                  <ha-icon icon="mdi:delete"></ha-icon>
                </ha-icon-button>
              </div>
              ${this._mapExpanded === i
                ? html`<div class="mapping-body">
                    <materia-form
                      .hass=${this.hass}
                      .data=${row}
                      .schema=${localize(SCHEMA, this.hass)}
                      .computeLabel=${computeLabel}
                      .computeHelper=${computeHelper}
                      @value-changed=${(e) => {
                        e.stopPropagation();
                        this._writeMappings(this._actionRows.map((r, n) => (n === i ? { ...r, ...e.detail.value } : r)));
                      }}
                    ></materia-form>
                  </div>`
                : ""}
            </div>
          `
        )}
      `;
    }

    _addMapping() {
      this._mapExpanded = this._actionRows.length;
      this._actionRows = [...this._actionRows, { state: "" }];
    }

    _removeMapping(i) {
      this._mapExpanded = null;
      this._writeMappings(this._actionRows.filter((_, n) => n !== i));
    }

    _writeMappings(rows) {
      this._actionRows = rows;
      const map = Object.fromEntries(rows.filter((r) => r.state && r.tap_action).map((r) => [r.state, r.tap_action]));
      const next = { ...this._config };
      if (Object.keys(map).length) next.tap_action_map = map;
      else delete next.tap_action_map;
      this._commit(next);
    }
  };
