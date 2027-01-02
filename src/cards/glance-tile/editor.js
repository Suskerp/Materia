import { html } from "lit";
import { SmartEditorBase, isTemplate } from "../../utils/smart-editor.js";
import { t } from "../../utils/i18n.js";
import { activeStateOptions, chosenStates } from "../../utils/active-state-options.js";
import { choiceField } from "../../utils/choice-field.js";
import { stable, stateSelector } from "../../utils/editor-helpers.js";
import { itemListField } from "../../utils/item-list.js";
import { rampField } from "../../utils/ramp-editor.js";
import { followsVacuumCard } from "../../utils/vacuum/status.js";
import { BRAND_FIELD, USE_CARD_FIELD, vacuumDefaults, vacuumEntitySection, vacuumStateSection, vacuumValue } from "../../utils/vacuum/fields.js";
import { rulesField } from "../../utils/rules-editor.js";
import { itemFields } from "../../utils/item-fields.js";
import { ACTIVE_STATES, configuredMetrics } from "./model.js";
import { CHART_COLORS, chartEntities, colorSet, converter, currentLook, isChart, isGraph, isParts, PART_COLORS, shownStates, usesList } from "./chart-model.js";
import { automaticRange, powerAsLadder, textOption, usesAccent, usesColors, usesNumberOption } from "./looks.js";
import { periodFields } from "./period-field.js";
import "./look-field.js";

/** A mark on the scale. */
const MARKER_SCHEMA = [
  { name: "value", label: "e_marker_value", required: true, selector: { text: {} } },
  { name: "label", label: "e_label", selector: { template: {} } },
];

const DAYS = ["weekbars", "detail"];
/** The looks with a scale from `min` to `max`. */
const SCALED = ["upright", "power", "fill", "bar", "ladder", "ring", "scale", "zones", "progress_summary"];
/** The looks that have a fixed number of decimals. */
const FIXED_DECIMALS = ["percent", "binary", "vacuum", "timeline"];
/** The looks that do not show the unit of the entity. */
const NO_UNIT = ["percent", "binary", "vacuum", "power", "timeline"];
/** What a weather service can say per hour. */
const FORECAST_VALUES = ["temperature", "apparent_temperature", "dew_point", "humidity", "precipitation", "precipitation_probability", "wind_speed", "cloud_coverage", "uv_index"];
const AUTO_UNIT = ["plain", "detail", "forecast"];
/** What a sensor can be: a number over time. */
const NUMBERS = ["sensor", "number", "input_number", "counter"];

const number = (min, max, rest) => ({ number: { ...(min == null ? {} : { min }), ...(max == null ? {} : { max }), mode: "box", ...rest } });
const text = { text: {} };
const toggle = { boolean: {} };

const AGGREGATE = {
  name: "aggregate",
  label: "ed_gt_bar_shows",
  selector: {
    select: {
      mode: "dropdown",
      options: [
        { value: "delta", label: "ed_gt_delta" },
        { value: "mean", label: "e_average" },
        { value: "min", label: "e_minimum" },
        { value: "max", label: "e_maximum" },
        { value: "sum", label: "e_sum_sample" },
        { value: "count", label: "e_number_sample" },
      ],
    },
  },
};

const REFRESH = { name: "history_refresh", label: "ed_gt_refresh", selector: number(1, 180, { unit_of_measurement: "min" }) };

/** The config with another list of extra values. It does not keep the older options. */
export function withMetrics(config, metrics) {
  const next = Object.fromEntries(Object.entries(config).filter(([key]) => !/^metric_[123]_/.test(key)));
  delete next.metrics;
  return metrics.length ? { ...next, metrics } : next;
}

/** The item without its empty values. */
const filled = (item) => Object.fromEntries(Object.entries(item).filter(([, value]) => value != null && value !== ""));

const rowsOf = ({ entities, entity }) => (Array.isArray(entities) && entities.length ? entities : [{ entity }]).map((item) => (typeof item === "string" ? { entity: item } : item ?? {}));

/** In a look with a list, `entity` is the first one of the list. A list with only that entity is not saved. */
export function settled(config) {
  if (!usesList(config.variant) || !Array.isArray(config.entities)) return config;
  const { entities, ...rest } = config;
  const rows = rowsOf(config);
  const entity = rows.find((row) => row.entity)?.entity ?? config.entity;
  const plain = rows.length === 1 && Object.keys(rows[0]).every((key) => key === "entity");
  return plain ? { ...rest, entity } : { ...rest, entity, entities };
}

