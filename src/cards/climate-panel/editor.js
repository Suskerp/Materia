import { html } from "lit";
import { SmartEditorBase, isTemplate } from "../../utils/smart-editor.js";
import { choiceField } from "../../utils/choice-field.js";
import { itemListField } from "../../utils/item-list.js";
import { sensorIds } from "../../utils/sensor-average.js";
import { t } from "../../utils/i18n.js";
import { humidifierModes, humidifierRange } from "../humidifier/model.js";
import { humidifierModeLabel, modeSize } from "./modes.js";
import { roommindRoom } from "./roommind.js";
import { kindOf } from "./row-editor.js";

/** The modes with a button on the card. */
const MODES = { off: "ed_mode_off", heat: "ed_mode_heat", cool: "ed_mode_cool", heat_cool: "ed_mode_heat_cool", auto: "ed_mode_auto", dry: "ed_mode_dry", fan_only: "ed_mode_fan_only" };

const KINDS = { section: "ed_cp_settings", menu: "e_menu", buttons: "e_cp_buttons" };

const toggle = { boolean: {} };
const sensors = (device_class) => ({ entity: { multiple: true, filter: [{ domain: "sensor", device_class }] } });
const number = (min, max, step, unit) => ({ number: { min, max, step, mode: "box", ...(unit ? { unit_of_measurement: unit } : {}) } });

/** The modes of the thermostat that can have a button, and those in the config. */
export function modeOptions(stateObj, configured) {
  const offered = (stateObj?.attributes?.hvac_modes ?? Object.keys(MODES)).filter((mode) => MODES[mode]);
  return [...offered, ...(configured ?? []).filter((mode) => MODES[mode] && !offered.includes(mode))];
}

class MateriaClimatePanelEditor extends SmartEditorBase {
  get _stateObj() {
    return this.hass?.states?.[this._config?.entity];
  }

  get _isHumidifier() {
    return !!this._config?.entity?.startsWith("humidifier.");
  }

  _formData() {
    // The sensor fields take several sensors: one sensor shows as a list of one.
    const lists = Object.fromEntries(["temperature_entity", "humidity_entity", "window_entity"]
      .filter((key) => this._config?.[key] != null)
      .map((key) => [key, sensorIds(this._config[key])]));
    return { slider: "plain", section_mode: "fold", show_modes: true, show_current: true, mode_layout: "auto", mode_size: modeSize(this._config ?? {}), hold_choices: true, ...this._config, hold_default: String(this._config?.hold_default ?? "next"), ...lists };
  }

  get _sections() {
    return [
      this._content,
      { title: "ed_cp_rows", icon: "mdi:view-agenda-outline", fields: this._rows },
      this._slider,
      ...(this._isHumidifier ? [this._tank] : []),
      ...(roommindRoom(this._config?.entity) ? [this._hold] : []),
      ...(this._isHumidifier || this._config?.show_modes !== false ? [this._appearance] : []),
    ];
  }

  get _content() {
    const temperature = { name: "temperature_entity", label: "ed_cp_temperature", helper: this._isHumidifier ? undefined : "ed_cp_sensor_help", selector: sensors("temperature") };
    const humidity = { name: "humidity_entity", label: "ed_cp_humidity", helper: this._isHumidifier ? "ed_cp_sensor_help" : undefined, selector: sensors("humidity") };
    return {
      title: "e_content",
      icon: "mdi:card-text-outline",
      fields: [
        { name: "entity", required: true, selector: { entity: { domain: ["climate", "humidifier"] } } },
        { name: "name", template: true },
        { name: "icon", selector: { icon: {} } },
        ...(this._isHumidifier ? [humidity, temperature] : [temperature, humidity]),
        {
          name: "window_entity",
          label: "ed_cp_window",
          helper: this._isHumidifier ? "ed_cp_window_help_device" : "ed_cp_window_help",
          selector: { entity: { multiple: true, filter: [{ domain: "binary_sensor", device_class: ["window", "door", "opening"] }] } },
        },
        { name: "show_current", label: this._isHumidifier ? "ed_cp_show_humidity" : "e_cp_show_current", selector: toggle },
        ...(this._isHumidifier ? [this._modeField("modes", [...new Set([...humidifierModes(this._stateObj?.attributes), ...(this._config?.modes ?? [])])], (mode) => humidifierModeLabel(this.hass, mode))] : this._modes),
      ],
    };
  }

  /** The modes with a button: a list of the modes to choose from. */
  _modeField(name, options, label) {
    return {
      name,
      render: (value) => html`<materia-choice-field
        multiple
        .label=${t("ed_climate_hvac_modes", this.hass)}
        .options=${options.map((mode) => ({ value: mode, label: label(mode) }))}
        .value=${value?.length ? value : options}
        @value-changed=${(e) => {
          e.stopPropagation();
          const chosen = e.detail.value;
          // The card shows all modes when the list is empty, so the last mode stays.
          if (chosen.length) this._setField(name, chosen);
          else this.requestUpdate();
        }}
      ></materia-choice-field>`,
    };
  }

  /** The mode buttons of a thermostat. */
  get _modes() {
    return [
      { name: "show_modes", label: "ed_climate_show_modes", selector: toggle },
      ...(this._config?.show_modes === false
        ? []
        : [{ ...this._modeField("hvac_modes", modeOptions(this._stateObj, this._config?.hvac_modes), (mode) => t(MODES[mode], this.hass)), sub: true }]),
    ];
  }

