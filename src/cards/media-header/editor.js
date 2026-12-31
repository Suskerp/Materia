import { html } from "lit";
import { mediaAttributesSection } from "../../utils/media-attributes-editor.js";
import { choiceField } from "../../utils/choice-field.js";
import { t } from "../../utils/i18n.js";
import { SmartEditorBase } from "../../utils/smart-editor.js";
import { stationsField, menuItemsField } from "../../utils/media-editors.js";

const bool = { boolean: {} };
const text = { text: {} };

class MateriaMediaHeaderEditor extends SmartEditorBase {
  _formData() {
    return { variant: "default", show_source: true, show_volume: true, show_power: true, ...this._config };
  }

  get _sections() {
    const { variant, show_source: source, show_power: power, stations } = this._formData();
    // The kiosk variant does not show:
    // - names
    // - the source button
    // - the volume button
    const kiosk = variant === "kiosk";
    return [
      {
        title: "e_content",
        fields: [
          { name: "entity", label: "ed_power_player", helper: "e_player_help", selector: { entity: { domain: "media_player" } } },
          choiceField(this, {
            name: "variant",
            top: true,
            label: "e_style",
            options: [["default", "e_default"], ["kiosk", "e_kiosk"]],
            write: (value) => this._setField("variant", value),
          }),
          ...(kiosk
            ? []
            : [
                { name: "show_source", label: "e_source_button", selector: bool },
                ...(source ? [{ name: "source_menu", label: "e_source_menu", sub: true, selector: bool }] : []),
                { name: "show_volume", label: "e_volume_ring", selector: bool },
                { name: "zone_name", label: "e_zone_name_defaul", helper: "ed_mh_zone_help", selector: text },
                { name: "device_name", label: "e_mh_device_name", selector: text },
              ]),
        ],
      },
      {
        title: "media_stations",
        icon: "mdi:radio",
        fields: [
          { name: "stations", render: (value) => stationsField(this, value) },
          ...(Array.isArray(stations) && stations.length
            ? [
                { name: "stations_label", label: "e_stations_label", placeholder: t("media_stations", this.hass), selector: text },
                { name: "logo_fill", label: "e_statio_logos_fill", selector: bool },
              ]
            : []),
        ],
      },
      {
        title: "e_power_menu",
        icon: "mdi:power",
        fields: [
          { name: "show_power", label: "e_power_menu_per", selector: bool },
          ...(power ? [{ name: "power_menu", render: (value) => this._powerRows(value) }] : []),
        ],
      },
      mediaAttributesSection(this),
    ];
  }

  _powerRows(menu) {
    return html`${menuItemsField(this, menu?.items, (items) => {
      const next = { ...(this._config.power_menu ?? {}) };
      if (items) next.items = items;
      else delete next.items;
      this._setField("power_menu", Object.keys(next).length ? next : undefined);
    }, "ed_power_menu_items")}
    ${menu?.items?.length ? "" : html`<div class="field-helper" style="margin-top:0">${t("ed_mh_rows_help", this.hass)}</div>`}`;
  }
}

customElements.define("materia-media-header-editor", MateriaMediaHeaderEditor);
