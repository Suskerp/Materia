import { html, css } from "lit";
import { computeHelper, computeLabel, sortableList } from "../../utils/editor-helpers.js";
import { SmartEditorBase, isTemplate } from "../../utils/smart-editor.js";
import { localize, t } from "../../utils/i18n.js";
import { itemListField } from "../../utils/media-editors.js";
import { rampField, rampStyles } from "../../utils/ramp-editor.js";
import { followsVacuumCard } from "../../utils/vacuum-status.js";
import { BRAND_FIELD, USE_CARD_FIELD, vacuumDefaults, vacuumEntitySection, vacuumStateSection, vacuumValue } from "../vacuum-hero/fields.js";

/** A mark on the scale. */
const MARKER_SCHEMA = [
  { name: "value", label: "e_marker_value", required: true, selector: { text: {} } },
  { name: "label", label: "e_label", selector: { template: {} } },
];

const VARIANTS = [
  { value: "percent", label: "e_percen_fillin_cookie" },
  { value: "battery", label: "e_batter_vertic_bar" },
  { value: "temperature", label: "e_temper_thermo" },
  { value: "power", label: "e_power_load_bars" },
  { value: "energy", label: "e_energy" },
  { value: "binary", label: "e_on_off_spinni" },
  { value: "plain", label: "e_plain_value" },
  { value: "vacuum", label: "e_robot_vacuum_state" },
  // The gauge family: these spend the tile's empty half on the scale, so all
  // four need a max they can calibrate against (config, the entity's own max
  // attribute, or 100 for a percentage).
  { value: "fill", label: "e_gauge_tile_floods" },
  { value: "bar", label: "e_gauge_value_over" },
  { value: "ladder", label: "e_gauge_ladder_bars" },
  { value: "ring", label: "e_gauge_ring_beside" },
  { value: "scale", label: "e_gauge_positi_on" },
  { value: "zones", label: "e_gauge_zones" },
  { value: "forecast", label: "e_forecast_hours" },
  // The history family: these ask the recorder for the measurement's past.
  { value: "spark", label: "e_histor_area_sparkl" },
  { value: "sparkline", label: "e_histor_bare_line" },
  { value: "weekbars", label: "e_histor_bar_per" },
  { value: "events", label: "e_histor_event_ticks" },
  { value: "detail", label: "e_summar_value_histor" },
  { value: "progress_summary", label: "e_summar_progre_ring" },
];

/** Variants that fetch history. */
const HISTORIC = ["spark", "sparkline", "weekbars", "events"];
/** ...of which these bucket by day rather than plotting a line. */
const BUCKETED = ["weekbars", "events"];

/** Variants that read _gaugeRange and so accept min/max. */
const SCALED = ["fill", "bar", "ladder", "ring", "scale", "progress_summary"];

/** Variants that do not show the unit of the entity. */
const NO_UNIT = ["percent", "battery", "binary", "vacuum"];

class MateriaGlanceTileEditor extends SmartEditorBase {
  static properties = {
    _expanded: { state: true },
  };

  static styles = [
    SmartEditorBase.styles,
    rampStyles,
    css`
      .options-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        margin-top: 16px;
        font-weight: 600;
        font-size: 14px;
      }
      .option-card {
        border: 1px solid var(--divider-color, rgba(0, 0, 0, 0.12));
        border-radius: 12px;
        margin-top: 8px;
        overflow: hidden;
      }
      .option-header {
        display: flex;
        align-items: center;
        gap: 4px;
        padding: 4px 4px 4px 12px;
        background: var(--secondary-background-color, rgba(0, 0, 0, 0.04));
      }
      .option-header span {
        flex: 1;
        font-size: 13px;
        font-weight: 500;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .option-body {
        padding: 8px 12px 12px;
        display: flex;
        flex-direction: column;
        gap: 8px;
      }
      .option-body ha-form {
        display: block;
        width: 100%;
      }
    `,
  ];

