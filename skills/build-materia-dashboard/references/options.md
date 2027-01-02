# Options of cards without a table in the README

The main options. `T` means that it accepts a template. The visual editor shows
all of them. Names differ between cards: `materia-level` has `label` where
others have `name`.

**Contents:** [Rows and readings](#rows-and-readings) · [Choosing](#choosing) ·
[Attention](#attention) · [Layout](#layout) · [Media](#media) ·
[Security and vacuum](#security-and-vacuum)

## Rows and readings

| Card | Options |
|---|---|
| `materia-expander` | `entity` (optional, gives a switch), `name` T (needed without `entity`), `icon` T, `secondary` T, `progress` T (a percentage: sensor or number, a ring around the icon), `progress_color` T, `cards`, `expanded`, `collapsible`, `show_switch`, `size: large`, `flat`, `color` T, `color_on` T, `switch_color` T, `switch_color_on` T, `tap_action` (of the switch) |
| `materia-level` | `entity`, `label` T, `icon` T, `attribute`, `min`, `max`, `max_entity`, `step`, `unit`, `variant`, `slider_size`, `hide_stops`, `color` T, `color_on` T, `slider_color` T, `slider_track_color` T, `control_entity`, `control_icon`, `control_label`, `control_action` (a button at the end) |
| `materia-bars` | `rows` (each `entity`, `label`, `unit`, `color`, `max`; a row with only a `heading` starts a group), `eyebrow`, `meta`, `status`, `footnote`, `precision`, `auto_unit` (W or kW, Wh or kWh, by the size of the number), `ramp` (each `below`, `color`), `ramp_unit` (`percent` of the scale, or `value`), `background`, `background_on` |
| `materia-hero` | `entity`, `variant` (`tonal`, `plain`), `size` (`compact`, `large`), `countdown`, `name`, `title` T, `secondary` T, `value` T, `unit` T, `icon`, `progress_entity`, `level_entity` (a battery or a tank, fills the shape), `level_low`, `active_state`, `color` T, `color_on` T, `active_color` T, `active_color_on` T, `cards`, `alerts` (each `text` T, `entity`, `state`, `severity`, `icon`, `tap_action`), `tap_action` |
| `materia-heading` | `heading` T, `heading_style` (`title` or `subtitle`), `icon`, `secondary` T, `tap_action` |
| `materia-alerts` | `entity`, `max`, `expanded` |

## Choosing

| Card | Options |
|---|---|
| `materia-chips` | `entity`, `attribute`, `chips` (each `label`, `value`, `icon`), `multi_select`, `show_check`, `color`, `color_on` |
| `materia-cards` | `entity`, `attribute`, `items` (each `label`, `value`, `icon`, `secondary`, `tap_action`), `multi_select`, `carousel`, `sort_by_history`, `color`, `color_on` |
| `materia-bar-select` | `entity`, `attribute`, `label`, `options`, `off_option`, `off_icon`, `accent`, `accent_on`, `service`, `service_key` |
| `materia-select-hero` | `entity`, `name`, `options` (each `label`, `value`, `icon`, `short`, `secondary`), `burst`, `color`, `color_on` |
| `materia-time-input` | `entity`, `name`, `clearable`, `short_date`, `step` |
| `materia-toggle-chip` | `entity`, `name`, `icon`, `variant`, `label_on`, `label_off` |

## Attention

`materia-attention`: `heading`, `items`, `later_hours`, `layout` (`horizontal`,
`vertical` or `frame`), `card` (the card inside a `frame`), `id`, `rules_from`
(use the rules of the card with that `id`), `mode: later` (shows only what was
put off).

Each item: `name` T, `secondary` T, `icon`, `level` (`urgent`, `warning` or
`info`), `entity`, `conditions` (Home Assistant card conditions), `for_minutes`,
`action` with `action_label`, `action2` with `action2_label`, `later`,
`later_hours`. An item with `type: vacuum` brings in the messages of a robot:
`entity`, `brand`, `errors_only`. The item uses the options of the
`materia-hero` for the same robot on the dashboard, as do `materia-card`
and `materia-glance-tile`. `use_vacuum_card: false` turns this off.

## Layout

| Card | Options |
|---|---|
| `materia-tabs` | `items` (each `label`, `value`, `icon`, `count`, `cards`), `vertical: false` for a horizontal bar, `variant`, `selected` T, `buttons` (icon buttons at the end), `fill` (tabs take the space beside the buttons), `entity` (only when the choice must be shared) |
| `materia-switcher` | `items` (each `name`, `value` T, `card`), `bar: connected`, `size`, `remember` with `key` |
| `materia-stack` | `cards`, `direction` (`row` or `column`), `columns` (a grid, with `direction: column`), `joined` (one connected group), `gap` (without `joined`), `grow` (only a column without `joined`) |
| `materia-panel-host` | `cards`, `panels` (by name: `heading`, `actions`, `cards`), `mode` (`inline` or `sheet`), `timeout`, `gap` |

## Media

| Card | Options |
|---|---|
| `materia-art-scope` | `entity`, `cards`, `layout` (`stack`, `row`, `grid` or `kiosk`), `columns`, `gap`, `padding`, `background`, `panels`, `panel_timeout`, `attributes` |
| `materia-media-header` | `entity`, `source_menu`, `power_menu`, `stations`, `stations_label`, `show_source`, `show_power`, `show_volume`, `zone_name` |
| `materia-volume` | `entity`, `name`, `style` (`knob`, `arc` or `tap`), `show_name` |
| `materia-volume-ring` | `entity` |
| `materia-media-source` | `entity`, `mode: menu` |
| `materia-tile-grid` | `entity`, `items` (each `name`, `image`, `tap_action`), `tile` (`logo` or `cover`), `tile_background`, `columns`, `close_on_select` |

## Security and vacuum

These have many options for special cases. Start with the ones below and set
the rest in the visual editor.

| Card | Options |
|---|---|
| `materia-alarm` | `entity`, `modes`, `zones` (each `entity`, `name`), `zone_filter`, `hero`, `hold_ms`, `zones_start_expanded`, `disarmed_icon`, `triggered_icon`. Never a code |
| `materia-hero` for a doorbell | `variant: plain`, `countdown` in seconds, and two buttons in `cards`: one with `shape: cookie` and `turn`, one with `confirm: hold` |
| `materia-lock` | `entity`, `size` (`compact`, `large`), `name`, `secondary` T, `gesture` (`slide`, `hold`), `open_action`, `unlock_service` |
| `materia-hero` for a vacuum | Also `brand`, `show_controls`, `status_entity`, `room_entity`, `battery_entity`, `error_entity`, `progress_entity`, `level_low`, `consumable_hours`, `consumable_percent` |