class MateriaGlanceTileEditor extends SmartEditorBase {
  /** An older look opens as the look that draws the same. The config changes only with an edit. */
  setConfig(config) {
    super.setConfig(currentLook(config));
  }

  _commit(config) {
    super._commit(settled(config));
  }

  /** The look has a list with more than one entity. */
  get _several() {
    return usesList(this._config?.variant) && rowsOf(this._config).length > 1;
  }

  /** A vacuum with the options of its vacuum card. */
  get _followsVacuum() {
    return this._config?.variant === "vacuum" && followsVacuumCard(this._config, this.hass, this);
  }

  get _stateObj() {
    return this.hass?.states?.[this._entity];
  }

  get _entity() {
    return usesList(this._config?.variant) ? chartEntities(this._config)[0]?.entity : this._config?.entity;
  }

  /** True when the tile shows the limits for the water in the soil. */
  get _showsWater() {
    return this._config?.variant === "percent" && this._stateObj?.attributes.device_class === "moisture";
  }

  /** The values that the card uses when the config does not set these options. */
  _formData() {
    const v = this._config?.variant;
    const line = v === "spark";
    return {
      show_icon: true,
      ...(v === "percent" ? { surface: "auto" } : {}),
      ...(this._showsWater
        ? {
            critical_dry: 10,
            dry_below: 20,
            soggy_above: 60,
            dry_label: t("gt_needs_water_now", this.hass),
            soon_label: t("gt_water_soon", this.hass),
            optimal_label: t("gt_optimal", this.hass),
            wet_label: t("gt_overwatered", this.hass),
          }
        : {}),
      ...(v === "power" || v === "ladder" ? { bars: 5 } : {}),
      ...(line ? { points: 48, show_delta: true, show_value: true, fill: true } : {}),
      ...(v === "weekbars" ? { show_value: true, color_today_only: true } : {}),
      ...(v === "scale" ? { hours: 24 } : {}),
      ...(isChart(v) ? { show_x_axis: true, show_y_axis: true, stacked: false } : {}),
      ...(v === "timeline" ? { show_x_axis: true, labels: "above", show_time: this._config?.labels !== "beside" } : {}),
      ...(isParts(this._config) ? { show_names: true, center: this._config?.share_of?.length ? "share" : "total" } : {}),
      ...(DAYS.includes(v) ? { days: v === "detail" ? 7 : 3, aggregate: this._several && !this._stateObj?.attributes?.state_class?.startsWith("total") ? "mean" : "delta" } : {}),
      history_refresh: 5,
      ...(v === "zones" ? { show_value: true } : {}),
      ...(v === "scale" ? { active_band: false } : {}),
      ...(v === "binary" ? { neutral: false } : {}),
      ...(v === "forecast" ? { show_x_axis: true, show_y_axis: true, ...(this._weather ? { forecast_key: "temperature", hours: 24 } : {}) } : {}),
      ...(v === "vacuum" ? { ...vacuumDefaults(this._config), use_vacuum_card: this._followsVacuum } : {}),
      summary_period: "",
      ...this._config,
      good: ["low", "high"].find((end) => end === String(this._config?.good).toLowerCase()) ?? "",
    };
  }

  _setField(name, value) {
    // The list stays in the config for when the user goes back. Its first entity is the entity of the tile.
    if (name === "variant") {
      const config = this._config.variant === "power" ? powerAsLadder(this._config, this._stateObj) : this._config;
      const { entity, entities } = config;
      const next = { ...config, variant: value };
      if (usesList(value) && Array.isArray(entities) && entities.length && rowsOf(this._config)[0].entity !== entity) next.entities = [{ entity }, ...entities.slice(1)];
      this._commit(next);
      return;
    }
    super._setField(name, vacuumValue(name, value));
  }