  /* The threshold/label defaults belong to the soil-moisture scale the percent
     tile draws, and the full-load watts to the power tile — both scoped to the
     variant, exactly like the fields they sit next to. The temperature scale is
     deliberately absent: its default depends on the entity's unit (10–30 °C,
     50–86 °F), so the field labels state it instead. */
  /** A vacuum with the options of its vacuum card. */
  get _followsVacuum() {
    return this._config?.variant === "vacuum" && followsVacuumCard(this._config, this.hass, this);
  }

  _formData() {
    const v = this._config?.variant;
    const perVariant =
      v === "percent"
        ? {
            surface: "auto",
            critical_dry: 10,
            dry_below: 20,
            soggy_above: 60,
            dry_label: t("gt_needs_water_now", this.hass),
            soon_label: t("gt_water_soon", this.hass),
            optimal_label: t("gt_optimal", this.hass),
            wet_label: t("gt_overwatered", this.hass),
          }
        : v === "power"
          ? // bars is seeded at 5 because that is the ladder's real default,
            // and power has always drawn five — an editor that showed any
            // other number here would be lying about what the card does.
            { max: 3000, bars: 5 }
          : v === "ladder"
            ? { bars: 5 }
            : v === "spark" || v === "sparkline"
                ? // 24h and 48 points are the card's real defaults, and
                  // show_delta is true only for the area hero.
                  { hours: 24, points: 48, history_refresh: 5, show_delta: v === "spark", show_value: true }
                : v === "weekbars" || v === "events"
                  ? // 3 days, not the concept's 7/14: a window past the
                    // recorder's retention returns NO series at all.
                    { days: 3, aggregate: "delta", history_refresh: 5 }
                  : v === "zones"
                    ? { show_value: true }
                  : v === "forecast"
                    ? { show_x_axis: true }
                  : v === "detail"
                    ? { days: 7, aggregate: "delta", history_refresh: 5 }
                    : v === "vacuum"
                    ? { ...vacuumDefaults(this._config), use_vacuum_card: this._followsVacuum }
                    : {};
    return { variant: "percent", show_icon: true, ...perVariant, ...this._config };
  }

  _setField(name, value) {
    super._setField(name, vacuumValue(name, value));
  }

  _sectionsSignature() {
    return `${this._config?.variant || ""}|${this._followsVacuum}`;
  }