  get _rows() {
    const rows = this._config?.sections ?? [];
    const settings = rows.some((row) => kindOf(row) === "section");
    const links = this._config?.section_mode === "link";
    return [
      {
        name: "sections",
        // Read the rows here: the editor keeps this field after a change of the rows.
        render: () =>
          itemListField(this, "sections", this._config.sections, {
            itemLabel: (row, i) => (row.title && !isTemplate(row.title) ? row.title : t("ed_cp_row_n", this.hass, { n: i + 1 })),
            itemText: (row) => (kindOf(row) === "section" && row.cards?.length ? t(row.cards.length === 1 ? "ed_cp_one_setting" : "ed_cp_n_settings", this.hass, { n: row.cards.length }) : t(KINDS[kindOf(row)], this.hass)),
            newItem: () => ({ style: "section", cards: [] }),
            addText: "ed_cp_add_settings",
            moreAdds: [
              { text: "ed_cp_add_menu", icon: "mdi:plus", item: () => ({ style: "menu" }) },
              { text: "ed_cp_add_buttons", icon: "mdi:plus", item: () => ({ style: "buttons" }) },
            ],
            itemBody: (row, update) => html`<materia-climate-row-editor
              .hass=${this.hass}
              .lovelace=${this.lovelace}
              .row=${row}
              .links=${this._config.section_mode === "link"}
              @config-changed=${(e) => {
                e.stopPropagation();
                update(e.detail.config);
              }}
            ></materia-climate-row-editor>`,
          }),
      },
      ...(settings
        ? [
            choiceField(this, {
              name: "section_mode",
              label: "ed_cp_section_mode",
              options: [["fold", "ed_cp_mode_fold"], ["link", "ed_cp_mode_link"]],
              write: (value) => this._setField("section_mode", value),
            }),
            ...(links ? [] : [{ name: "reserve_height", label: "ed_cp_keep_height", selector: toggle }]),
          ]
        : []),
    ];
  }

  get _slider() {
    const a = this._stateObj?.attributes ?? {};
    const humidity = humidifierRange(a);
    const end = (name, label, automatic, selector) => ({ name, label, placeholder: String(automatic), selector });
    return {
      title: "ed_cp_slider",
      icon: "mdi:tune-variant",
      fields: [
        {
          pair: this._isHumidifier
            ? [end("min_humidity", "ed_gt_from", humidity.min, number(0, 100, 1, "%")), end("max_humidity", "ed_gt_to", humidity.max, number(0, 100, 1, "%"))]
            : [end("min_temp", "ed_gt_from", a.min_temp ?? 7, number(-30, 120, 0.5)), end("max_temp", "ed_gt_to", a.max_temp ?? 35, number(-30, 120, 0.5))],
        },
        end("step", "ed_cp_step", this._isHumidifier ? humidity.step : a.target_temp_step ?? 0.5, number(0.1, 20, 0.1)),
        choiceField(this, {
          name: "slider",
          label: "ed_cp_in_slider",
          options: [["plain", "ed_cp_none"], ["dots", "ed_cp_dots"], ["icon", "e_icon"]],
          write: (value) => this._setField("slider", value),
        }),
        ...(this._config?.slider === "icon"
          ? [{ name: "slider_icon", label: "ed_cp_slider_icon", placeholder: this._isHumidifier ? "mdi:water-percent" : "mdi:thermometer", selector: { icon: {} }, sub: true }]
          : []),
      ],
    };
  }

  get _tank() {
    return {
      title: "ed_cp_tank",
      icon: "mdi:cup-water",
      fields: [
        { name: "tank_entity", label: "ed_cp_tank_level", selector: { entity: { domain: ["sensor", "number", "input_number"] } } },
        { name: "tank_full_entity", label: "ed_cp_tank_full", helper: "ed_cp_tank_full_help", selector: { entity: { domain: ["binary_sensor", "input_boolean", "switch"] } } },
        { name: "tank_emptied_action", label: "ed_cp_tank_emptied", helper: "ed_cp_tank_emptied_help", selector: { ui_action: {} } },
      ],
    };
  }

  /** A RoomMind room keeps a manual change for some time. */
  get _hold() {
    return {
      title: "ed_cp_hold",
      icon: "mdi:hand-back-right-outline",
      fields: [
        { name: "hold_default", label: "ed_cp_hold_default", choices: [["next", "ed_cp_hold_next"], ["1", "ed_cp_hold_1"], ["2", "ed_cp_hold_2"], ["4", "ed_cp_hold_4"]] },
        { name: "hold_choices", label: "ed_cp_hold_choices", selector: toggle },
      ],
    };
  }

  get _appearance() {
    const choice = (name, label, options) => choiceField(this, { name, label, options, write: (value) => this._setField(name, value) });
    return {
      title: "e_appearance",
      icon: "mdi:palette-outline",
      fields: [
        choice("mode_layout", "ed_cp_mode_layout", [["auto", "ed_gt_auto"], ["buttons", "e_cp_buttons"], ["menu", "e_menu"]]),
        choice("mode_size", "e_cp_mode_size", [["xs", "XS"], ["s", "S"], ["m", "M"], ["l", "L"]]),
      ],
    };
  }
}

customElements.define("materia-climate-panel-editor", MateriaClimatePanelEditor);