  get _sections() {
    const v = this._config?.variant;
    const appearance = {
      title: "e_appearance",
      icon: "mdi:palette-outline",
      fields: [
        { name: "icon", label: "e_icon", selector: { icon: {} } },
        { name: "show_icon", label: "ed_gt_show_icon", selector: toggle },
        ...(v === "plain" ? [{ name: "corner_icon", label: "ed_gt_corner_icon", selector: { icon: {} } }] : []),
        ...(v === "percent" ? [this._surfaceField] : []),
        ...(v === "scale"
          ? [{ name: "ramp", render: (value) => rampField(this, { ramp: value, commit: (steps) => this._setField("ramp", steps.length ? steps : undefined), title: "e_scale_colors", named: true }) },
             ...(this._config?.ramp?.length ? [{ name: "active_band", label: "ed_gt_active_band", sub: true, selector: toggle }] : [])]
          : []),
        ...(v === "spark" ? [{ name: "fill", label: "ed_gt_fill", selector: toggle }] : []),
        ...(v === "weekbars" ? [{ name: "color_today_only", label: "ed_gt_only_today", selector: toggle }] : []),
        ...(v === "columns" && this._several ? [{ name: "stacked", label: "ed_gt_stacked", selector: toggle }] : []),
        ...(v === "timeline" ? this._lanes : []),
        ...(isParts(this._config) ? [{ name: "show_names", label: "ed_gt_names", selector: toggle }] : []),
        ...(usesColors(v, this._stateObj) && !this._several ? this._colors : []),
        ...(usesAccent(v) ? [{ name: "accent", label: "ed_gt_accent", color: true, template: true, selector: text }] : []),
        { name: "color", label: "ed_gt_tile_color", color: true, template: true, selector: text },
        { name: "color_on", label: "e_text_color", color: true, template: true, selector: text },
        ...(v === "binary" ? [{ name: "neutral", label: "ed_gt_neutral", selector: toggle }] : []),
        rulesField(this),
        { name: "size", label: "ed_gt_size", helper: "ed_gt_size_help", placeholder: "ed_gt_auto", selector: number(1, 10) },
      ],
    };
    const actions = {
      title: "e_actions",
      icon: "mdi:gesture-tap",
      fields: [{ name: "tap_action", selector: { ui_action: { default_action: "more-info" } } }],
    };
    return [
      this._content,
      ...(SCALED.includes(v) && !this._several ? [this._scale] : []),
      ...(this._showsWater ? [this._water] : []),
      ...((v === "spark" && !this._several) || DAYS.includes(v) ? [this._history] : []),
      ...(v === "forecast" ? [this._forecast] : []),
      ...(isChart(v) ? [this._axes] : []),
      ...(v === "vacuum" ? this._vacuum : []),
      appearance,
      actions,
      this._more,
    ].filter((section) => section.fields.length);
  }

  get _content() {
    const v = this._config?.variant;
    const line = textOption(v, this._config);
    return {
      title: "e_content",
      icon: "mdi:card-text-outline",
      fields: [
        ...(usesList(v) ? [] : [{ name: "entity", required: true, selector: { entity: {} } }]),
        {
          name: "variant",
          top: true,
          render: (value) => html`<materia-look-field
            .hass=${this.hass}
            .entity=${this._entity}
            .value=${value === "power" ? "ladder" : value}
            @value-changed=${(e) => {
              e.stopPropagation();
              this._setField("variant", e.detail.value);
            }}
          ></materia-look-field>`,
        },
        { name: "name", label: "e_name", ...(usesList(v) ? { placeholder: this._names } : {}), selector: text },
        ...(usesList(v) ? [this._entityList] : []),
        ...(isParts(this._config) ? this._middle : []),
        ...(isGraph(v) || isParts(this._config) ? this._period : []),
        ...(v === "progress_summary" ? [{ name: "headline", label: "e_headline", helper: "e_opt_jinja_headline", template: true, selector: text }] : []),
        ...(line ? [{ name: line, label: "ed_gt_text_below", helper: line === "caption" ? this._captionHelper : undefined, template: true, selector: text }] : []),
        ...(v === "progress_summary"
          ? [
              { name: "footer", label: "e_footer", helper: "ed_gt_caption_scale", template: true, selector: text },
              ...(this._config?.footer ? [{ name: "footer_icon", label: "e_footer_icon", sub: true, selector: { icon: {} } }] : []),
            ]
          : []),
        ...(["spark", "weekbars", "zones"].includes(v) ? [{ name: "show_value", label: "e_show_value", selector: toggle }] : []),
        ...(FIXED_DECIMALS.includes(v) || !usesNumberOption("precision", this._config) ? [] : [{ name: "precision", label: "ed_gt_decimals", placeholder: "ed_gt_auto", selector: number(0, 6) }]),
        ...(v === "binary" ? [this._countsAsOn] : []),
        ...(v === "plain" ? [{ name: "battery_entity", label: "ed_gt_battery", selector: { entity: { domain: "sensor" } } }] : []),
        ...(v === "detail" || v === "forecast" ? [this._extraValues] : []),
      ],
    };
  }