  get _sections() {
    const v = this._config?.variant;

    const content = {
      title: "e_content",
      icon: "mdi:card-text-outline",
      fields: [
        { name: "entity", required: true, selector: { entity: {} } },
        { name: "variant", label: "e_category", required: true, selector: { select: { mode: "dropdown", options: VARIANTS } } },
        { name: "name", label: "e_title", selector: { text: {} } },
        { name: "icon", label: "e_icon_overri_entity", selector: { icon: {} } },
        { name: "label", label: "e_subtitle", selector: { text: {} } },
        ...(NO_UNIT.includes(v) ? [] : [{ name: "unit", label: "f_unit", helper: "e_unit_help", selector: { text: {} } }]),
        { name: "active_state", label: "e_active_state_binary", helper: "e_option_state_value", template: true, selector: { text: {} } },
        ...(v === "binary" ? [{ name: "active_states", label: "e_active_states", selector: { select: { multiple: true, custom_value: true, options: ["on", "open", "home"] } } }] : []),
      ],
    };

    const extras = { title: "e_options", icon: "mdi:tune", fields: [] };
    if (v === "temperature") {
      extras.fields.push(
        { name: "min", label: "e_scale_min_defaul", selector: { number: { mode: "box" } } },
        { name: "max", label: "e_scale_max_defaul", selector: { number: { mode: "box" } } },
      );
    }
    if (v === "power") {
      extras.fields.push(
        { name: "max", label: "e_full_load_watts", selector: { number: { mode: "box" } } },
        { name: "bars", label: "e_number_bars_defaul", selector: { number: { min: 2, max: 40, mode: "box" } } },
      );
    }
    if (SCALED.includes(v)) {
      extras.fields.push(
        {
          name: "min",
          label: "e_scale_min_defaul2",
          selector: { number: { mode: "box", step: "any" } },
        },
        {
          name: "max",
          label: "e_scale_max_defaul2",
          helper: "e_withou_max_gauge",
          selector: { number: { mode: "box", step: "any" } },
        },
        {
          name: "caption",
          label: "e_captio_under_gauge",
          helper:
            "e_your_senten_in",
          template: true,
          selector: { text: {} },
        },
        {
          name: "precision",
          label: "e_decima_places_defaul",
          selector: { number: { min: 0, max: 6, mode: "box" } },
        },
      );
    }
    if (v === "ladder") {
      extras.fields.push({ name: "bars", label: "e_number_bars_defaul", selector: { number: { min: 2, max: 40, mode: "box" } } });
    }
    // The bar variant needs no caption field of its own: the Content
    // section's Subtitle IS the caption override, and repeating that same
    // name in a second section would put it in the schema twice.
    if (v === "scale") {
      extras.fields.push(
        {
          name: "good",
          label: "e_which_end_good",
          helper:
            "e_left_empty_ramp",
          selector: {
            select: {
              mode: "dropdown",
              options: [
                { value: "low", label: "e_low_values_are" },
                { value: "high", label: "e_high_values_are" },
              ],
            },
          },
        },
        {
          name: "min_label",
          label: "e_label_at_low",
          helper: "e_your_words_placeh",
          template: true,
          selector: { text: {} },
        },
        {
          name: "max_label",
          label: "e_label_at_high",
          helper: "e_same_placeh_empty",
          template: true,
          selector: { text: {} },
        },
        {
          name: "show_delta",
          label: "e_show_change_pill",
          helper: "e_fetche_histor_only",
          selector: { boolean: {} },
        },
        {
          name: "markers",
          render: (value) =>
            itemListField(this, "markers", value, {
              schema: MARKER_SCHEMA,
              itemLabel: (m) => (isTemplate(m?.label) ? null : m?.label) || (m?.value != null ? String(m.value) : null),
              newItem: () => ({}),
              addLabel: "e_markers",
            }),
        },
      );
    }
    if (v === "zones") {
      extras.fields.push(
        { name: "min", label: "e_scale_min_defaul2", selector: { number: { mode: "box", step: "any" } } },
        { name: "max", label: "e_scale_max_defaul2", helper: "e_withou_max_gauge", selector: { number: { mode: "box", step: "any" } } },
        { name: "precision", label: "e_decima_places_defaul", selector: { number: { min: 0, max: 6, mode: "box" } } },
        { name: "show_value", label: "e_show_value", selector: { boolean: {} } },
      );
    }
    if (v === "forecast") {
      extras.fields.push(
        {
          name: "forecast_attribute",
          label: "e_forecast_attribute",
          helper: "e_forecast_attribute_hint",
          selector: { attribute: { entity_id: this._config?.entity } },
        },
        { name: "forecast_key", label: "e_forecast_key", helper: "e_forecast_key_hint", selector: { text: {} } },
        { name: "actual_entity", label: "e_actual_entity", helper: "e_actual_entity_hint", selector: { entity: { domain: "sensor" } } },
        { name: "show_x_axis", label: "e_show_x_axis", selector: { boolean: {} } },
        { name: "show_y_axis", label: "e_show_y_axis", selector: { boolean: {} } },
        { name: "auto_unit", label: "e_auto_unit", helper: "e_auto_unit_hint", selector: { boolean: {} } },
        { name: "precision", label: "e_decima_places_defaul", selector: { number: { min: 0, max: 6, mode: "box" } } },
        ...[1, 2, 3].flatMap((i) => [
          { name: `metric_${i}_entity`, label: `e_suppor_metric_${i}`, selector: { entity: {} } },
          { name: `metric_${i}_label`, label: `e_metric_${i}_label`, template: true, selector: { text: {} } },
        ]),
      );
    }
    if (v === "plain") {
      extras.fields.push({ name: "battery_entity", label: "e_paired_batter_sensor", selector: { entity: { domain: "sensor" } } });
    }
    if (v === "energy") {
      extras.fields.push({ name: "auto_unit", label: "e_auto_unit", helper: "e_auto_unit_hint", selector: { boolean: {} } });
    }
    if (v === "detail") {
      extras.fields.push(
        { name: "auto_unit", label: "e_auto_unit", helper: "e_auto_unit_hint", selector: { boolean: {} } },
        { name: "days", label: "e_histor_bars_days", selector: { number: { min: 1, max: 90, mode: "box" } } },
        {
          name: "aggregate",
          label: "e_what_each_histor",
          selector: {
            select: {
              mode: "dropdown",
              options: [
                { value: "delta", label: "e_change_across_day" },
                { value: "mean", label: "e_average" },
                { value: "min", label: "e_minimum" },
                { value: "max", label: "e_maximum" },
                { value: "sum", label: "e_sum_sample" },
                { value: "count", label: "e_number_sample" },
              ],
            },
          },
        },
        { name: "metric_1_entity", label: "e_suppor_metric_1", selector: { entity: {} } },
        { name: "metric_1_label", label: "e_metric_1_label", template: true, selector: { text: {} } },
        { name: "metric_1_value", label: "e_metric_1_displa", helper: "e_option_jinja_text", template: true, selector: { text: {} } },
        { name: "metric_1_tap_action", label: "e_metric_1_tap", selector: { ui_action: { default_action: "more-info" } } },
        { name: "metric_2_entity", label: "e_suppor_metric_2", selector: { entity: {} } },
        { name: "metric_2_label", label: "e_metric_2_label", template: true, selector: { text: {} } },
        { name: "metric_2_value", label: "e_metric_2_displa", template: true, selector: { text: {} } },
        { name: "metric_2_tap_action", label: "e_metric_2_tap", selector: { ui_action: { default_action: "more-info" } } },
        { name: "metric_3_entity", label: "e_suppor_metric_3", selector: { entity: {} } },
        { name: "metric_3_label", label: "e_metric_3_label", template: true, selector: { text: {} } },
        { name: "metric_3_value", label: "e_metric_3_displa", template: true, selector: { text: {} } },
        { name: "metric_3_tap_action", label: "e_metric_3_tap", selector: { ui_action: { default_action: "more-info" } } },
        { name: "history_refresh", label: "e_refres_histor_every", selector: { number: { min: 1, max: 180, mode: "box" } } },
      );
    }
    if (v === "progress_summary") {
      extras.fields.push(
        {
          name: "headline",
          label: "e_headline",
          helper: "e_opt_jinja_headline",
          template: true,
          selector: { text: {} },
        },
        {
          name: "footer",
          label: "e_footer",
          helper: "e_opt_jinja_footer",
          template: true,
          selector: { text: {} },
        },
        { name: "footer_icon", label: "e_footer_icon", selector: { icon: {} } },
      );
    }
    if (v === "vacuum") {
      extras.fields.push(USE_CARD_FIELD, ...(this._followsVacuum ? [] : [BRAND_FIELD]));
    }
    // Only meaningful for device_class: moisture (soil sensors) — harmless
    // no-ops for battery/humidity/other percent entities.
    if (v === "percent") {
      extras.fields.push(
        {
          name: "surface",
          label: "e_fill_surface",
          selector: {
            select: {
              mode: "dropdown",
              options: [
                { value: "auto", label: "e_surface_auto" },
                { value: "wave", label: "e_surface_wave" },
                { value: "still", label: "e_surface_still" },
              ],
            },
          },
        },
        { name: "critical_dry", label: "e_critic_dry_defaul", selector: { number: { min: 0, max: 100, mode: "box" } } },
        { name: "dry_below", label: "e_water_soon_defaul", selector: { number: { min: 0, max: 100, mode: "box" } } },
        { name: "soggy_above", label: "e_overwa_defaul_60", selector: { number: { min: 0, max: 100, mode: "box" } } },
        { name: "dry_label", label: "e_needs_water_now", selector: { text: {} } },
        { name: "soon_label", label: "e_water_soon_label", selector: { text: {} } },
        { name: "optimal_label", label: "e_optima_label", selector: { text: {} } },
        { name: "wet_label", label: "e_overwa_label", selector: { text: {} } },
      );
    }

    if (HISTORIC.includes(v)) {
      if (BUCKETED.includes(v)) {
        extras.fields.push(
          {
            name: "days",
            label: "e_days_histor_defaul",
            helper:
              "e_kept_short_on",
            selector: { number: { min: 1, max: 90, mode: "box" } },
          },
          {
            name: "aggregate",
            label: "e_what_each_bar",
            helper: "e_change_how_much",
            selector: {
              select: {
                mode: "dropdown",
                options: [
                  { value: "delta", label: "e_change_across_day" },
                  { value: "mean", label: "e_average" },
                  { value: "min", label: "e_minimum" },
                  { value: "max", label: "e_maximum" },
                  { value: "sum", label: "e_sum_sample" },
                  { value: "count", label: "e_number_sample" },
                ],
              },
            },
          },
          {
            name: "summary_period",
            label: "e_separa_captio_period",
            helper:
              "e_keeps_visibl_bars",
            selector: {
              select: {
                mode: "dropdown",
                options: [
                  { value: "current_month", label: "e_curren_calend_month" },
                ],
              },
            },
          },
        );
      } else {
        extras.fields.push(
          {
            name: "hours",
            label: "e_hours_histor_defaul",
            helper: "e_window_longer_than",
            selector: { number: { min: 1, max: 2160, mode: "box" } },
          },
          { name: "points", label: "e_points_plotte_defaul", selector: { number: { min: 2, max: 400, mode: "box" } } },
          ...(v === "spark"
            ? [
                { name: "show_delta", label: "e_show_change_pill", selector: { boolean: {} } },
                {
                  name: "delta_label",
                  label: "e_change_pill_text",
                  helper: "e_placeh_delta_delta",
                  template: true,
                  selector: { text: {} },
                },
              ]
            : []),
        );
      }
      extras.fields.push(
        {
          name: "caption",
          label: "e_caption",
          helper: "e_your_words_placeh2",
          template: true,
          selector: { text: {} },
        },
        {
          name: "history_refresh",
          label: "e_refres_every_n",
          helper: "e_histor_polled_on",
          selector: { number: { min: 1, max: 180, mode: "box" } },
        },
      );
    }

    const appearance = {
      title: "e_appearance",
      icon: "mdi:palette-outline",
      fields: [
        ...(v === "scale"
          ? [{ name: "ramp", render: (value) => rampField(this, { ramp: value, commit: (steps) => this._setField("ramp", steps.length ? steps : undefined), title: "e_scale_colors" }) }]
          : []),
        { name: "accent", label: "e_accent_color_fill", color: true, template: true, selector: { text: {} } },
        { name: "color", label: "e_tile_color", color: true, template: true, selector: { text: {} } },
        { name: "color_on", label: "e_text_color", color: true, template: true, selector: { text: {} } },
        { name: "show_icon", label: "e_show_icon_beside", selector: { boolean: {} } },
      ],
    };

    const actions = {
      title: "e_actions",
      icon: "mdi:gesture-tap",
      fields: [{ name: "tap_action", selector: { ui_action: { default_action: "more-info" } } }],
    };

    if (v === "vacuum" && !this._followsVacuum) return [content, extras, vacuumEntitySection({ status: true }), vacuumStateSection({ status: true }), appearance, actions];
    return extras.fields.length
      ? [content, extras, appearance, actions]
      : [content, appearance, actions];
  }

