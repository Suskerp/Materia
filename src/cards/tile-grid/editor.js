import { SmartEditorBase } from "../../utils/smart-editor.js";
import { stationsField, ACTIVE_ATTRIBUTES_SELECTOR } from "../../utils/media-editors.js";
import { choiceField } from "../../utils/choice-field.js";

/** `active: { entity, attributes }` is edited as two flat fields. */
const ACTIVE_FIELDS = { active_entity: "entity", active_attributes: "attributes" };

class MateriaTileGridEditor extends SmartEditorBase {
  _formData() {
    const c = { close_on_select: true, tile: "logo", ...this._config };
    if (c.active?.entity) c.active_entity = c.active.entity;
    if (c.active?.attributes != null) c.active_attributes = [].concat(c.active.attributes);
    return c;
  }

  _setField(name, value) {
    const key = ACTIVE_FIELDS[name];
    if (!key) return super._setField(name, value);
    const active = { ...(this._config?.active ?? {}) };
    if (value == null || value === "" || (Array.isArray(value) && !value.length)) delete active[key];
    else active[key] = value;
    super._setField("active", Object.keys(active).length ? active : undefined);
  }

  get _sections() {
    return [
      {
        title: "e_content",
        fields: [
          { name: "entity", label: "ed_power_player", helper: "ed_tg_player_help", selector: { entity: { domain: "media_player" } } },
          { name: "name", label: "e_title", selector: { text: {} } },
        ],
      },
      {
        title: "ed_tg_playing",
        icon: "mdi:music-circle-outline",
        fields: [
          { name: "active_entity", label: "ed_tg_other_player", helper: "ed_tg_other_player_help", selector: { entity: { domain: "media_player" } } },
          { name: "active_attributes", label: "ed_tg_compare", helper: "ed_tg_compare_help", selector: ACTIVE_ATTRIBUTES_SELECTOR },
        ],
      },
      {
        title: "e_appearance",
        fields: [
          { name: "columns", helper: "ed_tg_columns_help", selector: { number: { min: 1, max: 8, mode: "box" } } },
          choiceField(this, {
            name: "tile",
            label: "ed_tg_picture",
            options: [["logo", "ed_tg_logo"], ["cover", "ed_tg_cover"]],
            write: (value) => this._setField("tile", value),
          }),
          { name: "tile_background", label: "ed_tg_background", color: true, selector: { text: {} } },
          { name: "flat", label: "e_flat_no_card", selector: { boolean: {} } },
        ],
      },
      { title: "e_actions", fields: [{ name: "close_on_select", label: "ed_tg_close", selector: { boolean: {} } }] },
    ];
  }

  _renderExtra() {
    return stationsField(this, this._config.items, "items", true);
  }
}

customElements.define("materia-tile-grid-editor", MateriaTileGridEditor);