  /** The names that the tile shows without a name of its own. */
  get _names() {
    return rowsOf(this._config).map((row) => row.name || this.hass?.states[row.entity]?.attributes?.friendly_name || row.entity).filter(Boolean).join(", ");
  }

  get _period() {
    const v = this._config.variant;
    const bar = { columns: "ed_gt_bar_each", weekbars: "ed_gt_bar_each", lines: "ed_gt_point_each" }[v];
    return periodFields(this, { bar, sensors: v === "lines" || this._config.stacked ? 1 : rowsOf(this._config).length });
  }

  /** The entities of a graph, a ring or a track. */
  get _entityList() {
    // A new row has no entity yet, so these are the rows as they are in the config.
    const rows = () => rowsOf(this._config);
    const states = () => this.hass?.states ?? {};
    const nameOf = (id) => states()[id]?.attributes?.friendly_name;
    const timeline = this._config.variant === "timeline";
    const parts = ["ring", "bar"].includes(this._config.variant);
    // The sensors share one scale, so each one measures the same thing as the other ones.
    const numbers = (item) => {
      const other = rows().find((row) => row.entity && row.entity !== item.entity);
      const kind = states()[other?.entity]?.attributes?.device_class;
      return stable({ entity: { filter: { domain: NUMBERS, ...(kind && { device_class: kind }) } } });
    };
    const other = (item) => {
      const [first] = rows();
      const [from, to] = [item.entity, first.entity].map((id) => states()[id]?.attributes?.unit_of_measurement ?? "");
      return states()[item.entity] && states()[first.entity] && !converter(from, to);
    };
    const about = (item) => {
      if (item.entity && !states()[item.entity]) return t("entity_not_found", this.hass);
      if (timeline) {
        const shown = shownStates(item)?.map(({ state }) => (!item.attribute && this.hass.formatEntityState?.(states()[item.entity], state)) || state);
        return shown ? t("ed_gt_shows", this.hass, { states: shown.join(", ") }) : t("ed_gt_any_state", this.hass);
      }
      if (other(item)) return t("ed_gt_other_unit", this.hass);
      if (item.minus && this._several) return `${t("ed_gt_minus", this.hass)}: ${nameOf(item.minus) ?? item.minus}`;
      return item.name ? nameOf(item.entity) : "";
    };
    const color = { name: "color", label: "e_color", color: true, selector: text };
    const colors = parts ? PART_COLORS : CHART_COLORS;
    return {
      name: "entities",
      drawn: [this._config.variant, this._several],
      render: () =>
        itemListField(this, "entities", rows(), {
          itemBody: itemFields(this, {
            fields: (item, page) => [
              { name: "entity", required: true, selector: timeline ? { entity: {} } : numbers(item) },
              ...(timeline || this._several ? [{ name: "name", label: "e_name", placeholder: nameOf(item.entity), selector: text }] : []),
              ...(timeline && item.entity ? this._laneStates(item, page) : []),
              ...(timeline ? (shownStates(item) ? [] : [color]) : isChart(this._config.variant) || this._several ? [color] : []),
              ...(parts && this._several ? [{ name: "minus", label: "ed_gt_minus", helper: "ed_gt_minus_help", selector: numbers(item) }] : []),
            ],
          }),
          itemLabel: (item) => item.name || nameOf(item.entity) || item.entity || t(timeline || parts ? "ed_gt_new_entity" : "ed_gt_new_sensor", this.hass),
          itemText: about,
          itemColor: (item) => {
            if (timeline) return shownStates(item)?.[0].color ?? item.color ?? CHART_COLORS[0];
            if (!isChart(this._config.variant) && !this._several) return null;
            return item.color || colors[rows().findIndex((row) => row.entity === item.entity) % colors.length];
          },
          newItem: () => ({}),
          noCopy: true,
          min: 1,
          max: timeline ? 8 : parts ? 6 : 4,
          addLabel: timeline || parts ? "ed_gt_entities" : "ed_gt_chart_values",
          addText: timeline || parts ? "ed_gt_add_entity" : "ed_gt_add_sensor",
        }),
    };
  }