  get _zoneSchema() {
    return [
      { name: "label", label: "e_label", template: true, selector: { text: {} } },
      { name: "to", label: "e_zone_to", helper: "e_zone_to_hint", selector: { number: { mode: "box", step: "any" } } },
      { name: "entity", label: "e_zone_entity", selector: { entity: { domain: ["number", "input_number", "sensor"] } } },
      { name: "closed", label: "e_zone_closed", selector: { boolean: {} } },
    ];
  }

  _zones() {
    return Array.isArray(this._config?.zones) ? this._config.zones : [];
  }

  _commitZones(zones) {
    const next = { ...this._config };
    if (zones.length) next.zones = zones;
    else delete next.zones;
    this._commit(next);
  }

  _updateZone(index, value) {
    const zone = { ...this._zones()[index], ...value };
    for (const key of ["label", "to", "entity", "color"]) if (zone[key] == null || zone[key] === "") delete zone[key];
    if (!zone.closed) delete zone.closed;
    this._commitZones(this._zones().map((z, i) => (i === index ? zone : z)));
  }

  _moveZone(from, to) {
    const zones = [...this._zones()];
    const [moved] = zones.splice(from, 1);
    zones.splice(to, 0, moved);
    this._expanded = null;
    this._commitZones(zones);
  }

