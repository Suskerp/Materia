import { SmartEditorBase } from "../../utils/smart-editor.js";
import { stationsField, ACTIVE_ATTRIBUTES_SELECTOR } from "../../utils/media-editors.js";
import { t } from "../../utils/i18n.js";

/** `active: { entity, attributes }` is edited as two flat fields. */
const ACTIVE_FIELDS = { active_entity: "entity", active_attributes: "attributes" };

class MateriaTileGridEditor extends SmartEditorBase {
  _formData() {
    const c = { close_on_select: true, ...this._config };
    if (c.active?.entity) c.active_entity = c.active.entity;
    if (c.active?.attributes != null) c.active_attributes = [].concat(c.active.attributes);
    return c;
  }

  _sectionsSignature() {
    return this.hass?.locale?.language ?? "";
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
        icon: "mdi:card-text-outline",
        fields: [
          { name: "entity", label: "e_player_rings_active", selector: { entity: { domain: "media_player" } } },
          { name: "name", label: "e_title", selector: { text: {} } },
          { name: "columns", selector: { number: { min: 1, max: 8, mode: "box" } } },
          { name: "tile", selector: { select: { mode: "dropdown", options: [{ value: "logo", label: "e_logo" }, { value: "cover", label: "e_cover" }] } } },
          { name: "tile_background", label: "e_tile_backgr", selector: { text: {} } },
          { name: "flat", label: "e_flat_no_card", selector: { boolean: {} } },
          { name: "close_on_select", label: t("ed_tile_close", this.hass), selector: { boolean: {} } },
          { name: "active_entity", label: t("ed_tile_active_entity", this.hass), selector: { entity: { domain: "media_player" } } },
          { name: "active_attributes", label: t("ed_tile_active_attributes", this.hass), selector: ACTIVE_ATTRIBUTES_SELECTOR },
        ],
      },
      {
        title: "e_items",
        icon: "mdi:view-grid-outline",
        fields: [{ name: "items", render: (value) => stationsField(this, value, "items", true) }],
      },
    ];
  }
}

customElements.define("materia-tile-grid-editor", MateriaTileGridEditor);