  /** Which states of an entity are on the strip of a timeline, each with a color. */
  _laneStates(item, page) {
    // The editor keeps the functions of its fields, so these read the states again each time.
    const list = () => (Array.isArray(page._config.states) ? page._config.states : []).map((one) => (typeof one === "string" ? { state: one } : one ?? {}));
    const format = (state) => (state && !item.attribute && this.hass.formatEntityState?.(this.hass.states[item.entity], state)) || state;
    return [
      { name: "attribute", label: "ed_gt_attribute", helper: "ed_gt_attribute_help", selector: { attribute: { entity_id: item.entity } } },
      {
        name: "states",
        render: () =>
          itemListField(page, "states", list(), {
            itemBody: itemFields(this, {
              fields: () => [
                { name: "state", label: "ed_gt_state", selector: stable(stateSelector(item.entity, { attribute: item.attribute })) },
                { name: "color", label: "e_color", color: true, selector: text },
              ],
            }),
            itemLabel: (one) => format(one.state) || t("ed_gt_state", this.hass),
            itemText: () => "",
            itemColor: (one) => one.color || shownStates({ ...item, states: list() })?.find(({ state }) => state === one.state)?.color,
            newItem: () => ({}),
            noCopy: true,
            addLabel: "ed_gt_states",
            addText: "ed_gt_add_state",
          }),
      },
    ];
  }

  /** How a timeline is arranged. */
  get _lanes() {
    return [
      choiceField(this, {
        name: "labels",
        label: "ed_gt_names_place",
        options: [["above", "ed_gt_above"], ["beside", "ed_gt_beside"]],
        write: (value) => this._setField("labels", value),
      }),
      { name: "show_time", label: "ed_gt_time_on", selector: toggle },
      { name: "show_x_axis", label: "ed_gt_time_below", selector: toggle },
    ];
  }

  /** What stands in the middle of a ring with parts, and at the top right of a track with parts. */
  get _middle() {
    const rows = rowsOf(this._config).filter((row) => row.entity);
    const names = rows.map((row) => ({ value: row.entity, label: row.name || this.hass?.states[row.entity]?.attributes?.friendly_name || row.entity }));
    return [
      {
        name: "center",
        label: this._config.variant === "ring" ? "ed_gt_middle" : "ed_gt_top_right",
        selector: stable({ select: { mode: "dropdown", options: [["share", "ed_gt_share"], ["total", "ed_gt_sum"], ["none", "ed_gt_nothing"]].map(([value, label]) => ({ value, label: t(label, this.hass) })) } }),
      },
      ...(this._formData().center === "share"
        ? [
            { name: "share_of", label: "ed_gt_share_of", sub: true, selector: stable({ select: { multiple: true, mode: "list", options: names } }) },
            { name: "center_label", label: "ed_gt_share_text", sub: true, template: true, selector: text },
          ]
        : []),
    ];
  }

  /** The colors of the value: automatic, one color, a ready set or own limits. */
  get _colors() {
    const config = this._config;
    const { colors, ...rest } = config;
    const set = (name) => t(`ed_gt_set_${name}`, this.hass);
    const automatic = colorSet(rest, this._stateObj);
    const own = ["one", "battery", "temperature", "own"];
    const shown = own.includes(colors) ? colors : automatic;
    const options = [{ value: "auto", label: t("ed_gt_colors_auto", this.hass, { set: set(automatic) }) }, ...own.map((value) => ({ value, label: set(value) }))];
    return [
      {
        name: "colors",
        drawn: options,
        render: () => html`<ha-selector
          class="field-control"
          .hass=${this.hass}
          .selector=${stable({ select: { mode: "dropdown", options } })}
          .label=${t("ed_gt_colors", this.hass)}
          .value=${own.includes(this._config.colors) ? this._config.colors : "auto"}
          .required=${false}
          @value-changed=${(e) => {
            e.stopPropagation();
            this._setField("colors", e.detail.value === "auto" ? undefined : e.detail.value);
          }}
        ></ha-selector>`,
      },
      ...(shown === "one" ? [{ name: "accent", label: "ed_gt_accent", sub: true, color: true, template: true, selector: text }] : []),
      ...(shown === "own" ? [{ name: "ramp", sub: true, render: (value) => rampField(this, { ramp: value, commit: (steps) => this._setField("ramp", steps.length ? steps : undefined), title: "ed_gt_limits" }) }] : []),
    ];
  }

  get _axes() {
    return {
      title: "ed_gt_axes",
      icon: "mdi:chart-line",
      fields: [
        { name: "show_x_axis", label: "ed_gt_time_below", selector: toggle },
        { name: "show_y_axis", label: "e_show_y_axis", selector: toggle },
        {
          pair: [["min", "ed_gt_lowest"], ["max", "ed_gt_highest"]].map(([name, label]) => ({ name, label, placeholder: "ed_gt_auto", selector: number(null, null, { step: "any" }) })),
        },
      ],
    };
  }