  _zoneTitle(zone, i) {
    if (zone.label && !String(zone.label).includes("{{")) return zone.label;
    return this.hass?.states[zone.entity]?.attributes?.friendly_name || t("e_zone_n", this.hass, { n: i + 1 });
  }

  _renderExtra() {
    if (this._config?.variant !== "zones") return "";
    const zones = this._zones();
    return html`
      <div class="options-header">
        <span>${t("e_zones", this.hass)}</span>
        <ha-icon-button
          .label=${t("e_zone_add", this.hass)}
          @click=${() => {
            this._expanded = zones.length;
            this._commitZones([...zones, {}]);
          }}
        >
          <ha-icon icon="mdi:plus"></ha-icon>
        </ha-icon-button>
      </div>
      ${sortableList(
        (from, to) => this._moveZone(from, to),
        zones.map(
          (zone, i) => html`
            <div class="option-card">
              <div class="option-header">
                <ha-icon class="drag-handle" icon="mdi:drag"></ha-icon>
                <span>${this._zoneTitle(zone, i)}</span>
                <ha-icon-button @click=${() => (this._expanded = this._expanded === i ? null : i)}>
                  <ha-icon icon=${this._expanded === i ? "mdi:chevron-up" : "mdi:chevron-down"}></ha-icon>
                </ha-icon-button>
                <ha-icon-button
                  @click=${() => {
                    this._expanded = null;
                    this._commitZones(zones.filter((_, n) => n !== i));
                  }}
                >
                  <ha-icon icon="mdi:delete"></ha-icon>
                </ha-icon-button>
              </div>
              ${this._expanded === i
                ? html`<div class="option-body">
                    <ha-form
                      .hass=${this.hass}
                      .data=${zone}
                      .schema=${localize(this._zoneSchema, this.hass)}
                      .computeLabel=${computeLabel}
                      .computeHelper=${computeHelper}
                      @value-changed=${(e) => {
                        e.stopPropagation();
                        this._updateZone(i, e.detail.value);
                      }}
                    ></ha-form>
                    <materia-color-picker
                      .hass=${this.hass}
                      .label=${t("e_color", this.hass)}
                      .value=${zone.color || ""}
                      @value-changed=${(e) => {
                        e.stopPropagation();
                        this._updateZone(i, { color: e.detail.value });
                      }}
                    ></materia-color-picker>
                  </div>`
                : ""}
            </div>
          `
        )
      )}
    `;
  }
}

customElements.define("materia-glance-tile-editor", MateriaGlanceTileEditor);