  get _captionHelper() {
    const v = this._config?.variant;
    if (v === "spark") return "ed_gt_caption_line";
    if (DAYS.includes(v)) return "ed_gt_caption_days";
    return v === "bar" ? "e_your_senten_in" : "ed_gt_caption_scale";
  }

  /** The states in which the star turns. */
  get _countsAsOn() {
    return {
      name: "active_states",
      render: () => {
        const { active_states: list, active_state: one } = this._config;
        const own = [...(Array.isArray(list) ? list : []), ...(one && !isTemplate(one) ? [one] : [])];
        const state = this._stateObj;
        const options = activeStateOptions(state, own);
        const chosen = own.length || isTemplate(one) ? chosenStates(state, own, options) : options ? chosenStates(state, ACTIVE_STATES, options) : [];
        const save = (e) => {
          e.stopPropagation();
          const next = { ...this._config, active_states: e.detail.value };
          if (!e.detail.value?.length) delete next.active_states;
          if (!isTemplate(one)) delete next.active_state;
          this._commit(next);
        };
        const label = t("e_counts_as_on", this.hass);
        return options
          ? html`<materia-choice-field
              multiple
              .label=${label}
              .options=${options.map((option) => ({ value: option, label: this.hass.formatEntityState?.(state, option) || option }))}
              .value=${chosen}
              @value-changed=${save}
            ></materia-choice-field>`
          : html`<ha-selector
              .hass=${this.hass}
              .selector=${stable(stateSelector(this._config.entity, { multiple: true }))}
              .label=${label}
              .value=${chosen}
              .required=${false}
              @value-changed=${save}
            ></ha-selector>`;
      },
    };
  }

  /** The extra values, at most 3. An older config has them in `metric_1_entity` and so on. */
  get _extraValues() {
    const detail = this._config?.variant === "detail";
    const schema = [
      { name: "entity", label: "e_entity", selector: { entity: {} } },
      { name: "label", label: "e_name", selector: { template: {} } },
      { name: "value", label: "ed_gt_value_text", helper: detail ? "e_option_jinja_text" : undefined, selector: { template: {} } },
      ...(detail
        ? [
            { name: "unit", label: "f_unit", helper: "e_unit_help", selector: text },
          ]
        : []),
      { name: "tap_action", selector: { ui_action: { default_action: "more-info" } } },
    ];
    const nameOf = (item) => this.hass?.states[item?.entity]?.attributes?.friendly_name;
    return {
      name: "metrics",
      render: () => html`<materia-item-list-editor
        .hass=${this.hass}
        .items=${configuredMetrics(this._config).map(filled)}
        .schema=${schema}
        .itemLabel=${(item, i) => (item.label && !isTemplate(item.label) ? item.label : nameOf(item)) || t("ed_gt_value_n", this.hass, { n: i + 1 })}
        .itemText=${(item) => (item.value && !isTemplate(item.value) ? item.value : nameOf(item))}
        .fromForm=${(item, value) => filled({ ...item, ...value })}
        .newItem=${() => ({})}
        .max=${3}
        .addLabel=${"ed_gt_extra"}
        .addText=${"ed_gt_add_value"}
        @value-changed=${(e) => {
          e.stopPropagation();
          this._commit(withMetrics(this._config, e.detail.value));
        }}
      ></materia-item-list-editor>`,
    };
  }

  get _scale() {
    const v = this._config?.variant;
    const auto = automaticRange(v, this._stateObj, this._config?.unit);
    const end = (name, label) => ({
      name,
      label,
      ...(auto[name] == null ? {} : { placeholder: String(auto[name]) }),
      ...(name === "max" && auto.max == null ? { helper: "ed_gt_needs_max" } : {}),
      selector: number(null, null, { step: "any" }),
    });
    return {
      title: "e_scale",
      icon: "mdi:ruler",
      fields: [
        { pair: [end("min", "ed_gt_from"), end("max", "ed_gt_to")] },
        ...(v === "power" || v === "ladder" ? [{ name: "bars", label: "ed_gt_bars", selector: number(2, 40) }] : []),
        ...(v === "zones" ? [{ name: "zones", render: (value) => this._zoneList(value) }] : []),
        ...(v === "scale" ? this._judged : []),
      ],
    };
  }

  /** The fields of the look "Scale with marks". */
  get _judged() {
    return [
      choiceField(this, {
        name: "good",
        label: "ed_gt_good",
        options: [["low", "ed_gt_low"], ["high", "ed_gt_high"], ["", "ed_gt_neither"]],
        write: (value) => this._setField("good", value),
      }),
      ...(this._config?.ramp?.some?.((step) => step?.label) ? [{ name: "label", label: "ed_gt_value_name", template: true, selector: text }] : []),
      { name: "min_label", label: "ed_gt_low_end", helper: "ed_gt_end_help", template: true, selector: text },
      { name: "max_label", label: "ed_gt_high_end", helper: "ed_gt_end_help", template: true, selector: text },
      {
        name: "markers",
        render: (value) =>
          itemListField(this, "markers", value, {
            schema: MARKER_SCHEMA,
            itemLabel: (m) => (isTemplate(m?.label) ? null : m?.label) || (m?.value != null ? String(m.value) : null),
            itemText: (m) => this.hass?.states[m?.value]?.attributes?.friendly_name ?? (m?.value != null ? String(m.value) : ""),
            newItem: () => ({}),
            addLabel: "e_markers",
            addText: "ed_add_marker",
          }),
      },
      ...this._change,
      ...(this._config?.show_delta ? [{ name: "hours", label: "ed_gt_hours", sub: true, selector: number(1, 2160) }] : []),
    ];
  }

  /** The change over the shown period. */
  get _change() {
    const on = this._config?.show_delta ?? this._config?.variant === "spark";
    return [
      { name: "show_delta", label: "ed_gt_change", selector: toggle },
      ...(on ? [{ name: "delta_label", label: "ed_gt_change_text", helper: "ed_gt_change_help", sub: true, template: true, selector: text }] : []),
    ];
  }

  get _history() {
    const v = this._config?.variant;
    return {
      title: "ed_gt_history",
      icon: "mdi:history",
      fields: v === "spark"
        ? this._change
        : [
            ...(v === "detail" ? [{ name: "days", label: "ed_gt_days", helper: "e_kept_short_on", selector: number(1, 90) }] : []),
            AGGREGATE,
            ...(v === "weekbars" && !this._several
              ? [
                  choiceField(this, {
                    name: "summary_period",
                    label: "ed_gt_total",
                    options: [["", "ed_gt_none"], ["current_month", "ed_gt_this_month"]],
                    write: (value) => this._setField("summary_period", value),
                  }),
                ]
              : []),
          ],
    };
  }

  get _weather() {
    return !!this._config?.entity?.startsWith("weather.");
  }

  /** The hourly forecast of a weather entity. */
  get _weatherForecast() {
    return {
      title: "ed_gt_forecast",
      icon: "mdi:chart-bar",
      fields: [
        {
          name: "forecast_key",
          label: "ed_gt_forecast_value",
          selector: { select: { mode: "dropdown", custom_value: true, options: FORECAST_VALUES.map((value) => ({ value, label: t(`ed_gt_fc_${value}`, this.hass) })) } },
        },
        { name: "compare_entity", label: "ed_gt_compare", helper: "ed_gt_compare_help", selector: { entity: { domain: ["sensor", "input_number", "number"] } } },
        { name: "hours", label: "ed_gt_hours", selector: number(1, 240) },
        { name: "show_x_axis", label: "e_show_x_axis", selector: toggle },
        { name: "show_y_axis", label: "e_show_y_axis", selector: toggle },
      ],
    };
  }

  get _forecast() {
    if (this._weather) return this._weatherForecast;
    return {
      title: "ed_gt_forecast",
      icon: "mdi:chart-bar",
      fields: [
        { name: "actual_entity", label: "e_actual_entity", helper: "e_actual_entity_hint", selector: { entity: { domain: "sensor" } } },
        { name: "show_x_axis", label: "e_show_x_axis", selector: toggle },
        { name: "show_y_axis", label: "e_show_y_axis", selector: toggle },
        {
          name: "forecast_attribute",
          label: "e_forecast_attribute",
          helper: "e_forecast_attribute_hint",
          selector: { attribute: { entity_id: this._config?.entity } },
        },
        { name: "forecast_key", label: "e_forecast_key", helper: "e_forecast_key_hint", selector: text },
      ],
    };
  }

  get _water() {
    return {
      title: "ed_gt_water",
      icon: "mdi:water-outline",
      fields: [
        { name: "critical_dry", label: "e_critic_dry_defaul", selector: number(0, 100, { unit_of_measurement: "%" }) },
        { name: "dry_below", label: "e_water_soon_defaul", selector: number(0, 100, { unit_of_measurement: "%" }) },
        { name: "soggy_above", label: "e_overwa_defaul_60", selector: number(0, 100, { unit_of_measurement: "%" }) },
        { heading: "ed_gt_water_texts" },
        { name: "dry_label", label: "ed_gt_very_dry", selector: text },
        { name: "soon_label", label: "ed_gt_dry", selector: text },
        { name: "optimal_label", label: "ed_gt_right", selector: text },
        { name: "wet_label", label: "ed_gt_wet", selector: text },
      ],
    };
  }

  get _surfaceField() {
    return choiceField(this, {
      name: "surface",
      label: "ed_gt_surface",
      options: [["auto", "ed_gt_auto"], ["wave", "ed_gt_wave"], ["still", "e_surface_still"]],
      write: (value) => this._setField("surface", value),
    });
  }

  get _vacuum() {
    const own = !this._followsVacuum;
    return [
      { title: "e_options", icon: "mdi:robot-vacuum", fields: [USE_CARD_FIELD, ...(own ? [BRAND_FIELD] : [])] },
      ...(own ? [vacuumEntitySection({ status: true }), vacuumStateSection({ status: true })] : []),
    ];
  }

  /** What people seldom need. */
  get _more() {
    const v = this._config?.variant;
    const reads = isGraph(v) || isParts(this._config) || DAYS.includes(v) || (v === "scale" && this._config?.show_delta) || (v === "forecast" && !this._weather && this._config?.actual_entity);
    return {
      title: "e_advanced",
      fields: [
        ...(NO_UNIT.includes(v) || !usesNumberOption("unit", this._config) ? [] : [{ name: "unit", label: "f_unit", helper: "e_unit_help", selector: text }]),
        ...((AUTO_UNIT.includes(v) && !(v === "forecast" && this._weather)) || (v === "ladder" && this._config.max != null && ["W", "kW"].includes(this._stateObj?.attributes.unit_of_measurement)) ? [{ name: "auto_unit", label: "e_auto_unit", helper: "e_auto_unit_hint", selector: toggle }] : []),
        ...(v === "binary" ? [{ name: "active_state", label: "ed_gt_on_template", template: true, selector: stateSelector(this._config.entity) }] : []),
        ...(v === "spark" ? [{ name: "points", label: "ed_gt_points", selector: number(2, 400) }] : []),
        ...(reads ? [REFRESH] : []),
      ],
    };
  }

  get _zoneSchema() {
    return [
      { name: "label", label: "e_label", template: true, selector: { text: {} } },
      { name: "to", label: "e_zone_to", helper: "e_zone_to_hint", selector: { number: { mode: "box", step: "any" } } },
      { name: "entity", label: "e_zone_entity", helper: "ed_zone_entity_help", selector: { entity: { domain: ["number", "input_number", "sensor"] } } },
      { name: "closed", label: "e_zone_closed", selector: { boolean: {} } },
    ];
  }

  _zoneFromForm(old, value) {
    const zone = { ...old, ...value };
    for (const key of ["label", "to", "entity", "color"]) if (zone[key] == null || zone[key] === "") delete zone[key];
    if (!zone.closed) delete zone.closed;
    return zone;
  }

  _zoneTitle(zone, i) {
    if (zone.label && !String(zone.label).includes("{{")) return zone.label;
    return this.hass?.states[zone.entity]?.attributes?.friendly_name || t("e_zone_n", this.hass, { n: i + 1 });
  }

  _zoneList(zones) {
    return itemListField(this, "zones", this._config.zones, {
      schema: this._zoneSchema,
      itemLabel: (zone, i) => this._zoneTitle(zone, i),
      fromForm: this._zoneFromForm,
      newItem: () => ({}),
      itemExtra: (zone, update) => html`<materia-color-picker
        .hass=${this.hass}
        .label=${t("e_color", this.hass)}
        .value=${zone.color || ""}
        @value-changed=${(e) => {
          e.stopPropagation();
          update(this._zoneFromForm(zone, { color: e.detail.value }));
        }}
      ></materia-color-picker>`,
      addLabel: "e_zones",
      addText: "e_zone_add",
    });
  }
}

customElements.define("materia-glance-tile-editor", MateriaGlanceTileEditor);
