# Materia

Material You / Expressive card collection for Home Assistant.

## Overview

Materia is an opinionated collection of native [Lit](https://lit.dev/) custom cards styled with Material You (M3) design tokens. Born from patterns that emerged while building dashboards with off-the-shelf cards, Materia distills those layouts and interactions into standalone components -- no wrapping, no template cards, no dependencies on other custom cards.

The collection is split into two categories:

- **Cards** -- Dashboard content cards: entities, rooms, climate, weather, media players, security, vacuums, energy, scheduling, alerts and layout.
- **Elements** -- Smaller UI primitives: M3 buttons, button groups, badges, pills, checkboxes, menus and media controls.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/Suskerp/Materia/main/docs/images/everyday-dark.png">
  <img src="https://raw.githubusercontent.com/Suskerp/Materia/main/docs/images/everyday-light.png" width="868" alt="Everyday cards: badges, entity tiles, an unfolded room, a switch, a slider row and an attention card">
</picture>

See [all cards](#all-cards) for the full list, the [gallery](#gallery) for pictures, or the
[example dashboard](docs/examples/dashboard.yaml) for all of them in use.

Not sure which of the specialized variants to use? Start with the
[card selection guide](docs/CARD_CATALOG.md). It identifies the recommended
default for each job and documents the compatibility/deprecation policy.

Key capabilities:

- **Universal entity card** -- one `materia-card` auto-detects the domain (light, cover, switch, lock, vacuum, climate, scene, …) and adapts its controls, colors, and active state.
- **Visual editor** -- every card ships a sectioned GUI editor with an icon picker, a Material You color picker, and a per-field `</>` toggle that flips any field between a friendly control and a Jinja template.
- **Jinja2 templates** -- `name`, `subtitle`, `icon`, `color`, and `color_on` accept templates through Home Assistant's authenticated WebSocket template subscription, so fields update without polling the REST API on every state change.
- **Domain-aware active states** -- each domain maps to its own "active" state and accent colors (vacuum = cleaning, lock = locked, cover = open, climate = heat, …).
- **Smart sliders** -- dimmable lights and covers render a drag slider; non-dimmable entities render a tap toggle.

## Prerequisites

- Home Assistant 2024.1 or later
- [material-you-utilities-custom-harmonization](https://github.com/Suskerp/material-you-utilities-custom-harmonization) -- required for theming. This fork of material-you-utilities provides the semantic color tokens Materia depends on.
- [Material Symbols](https://github.com/beecho01/material-symbols) -- for the `m3o:` and `m3of:` icons that several cards use by default and the examples use. `mdi:` icons work without it.
- [Scheduler component](https://github.com/nielsfaber/scheduler-component) -- only for `materia-schedule`. [`materia-weekly-scheduler`](#materia-weekly-scheduler) uses it when it is installed.

## Installation

### HACS (recommended)

1. Open HACS in Home Assistant.
2. Go to **Frontend** and select the three-dot menu, then **Custom repositories**.
3. Add the repository URL and choose category **Dashboard**.
4. Search for "Materia" and install.

### Manual

1. Download every `.js` file in `dist/` from this repository: `materia.js` and
   `materia-editors-<hash>.js` (the visual editors, loaded only when you edit a card).
2. Copy them side by side into `config/www/community/materia/`.
3. Add the resource in **Settings > Dashboards > Resources**:

```yaml
url: /local/community/materia/materia.js
type: module
```

## Building with an AI agent

Let an agent build your dashboard? Give it the
[`build-materia-dashboard` skill](skills/build-materia-dashboard/SKILL.md). It explains what
every card, colour and option is for, how to lay out a page, and why to send a feature
request instead of using card-mod. For Claude Code:

```bash
for f in SKILL.md references/cards.md references/roles.md references/options.md; do
  curl -fsSL --create-dirs -o ~/.claude/skills/build-materia-dashboard/$f \
    https://raw.githubusercontent.com/Suskerp/Materia/main/skills/build-materia-dashboard/$f
done
```

Other agents can read the same files as instructions. Still review what the agent changes.

## Custom Colors

Materia expects a set of semantic custom-color tokens provided by the material-you-utilities setup. These are mapped to CSS custom properties such as `--md-sys-cust-color-light`, `--md-sys-cust-color-device-container`, etc.

### Default colors included

The canonical palette lives at `src/custom_colors.json` and the build copies it into `dist/custom_colors.json` on every build, so it is always present after HACS installation at:

```
/local/community/materia/custom_colors.json
```

Configure your [material-you-utilities-custom-harmonization](https://github.com/Suskerp/material-you-utilities-custom-harmonization) to reference this path for custom color harmonization. No manual file copying required.

To use your own colors, edit `src/custom_colors.json` and rebuild, edit the served file directly at `config/www/community/materia/custom_colors.json`, or point your material-you-utilities config at a JSON elsewhere.

### Color structure

```json
{
  "light": {
    "colors": {
      "light": "#FEE082",
      "on-light": "#745D00",
      "light-container": "#FEEFCA",
      "device": "#D9E2FE",
      "on-device": "#0156CF",
      "device-container": "#EDF0FF",
      "climate-heat-container": "#FFEEE9",
      "climate-heat": "#FFDFD4",
      "on-climate-heat": "#A14614",
      "climate-cool-container": "#EAF3FF",
      "climate-cool": "#D3E8FF",
      "on-climate-cool": "#327EA7",
      "climate-auto-container": "#EAF6EE",
      "climate-auto": "#D4EBDD",
      "on-climate-auto": "#2E5E44",
      "warning": "#D9A000",
      "on-warning": "#ffffff",
      "warning-container": "#FEEFCA",
      "on-warning-container": "#745D00",
      "weather-sun": "#F2B500",
      "weather-cloud": "#9FA9B7",
      "weather-cloud-dark": "#6F7A8A",
      "weather-rain": "#2E86E0",
      "weather-snow": "#AEB8C4",
      "weather-moon": "#5961C2"
    }
  },
  "dark": { "colors": { "...": "see src/custom_colors.json" } }
}
```

The semantic color names used across Materia cards are: `light`, `device`, `climate-heat`, `climate-cool`, `climate-auto`, `water-eco`, `water-performance`, `warning`, and their `on-*` / `*-container` variants. These are surfaced (with swatches) in the color picker of every card editor, alongside the standard `--md-sys-color-*` system roles.

## Card Reference

### All cards

Every type is used in the [example dashboard](docs/examples/dashboard.yaml). Linked names have an options table below; the others are configured in their visual editor, and the media family is described in the [card selection guide](docs/CARD_CATALOG.md#expressive-media-family).

| | Card | What it does |
|---|---|---|
| **Everyday** | [`materia-card`](#materia-card) | Universal entity, navigation and action card |
|  | [`materia-room`](#materia-room) | Entity card that unfolds a grid of cards |
|  | `materia-expander` | Switch row whose settings fold open; `size: large` makes it as tall as a `materia-card`, `progress` draws a wavy progress ring around the icon |
|  | [`materia-switch`](#materia-switch) | Toggle row with an M3 switch |
|  | `materia-level` | Slider row for volumes, dimmers, number helpers |
|  | [`materia-list`](#materia-list) | Entity readings and lines of text |
|  | [`materia-glance-tile`](#materia-glance-tile) | Sensor tile: gauges, history, summaries |
|  | `materia-bars` | Readings as bars on one shared scale |
|  | `materia-hero` | Large state headline for one entity |
|  | `materia-heading` | Section heading |
| **Choosing and confirming** | [`materia-button-group`](#materia-button-group) | Segmented control, button row, media transport or toolbar |
|  | [`materia-button`](#materia-button) | M3 button, with optional hold to confirm |
|  | [`materia-split-button`](#materia-split-button) | Main action plus a menu of related ones |
|  | [`materia-menu`](#materia-menu) | Pick a value, or a menu of switches |
|  | `materia-chips` | Filter chips, single or multi-select |
|  | `materia-cards` | Selectable tiles, as a grid or carousel |
|  | [`materia-checkbox`](#materia-checkbox) | Checkbox row with custom checked logic |
|  | `materia-bar-select` | Climbing bars for an ordered select |
|  | `materia-select-hero` | A select whose current option fills the card |
|  | `materia-confirm` | Press and hold, or slide, to commit an action |
|  | `materia-time-input` | Time, date or date and time picker |
| **Status** | `materia-attention` | Rules that show only while they hold, most urgent first |
|  | [`materia-badge`](#materia-badge) | View badge with state and colours |
|  | [`materia-pill`](#materia-pill) | Compact status pill with ranges |
|  | [`materia-clock`](#materia-clock) | Analog clock |
| **Climate and schedules** | [`materia-climate-panel`](#materia-climate-panel) | Thermostat or humidity dial with foldable sections |
|  | [`materia-climate`](#materia-climate) | Compact thermostat |
|  | [`materia-humidifier`](#materia-humidifier) | Humidifier or dehumidifier control |
|  | [`materia-weekly-scheduler`](#materia-weekly-scheduler) | A week of periods for any group of devices |
|  | [`materia-schedule`](#materia-schedule) | One-off actions, windows and plans via Scheduler |
| **Weather** | [`materia-weather-glance`](#materia-weather-glance) | Weather pill for the home page |
|  | [`materia-weather-hero`](#materia-weather-hero) | Current conditions, large |
|  | [`materia-forecast-hourly`](#materia-forecast-daily--materia-forecast-hourly) | Hourly forecast strip |
|  | [`materia-forecast-daily`](#materia-forecast-daily--materia-forecast-hourly) | Daily forecast |
|  | [`materia-weather-metric`](#materia-weather-metric) | One metric: wind, UV, pollen, sun and more |
|  | [`materia-weather-tile`](#materia-weather-tile) | Large tilted temperature tile |
|  | [`materia-weather`](#materia-weather) | Compact condition card |
|  | `materia-alerts` | Weather warnings, hidden when there are none |
| **Media** | `materia-art-scope` | Colours the cards inside it from the cover; phone or kiosk layout |
|  | [`materia-media`](#materia-media) | Now playing, compact or as a player |
|  | [`materia-media-progress`](#materia-media-progress) | Wavy seek bar |
|  | `materia-media-header` | Source, power, stations and volume |
|  | `materia-media-source` | Source button |
|  | `materia-volume` | Volume as a knob, arc or tap-first bar |
|  | `materia-volume-ring` | Round button that opens the volume |
|  | `materia-tile-grid` | Image tiles, such as radio stations |
| **Security** | `materia-alarm` | Alarm panel: hold to arm, zones with bypass |
|  | [`materia-lock`](#materia-lock) | Slide or hold to lock and unlock |
|  | `materia-doorbell` | Ring countdown, buzz and unlock |
| **Vacuum** | `materia-vacuum-hero` | Robot status, progress and maintenance warnings |
| **Layout** | `materia-stack` | Cards in a row or column |
|  | `materia-tabs` | Tabs, each with its own cards |
|  | `materia-switcher` | Segmented bar over one card slot |
|  | `materia-panel-host` | Buttons that open named panels, inline or as a sheet |
|  | `materia-toggle-chip` | On/off chip or labelled switch, also for panel headers |
|  | [`materia-spacer`](#materia-spacer) | Empty space of an exact height |

### Gallery

The example dashboard's cards with made-up data, in the default colours. The pictures follow your light or dark GitHub theme.

**Readings**

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/Suskerp/Materia/main/docs/images/readings-dark.png">
  <img src="https://raw.githubusercontent.com/Suskerp/Materia/main/docs/images/readings-light.png" width="868" alt="Bars, sensor tiles, a list, a state headline and the clock">
</picture>

**Choosing and confirming**

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/Suskerp/Materia/main/docs/images/choosing-dark.png">
  <img src="https://raw.githubusercontent.com/Suskerp/Materia/main/docs/images/choosing-light.png" width="868" alt="Button groups, split button, menu, chips, selectable tiles, time input and hold to confirm">
</picture>

**Climate and schedules**

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/Suskerp/Materia/main/docs/images/climate-dark.png">
  <img src="https://raw.githubusercontent.com/Suskerp/Materia/main/docs/images/climate-light.png" width="1288" alt="Thermostat dial with zones, compact thermostat, dehumidifier, weekly schedule and pool schedules">
</picture>

**Weather**

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/Suskerp/Materia/main/docs/images/weather-dark.png">
  <img src="https://raw.githubusercontent.com/Suskerp/Materia/main/docs/images/weather-light.png" width="1288" alt="Current conditions, hourly and daily forecast, a warning, and wind, UV, rain, sun, humidity, pressure and pollen">
</picture>

**Media**

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/Suskerp/Materia/main/docs/images/media-dark.png">
  <img src="https://raw.githubusercontent.com/Suskerp/Materia/main/docs/images/media-light.png" width="1288" alt="Player coloured from its cover art, volume knob, radio stations and a compact player">
</picture>

**Security**

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/Suskerp/Materia/main/docs/images/security-dark.png">
  <img src="https://raw.githubusercontent.com/Suskerp/Materia/main/docs/images/security-light.png" width="1288" alt="Alarm panel, doorbell and lock">
</picture>

**Vacuum**

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/Suskerp/Materia/main/docs/images/vacuum-dark.png">
  <img src="https://raw.githubusercontent.com/Suskerp/Materia/main/docs/images/vacuum-light.png" width="868" alt="Robot status with a maintenance warning, cleaning mode, suction and child lock">
</picture>

### Alarm code migration

Materia does not accept alarm codes in Lovelace configuration. Dashboard YAML
is readable configuration, not a secret store. Older configurations may contain
a `code:` key on `materia-alarm`; Materia now ignores that key and removes
it on the next intentional visual-editor change. If a dashboard containing a
code was shared or exported, change the alarm code. Panels that require a code
must be armed through Home Assistant's native alarm details, where the code is
entered at the time of use.

### Cards

---

#### `materia-card`

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/Suskerp/Materia/main/docs/images/card-card-dark.png">
  <img src="https://raw.githubusercontent.com/Suskerp/Materia/main/docs/images/card-card-light.png" width="228" alt="materia-card">
</picture>

The universal entity card. It auto-detects the entity's domain and adapts: dimmable lights and covers get a drag slider, covers get up/stop/down sub-buttons, scenes render tonal, and each domain maps to its own active state and accent colors. Numeric sensor states are rounded to 2 decimals and shown with their unit. `entity` is **optional** -- omit it for a navigation/action tile (icon + name + subtitle + `tap_action`).

```yaml
type: custom:materia-card
entity: light.living_room
name: Living Room
icon: mdi:sofa
```

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `entity` | string | | Entity ID. **Optional** -- omit for a navigation/action tile |
| `name` | string | friendly name | Display name. *Templatable* |
| `subtitle` | string | | Secondary line. *Templatable* |
| `subtitle_inline` | boolean | `true` | Render the subtitle on the state line as `State · Subtitle`. Set `false` to stack it on its own row |
| `icon` | string | domain / entity default | Icon to show. *Templatable* |
| `color` | string | domain color | Background color when active. *Templatable* |
| `color_on` | string | domain color | Text/icon color when active. *Templatable* |
| `show_state` | boolean | `true` | Show the entity state text |
| `show_last_changed` | boolean | `false` | Append relative "x ago" to the state line |
| `show_slider` | boolean | auto | Force the brightness/position slider on or off (lights/covers) |
| `slider_turn_off` | boolean | `false` | Allow the light slider to reach 0% and turn the light off |
| `show_sub_buttons` | boolean | auto (cover) | Show the auto cover up/stop/down buttons |
| `show_stop` | boolean | `true` | Include the stop button on cover sub-buttons |
| `active_state` | string \| list | domain default | Override the state(s) considered "active" |
| `sub_buttons` | array | | Custom buttons `{ icon, name, tap_action }` (overrides the auto cover buttons) |
| `tap_action` | object | toggle | Tap action. `navigate` and `materia-panel` add a chevron |

See [Domain-aware active states](#domain-aware-active-states) for the auto-detected behavior per domain.

---

#### `materia-room`

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/Suskerp/Materia/main/docs/images/card-room-dark.png">
  <img src="https://raw.githubusercontent.com/Suskerp/Materia/main/docs/images/card-room-light.png" width="432" alt="materia-room">
</picture>

A room card built on `materia-card` (so it accepts all of its title-row options) with an expandable grid of child cards. The title row reflects/controls the primary entity; tapping the body toggles or runs `tap_action`.

```yaml
type: custom:materia-room
entity: light.living_room
name: Living Room
icon: mdi:sofa
columns: 2
cards:
  - type: custom:materia-card
    entity: light.floor_lamp
    name: Floor Lamp
  - type: custom:materia-card
    entity: light.table_lamp
    name: Table Lamp
```

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| *(all `materia-card` title-row options)* | | | `name`, `subtitle`, `icon`, `color`, `color_on`, `show_state`, `subtitle_inline`, `tap_action`, … |
| `entity` | string | **required** | Primary entity for the title row (typically a light group) |
| `columns` | number | `2` | Number of columns in the child grid |
| `cards` | array | | Child card configs rendered in the grid |

---

#### `materia-climate`

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/Suskerp/Materia/main/docs/images/card-climate-dark.png">
  <img src="https://raw.githubusercontent.com/Suskerp/Materia/main/docs/images/card-climate-light.png" width="432" alt="materia-climate">
</picture>

A climate thermostat card with mode-based theming (heat / cool / auto / off) and `±` temperature controls. The status line shows current / humidity / outdoor temperatures, including when the thermostat is off.

```yaml
type: custom:materia-climate
entity: climate.living_room
name: Living Room
step: 0.5
humidity_entity: sensor.living_room_humidity
outdoor_temp_entity: sensor.outdoor_temperature
```

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `entity` | string | **required** | Climate entity ID |
| `name` | string | **required** | Display name. *Templatable* |
| `temperature_entity` | string | | Current-temperature sensor (defaults to the climate entity's `current_temperature`) |
| `humidity_entity` | string | | Humidity sensor shown in the status line |
| `outdoor_temp_entity` | string | | Outdoor-temperature sensor shown in the status line |
| `step` | number | `0.5` | Temperature adjustment step |
| `tap_action` | object | `{ action: "more-info" }` | Tap action |

---

#### `materia-humidifier`

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/Suskerp/Materia/main/docs/images/card-humidifier-dark.png">
  <img src="https://raw.githubusercontent.com/Suskerp/Materia/main/docs/images/card-humidifier-light.png" width="432" alt="materia-humidifier">
</picture>

A humidifier/dehumidifier card with power, target-humidity controls, live humidity and optional device modes. Limits and step size come from the entity, so the card respects the capabilities of each device.

```yaml
type: custom:materia-humidifier
entity: humidifier.bedroom
name: Bedroom
show_modes: true
# Optional when the device does not report current_humidity:
humidity_entity: sensor.bedroom_humidity
```

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `entity` | string | **required** | Humidifier entity ID |
| `name` | string | entity friendly name | Display name. *Templatable* |
| `humidity_entity` | string | | External sensor used for current humidity |
| `step` | number | entity step or `1` | Override the humidity adjustment step |
| `show_modes` | boolean | `true` | Show mode controls when the device offers multiple modes |
| `tap_action` | object | `{ action: "more-info" }` | Card-background tap action |

---

#### `materia-weather`

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/Suskerp/Materia/main/docs/images/card-weather-dark.png">
  <img src="https://raw.githubusercontent.com/Suskerp/Materia/main/docs/images/card-weather-light.png" width="432" alt="materia-weather">
</picture>

A compact weather pill showing a name, a condition icon, and an inline state line (temperature · condition · humidity).

```yaml
type: custom:materia-weather
entity: weather.home
name: Weather
show_temperature: true
temperature_entity: sensor.outdoor_temperature
humidity_entity: sensor.outdoor_humidity
```

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `entity` | string | **required** | Weather entity ID |
| `name` | string | temperature | Display name. *Templatable* |
| `icon` | string | condition icon | Icon override. *Templatable* |
| `show_temperature` | boolean | `true` | Show the temperature inline on the state line |
| `temperature_entity` | string | | Temperature sensor (overrides the weather entity's temperature attribute) |
| `humidity_entity` | string | | Humidity sensor (falls back to the weather entity's humidity attribute) |
| `tap_action` | object | `{ action: "more-info" }` | Tap action |

---

#### `materia-weather-tile`

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/Suskerp/Materia/main/docs/images/card-weather-tile-dark.png">
  <img src="https://raw.githubusercontent.com/Suskerp/Materia/main/docs/images/card-weather-tile-light.png" width="228" alt="materia-weather-tile">
</picture>

A large, diagonally-tilted weather tile inspired by the Pixel weather widget -- a big temperature, an optional small min/max subscript, and a **colored** condition icon. Uses the M3 **pill** shape ([Material 3 shape](https://m3.material.io/styles/shape)) and defaults to the same surface color as `materia-clock`, so the two read as a matching set. The condition icons are drawn with the harmonized `--md-sys-cust-color-weather-*` colors (see [Custom Colors](#custom-colors)). The tilt/size/position layout is fixed; only the entity, min/max, mirror, and colors are configurable.

```yaml
type: custom:materia-weather-tile
entity: weather.home
temperature_entity: sensor.outdoor_temperature
show_minmax: true
```

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `entity` | string | **required** | Weather entity ID |
| `temperature_entity` | string | | Temperature sensor (overrides the weather entity's temperature attribute) |
| `show_minmax` | boolean | `true` | Show today's min/max as a small subscript (from `high_entity`/`low_entity`, else the weather entity's daily forecast) |
| `high_entity` | string | | High-temperature sensor override |
| `low_entity` | string | | Low-temperature sensor override |
| `mirror` | boolean | `false` | Mirror the layout (temperature left, icon right) |
| `icon` | string | colored glyph | Override with a monochrome HA icon instead of the colored glyph. *Templatable* |
| `color` | string | `surface-container-high` | Blob background. *Color picker / templatable* |
| `color_on` | string | `primary` | Temperature / text color. *Color picker / templatable* |
| `minmax_color` | string | text color | Min/max subscript color. *Color picker / templatable* |
| `tap_action` | object | `{ action: "more-info" }` | Tap action |

---

#### `materia-clock`

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/Suskerp/Materia/main/docs/images/card-clock-dark.png">
  <img src="https://raw.githubusercontent.com/Suskerp/Materia/main/docs/images/card-clock-light.png" width="228" alt="materia-clock">
</picture>

A Material You analog clock. Supports the **12-sided cookie** face ([Material 3 shape](https://m3.material.io/styles/shape)), hour numerals or dots, a large faint digital readout, and a date label that drifts into the largest gap between the hands and curves along the rim (Pixel-clock style).

```yaml
type: custom:materia-clock
cookie: true
numbers: dots
digital: true
date: true
second_dot: true
```

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `cookie` | boolean | `false` | 12-sided cookie face instead of a plain circle |
| `numbers` | string | `cardinal` | `cardinal` (12·3·6·9), `all` (1-12), `dots` (hour markers), or `none` |
| `show_seconds` | boolean | `true` | Show the second hand |
| `second_dot` | boolean | `false` | Render the second indicator as a rim dot instead of a hand |
| `smooth` | boolean | `false` | Sweeping (smooth) second hand |
| `digital` | boolean | `false` | Large faint HH/MM readout behind the hands |
| `date` | boolean | `false` | Date label placed in the largest gap between the hands |
| `hand_width` | number | `5` | Hand thickness (1-12) |
| `size` | number | `10` | Size 1-10 (10 = fill the card) |
| `face_color` / `number_color` / `hand_color` / `second_color` | string | theme | Color overrides. *Color picker / templatable* |

---

#### `materia-button-group`

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/Suskerp/Materia/main/docs/images/card-button-group-dark.png">
  <img src="https://raw.githubusercontent.com/Suskerp/Materia/main/docs/images/card-button-group-light.png" width="432" alt="materia-button-group">
</picture>

The M3 **button group**. The spec describes one component with two configurations, so both live here behind `group`:

- **`connected`** (default) — buttons joined with 2dp seams into a segmented control, driven by an entity's state/attribute. Configured with `options`.
- **`standard`** — buttons spaced in a row, each with its own action and variant. Configured with `buttons`; an entry carrying `options` renders as a `materia-split-button`.

`size` applies to the **whole group** — M3 sizes a group as one unit, so a per-button `size` inside `buttons` is ignored. Note `variant` is the *surface* style (filled/tonal), which is why the configuration axis is `group`.

```yaml
# connected — segmented selector
type: custom:materia-button-group
entity: input_select.hvac_mode
group: connected
size: m
options:
  - label: Heat
    value: heat
    icon: mdi:fire

# standard — spaced row, with a split button leading it
type: custom:materia-button-group
group: standard
size: l
gap: 4
buttons:
  - type: split
    icon: m3o:play-arrow
    label: Clean
    subtitle: Vac + mop
    wide: true
    flex: 2.4
    options:
      - label: Vac only
        value: "off"
  - icon: m3o:stop
    variant: tonal
    wide: true
    flex: 1
```

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `group` | `connected` \| `standard` | `connected` | Which spec configuration to render |
| `size` | `xs`…`xl` | `m` | Sizes the whole group (`standard` uses `materia-button`'s scale, `connected` its own) |
| `variant` | `filled` \| `tonal` | `tonal` | Surface style |
| `options` | array | | **connected** — `{label, value, icon, entity, active, tap_action}` |
| `buttons` | array | | **standard** — `materia-button` configs; `options` on one makes it a split button |
| `gap` / `padding` | number | 8 / 4 | **standard** — spacing (px) |
| `entity` / `attribute` | string | | **connected** — what drives selection |
| `preset` | string | `secondary` | **connected** — color preset, or `custom` |
| `multi_select` / `columns` | boolean / number | | **connected** — allow several active, wrap into a grid |
| `active_shape` | `square` | | **connected** — selected segment morphs square |
| `color_active` / `color_on_active` | string | | **connected** — with `preset: custom`. *Templatable* |

> `custom:materia-icon-row` is **deprecated** — it forwards to `group: standard`. Existing dashboards keep working; write new cards with the canonical name.

#### `materia-climate-panel`

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/Suskerp/Materia/main/docs/images/card-climate-panel-dark.png">
  <img src="https://raw.githubusercontent.com/Suskerp/Materia/main/docs/images/card-climate-panel-light.png" width="432" alt="materia-climate-panel">
</picture>

The full climate surface for both `climate` and `humidifier` entities: a temperature or humidity dial as hero, the applicable mode group as a connected segment, and below them wallet-style sections you compose yourself — each one either a section with **cards for settings** or a compact **menu** row. Rows show live `info` (templates supported) and optional action chips. `section_mode` decides for the whole card how sections open: folded out in the card with exactly one open (`fold`), or as rows that each open a pop-up (`link`). Humidifiers and dehumidifiers automatically use `%`, their reported target range and step, and the native `humidifier` services.

```yaml
type: custom:materia-climate-panel
entity: climate.home
sections:
  - title: Zones
    icon: mdi:heating-coil
    info: "{{ ... }}"            # closed-bar status, Jinja OK
    actions:
      - label: All off
        tap_action: { action: perform-action, perform_action: switch.turn_off, target: { entity_id: [...] } }
    cards:
      - type: custom:materia-switch
        entity: switch.zone_living
        flat: true
  - title: Water heater
    style: menu                   # tap opens the operation-mode menu
    entity: water_heater.home
```

With pop-ups, a row can show what a schedule is doing now and open its settings:

```yaml
type: custom:materia-climate-panel
entity: climate.home
section_mode: link
sections:
  - title: "Day until {{ states('input_datetime.night_start')[:5] }}"
    heading: Climate schedule     # title of the pop-up
    icon: mdi:calendar-clock
    info: Follows the schedule
    cards:
      - type: custom:materia-switch
        entity: input_boolean.follow_schedule
      - type: custom:materia-time-input
        entity: input_datetime.night_start
  - title: Water heater
    style: menu
    entity: water_heater.home
```

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `entity` | string | **required** | Climate, humidifier, or dehumidifier entity |
| `section_mode` | `fold` \| `link` | `fold` | Sections fold out in the card, or each open a pop-up |
| `sections` | list | `[]` | `{title, icon, heading, style: section\|menu\|buttons, cards / entity+options, compact, info, info_entity, actions}`. `title` and `icon` of a section take templates |
| `reserve_height` | boolean | `false` | Keep the height of the tallest section |
| `temperature_entity` | string | | Current-temp sensor (marker on the dial) |
| `humidity_entity` | string | | Current-humidity sensor (marker on a humidity dial) |
| `step` | number | entity | Target step reported by the entity |
| `min_temp` / `max_temp` | number | entity | Temperature dial scale |
| `min_humidity` / `max_humidity` | number | entity | Humidity dial scale |
| `steppers` | `side` \| `below` | `side` | Stepper placement |
| `dial_size` | `default` \| `large` | `default` | `large` lets the dial fill its width, for a wall panel |
| `wave` | `auto` \| `always` \| `never` | `auto` | Dial wave animation |

A section holds cards for settings only: `materia-switch`, `-level`, `-time-input`, `-button-group`, `-bar-select`, `-chips`, `-menu`, `-checkbox`, `-button`, `-split-button`, `-toggle-chip`, `-heading`, `-spacer`, `-schedule`, `-weekly-scheduler`, and Home Assistant's `heading`. `conditional` and `materia-stack` are fine around those. Any other card, such as `materia-card`, shows an error; for a choice between options use a button group or a menu row.

`style: buttons` shows the options of a select or water heater in the row, without a menu. `compact: true` puts them beside the text as icons (up to three fit on a phone); otherwise they stand below it as words, each with its `secondary`:

```yaml
  - title: Water heater
    style: buttons
    compact: true
    icon: mdi:water-boiler
    entity: water_heater.home
```

Zone switches folded out in the panel automatically sync their track/thumb colors to the active hvac mode.

---

#### `materia-schedule`

Picks a moment or a daily window for something that should happen later. It works with the [Scheduler component](https://github.com/nielsfaber/scheduler-component), which must be installed first (only the `datetime` variant works without it). For a week of periods per room, use [`materia-weekly-scheduler`](#materia-weekly-scheduler).

What the card is for is set with `presentation`:

| `presentation` | Purpose | Stored in |
|--------|-------------|---------|
| `moment` | One date and time that runs a list of `steps`, each some time before or after it | One Scheduler entry per step |
| `datetime` | One date and time for your own automations to trigger on | An `input_datetime` helper |
| `manager` | List, add, edit, pause and delete the schedules of chosen devices | Scheduler entries |
| `inline` (default) / `sheet` | A picker that hands the chosen moment to `confirm_action`; `sheet` is always open, for use in a popup | Whatever the action does |

```yaml
# "I'm home on Friday at 18:00": heat three hours before, light at arrival
type: custom:materia-schedule
presentation: moment
name: I'm arriving home
steps:
  - offset_minutes: -180
    action:
      action: perform-action
      perform_action: climate.set_hvac_mode
      target: { entity_id: climate.living_room }
      data: { hvac_mode: heat }
  - offset_minutes: 0
    action:
      action: perform-action
      perform_action: light.turn_on
      target: { entity_id: light.hallway }
```

```yaml
# Manage the running times of a pump
type: custom:materia-schedule
presentation: manager
name: Pool schedules
editor_presentation: popup
schedule_types: [window, once]
targets:
  - entity: switch.pool_pump
    name: Pump
```

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `presentation` | string | `inline` | See above |
| `name` / `icon` | string | | Card identity |
| `steps` | list | | `moment`: `{offset_minutes, action}`; negative is before the moment |
| `datetime_entity` | string | | `datetime`: the `input_datetime` helper to set |
| `targets` | list | | `manager`: `{entity, name, icon, actions}`. `actions` (`{service, label, icon, service_data}`) is only needed for devices without a plain on/off, open/close or lock/unlock |
| `schedule_types` | list | `[window]` | `manager`: `window` (weekly start and stop), `once` and `plan` |
| `plans` | list | | `manager`: `{key, name, icon, phases}`, needed for the type `plan` |
| `editor_presentation` | `inline` \| `popup` | `inline` | `manager`: where a schedule is edited |
| `manager_tag` | string | from `name` for `moment` | Scheduler tag that keeps this card's entries together. Give every card its own |
| `presets` | list | built in for the picker | Quick picks: `{label, offset: 90m}` (`m`, `h`, `d`) or `{label, at: "18:00"}` with optional `days` (days from now) or `weekday` (1 is Monday) |
| `confirm_action` | action | | `inline` / `sheet`: runs on confirm. Its data can use `$datetime`, `$date`, `$time`, `$duration`, `$weekdays`, `$repeat`, `$trigger` and `$label` |
| `schedule_entity` | string | | `inline` / `sheet`: an existing `switch.schedule_*` window to edit |

**How it works.** Scheduler runs the actions, not the card, so they also run with every dashboard closed. The entries appear as `switch.schedule_*`. A one-time entry is deleted by Scheduler once it has run, after which the card is empty again. More on [plans and one-time moments](docs/SCHEDULER_PLANS.md).

---

#### `materia-weekly-scheduler`

A week of periods for any group of devices. Each group is stored in one of Home Assistant's own [schedule helpers](https://www.home-assistant.io/integrations/schedule/), and carried out by the [Scheduler component](https://github.com/nielsfaber/scheduler-component) when you have it. Tap empty time to add a period, tap a period to edit it, or hold it to drag it. Copy a day to other days, apply a preset, or set the whole home at once with a plan.

##### Who carries it out

The card only sets the schedule. Something else acts on it, per group with `run_by`:

| `run_by` | Who acts on the schedule |
|--------|-------------|
| `scheduler` | The Scheduler component. The card makes its entries and keeps them up to date |
| `other` | Anything that reads the schedule helper, such as [RoomMind](https://github.com/snazzybean/roommind) or [your own automation](#carrying-out-the-periods) |

You rarely need to set it. The default is `scheduler` when that component is installed, and `other` when it is not or when the group is a RoomMind thermostat.

##### Setup

1. **Create a schedule helper per group**: Settings > Devices & services > Helpers > Create helper > Schedule. Leave the week empty and do not change its entity ID afterwards: the card finds the helper by its original ID.
2. **Add the card** and, in its visual editor, add a group and pick its **entities**, everything you want to switch together, and that helper. A name, icon or default temperature per entity goes under **Settings per entity**.
3. **Have the periods carried out.** With the Scheduler component there is nothing to do. For RoomMind, pick the helper as the room's schedule there. Otherwise add the [automation](#carrying-out-the-periods) below.
4. Optional: add **presets** to a group and draw their day right there in the visual editor, then combine presets into **plans**. They are kept in the card, so a group needs only its one helper.

Needs Home Assistant 2024.10 or later. Presets in schedule helpers written in YAML need 2025.3.

```yaml
type: custom:materia-weekly-scheduler
title: Weekly schedule
groups:
  - name: Bedroom                              # RoomMind reads the helper itself
    icon: mdi:bed-outline
    schedule: schedule.bedroom_heating
    members:
      - entity: climate.roommind_bedroom
    presets:
      - name: Workday                          # kept in the card, no helper needed
        periods:
          - { from: "06:30", to: "08:00", temperature: 20 }
          - { from: "18:00", to: "22:30", temperature: 20 }
      - name: Home day
        periods:
          - { from: "07:30", to: "22:30", temperature: 20 }
  - name: Hallway                              # Scheduler, or your own automation
    icon: mdi:ceiling-light
    schedule: schedule.hallway_lights
    members:
      - entity: light.hallway
      - entity: switch.hallway_plug
    presets:
      - name: Evening
        periods:
          - from: "18:00"
            to: "23:00"
            actions:
              - entity: light.hallway
                start: { state: "on", brightness_pct: 30 }
                end: { state: "off" }
              - entity: switch.hallway_plug
                start: { state: "on" }
                end: { state: "off" }
plans:
  - name: Working from home
    groups:
      - schedule: schedule.bedroom_heating     # the group to change
        preset: Home day                       # the preset to copy into it
      - schedule: schedule.hallway_lights
        preset: Evening
```

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `groups` | list | **required** | The schedule groups, see below |
| `title` | string | translated | Title of the overview, shown with two or more groups |
| `plans` | list | | `{name, groups: [{schedule, preset}]}`: per group, the name of the preset to copy. For a preset in a helper: `{schedule, source, source_day}` with `source` its helper |

**Group**

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `schedule` | string | **required** | The schedule helper that stores this group. Must be made in the UI, not in YAML |
| `members` | list | | The devices, see below. An entity can appear once per group |
| `name` / `icon` | string | first device's icon | Group identity |
| `presets` | list | | Patterns to copy from, see below. Give each its own name within the group |
| `run_by` | `scheduler` \| `other` | detected | Who acts on the schedule, see above |
| `mode` | `heat` \| `cool` \| `auto` \| `light` \| `neutral` | from the first device | Colour of the group |

**Member**

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `entity` | string | **required** | `climate`, `humidifier`, `light`, `switch`, `input_boolean`, `fan`, `number`, `input_number`, `select`, `input_select`, `button`, `input_button`, `scene` or `script` |
| `name` / `icon` | string | entity | Device identity |
| `defaults` | object | from the entity | What a new period starts with. Give a thermostat its mode as well: `{ hvac_mode: heat, temperature: 19 }`. RoomMind needs only `temperature` |

**Preset**

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `name` | string | **required** | Shown in the preset list, and used by plans |
| `periods` | list | | Kept in the card: `{from, to, temperature}` for a single thermostat, else `{from, to, actions: [{entity, start, end}]}`. The same every day. `24:00` is midnight |
| `schedule` | string | | Instead of `periods`: a schedule helper to copy from. Use it for a preset that differs per day |
| `source_day` | `monday` to `sunday` | first day with periods | With `schedule`: the day that is copied to a single day. The whole week copies the whole week |

In the visual editor a preset has the same day bar as the card: tap empty time to add a period, tap one to edit it, hold to drag. **Stored in** switches between the card and a helper. Choosing **This card** for a preset that is in a helper copies the periods of one day, and plans keep working. Afterwards that helper can be deleted if nothing else uses it.

##### Example: a light schedule

One group with one light. In the morning it comes on bright and cool, in the evening dimmed and warm, and it goes off at the end of each period. With the Scheduler component this is all you need.

```yaml
type: custom:materia-weekly-scheduler
groups:
  - name: Living room lights
    icon: mdi:floor-lamp
    schedule: schedule.living_room_lights      # an empty schedule helper
    members:
      - entity: light.living_room
        defaults: { state: "on", brightness_pct: 40 }   # what a new period starts with
    presets:
      - name: Workday
        periods:
          - from: "06:30"
            to: "08:00"
            actions:
              - entity: light.living_room
                start: { state: "on", brightness_pct: 80, color_temp_kelvin: 4000 }
                end: { state: "off" }
          - from: "18:00"
            to: "23:00"
            actions:
              - entity: light.living_room
                start: { state: "on", brightness_pct: 40, color_temp_kelvin: 2700 }
                end: { state: "off" }
      - name: Evening only
        periods:
          - from: "18:00"
            to: "23:30"
            actions:
              - entity: light.living_room
                start: { state: "on", brightness_pct: 40, color_temp_kelvin: 2700 }
                end: { state: "off" }
```

The presets are only patterns. Open the group on the card, choose a preset and apply it to a day or to the whole week, or draw the periods on the day bar yourself. Leave out `color_temp_kelvin` for a light without colour temperature, and use `end: {}` to leave the light as it is.

##### How it works

A schedule helper is `on` during a period and `off` outside it. Home Assistant lets every period carry extra data, and shows that data as attributes of the helper while the period runs. The card stores there what each device should do at the start and at the end:

```yaml
# schedule.hallway_lights while a period runs
state: "on"
attributes:
  materia_actions: '[{"entity":"light.hallway","start":{"state":"on","brightness_pct":30},"end":{"state":"off"}}]'
```

- **With Scheduler.** Each time you save, the card also writes the week to Scheduler, with one entry for all days that do the same. The helper stays the original, and the entries carry the tag `materia_week_<helper>`. Edit the week on the card, not in Scheduler. An edit to a period that is running applies at once; scenes, scripts and buttons only run at the start.
- **With something else.** The helper goes on and off, and whatever reads it does the rest. A period with one thermostat also gets a plain `temperature` attribute, for thermostats that take their target from the helper.
- **With RoomMind.** A group whose only device is `climate.roommind_<area>` is recognised by itself. Its periods hold only a temperature, and RoomMind's eco temperature is shown outside them. Pick the helper as the room's schedule in RoomMind.
- **Presets and plans are copies.** Applying one writes its periods into the group's helper, and changing the preset later changes nothing in the group. They are never carried out themselves.
- **Saving writes the whole week** to the helper at once. The card offers Undo for a few seconds. If a plan fails halfway, the card puts the groups it already changed back.

##### Carrying out the periods

Only for groups with `run_by: other` that nothing else, such as RoomMind, acts on. One automation serves them all. Create an automation, choose **Edit in YAML**, paste this and list your groups' helpers under `entity_id` (not the presets).

<details>
<summary>Automation</summary>

```yaml
alias: Weekly schedule actions
description: Carries out the periods of materia-weekly-scheduler
mode: queued
triggers:
  - trigger: state
    entity_id:   # your groups' schedule helpers
      - schedule.hallway_lights
      - schedule.basement_air
variables:
  before: >-
    {% set s = trigger.from_state %}
    {{ (s.attributes.get('materia_actions') or '[]') | from_json if s and s.state == 'on' else [] }}
  after: >-
    {% set s = trigger.to_state %}
    {{ (s.attributes.get('materia_actions') or '[]') | from_json if s and s.state == 'on' else [] }}
conditions:
  - condition: template
    value_template: "{{ before != after }}"
actions:
  - variables:
      calls: >-
        {% set ns = namespace(todo=[], calls=[]) %}
        {% set starting = after | map(attribute='entity') | list %}
        {% for a in before if a.entity not in starting and a.end %}
          {% set ns.todo = ns.todo + [(a.entity, a.end)] %}
        {% endfor %}
        {% for a in after %}
          {% set ns.todo = ns.todo + [(a.entity, a.start)] %}
        {% endfor %}
        {% for entity, s in ns.todo %}
          {% set domain = entity.split('.')[0] %}
          {% set id = {'entity_id': entity} %}
          {% set rest = dict(s.items() | rejectattr(0, 'eq', 'state'), **id) %}
          {% if s.action is defined %}
            {% if s.action.action == 'toggle' %}
              {% set ns.calls = ns.calls + [{'action': 'homeassistant.toggle', 'data': id}] %}
            {% else %}
              {% set ns.calls = ns.calls + [{'action': s.action.perform_action or s.action.service,
                'data': dict(s.action.data or {}, **(s.action.target or {}))}] %}
            {% endif %}
          {% elif domain == 'climate' %}
            {% set only_mode = 'temperature' not in s and 'target_temp_low' not in s %}
            {% set ns.calls = ns.calls + [{'action': 'climate.set_hvac_mode' if only_mode else 'climate.set_temperature', 'data': rest}] %}
          {% elif domain == 'humidifier' %}
            {% set ns.calls = ns.calls + [{'action': 'humidifier.turn_' ~ s.state, 'data': id}] %}
            {% if 'humidity' in s %}
              {% set ns.calls = ns.calls + [{'action': 'humidifier.set_humidity', 'data': dict(id, humidity=s.humidity)}] %}
            {% endif %}
            {% if 'mode' in s %}
              {% set ns.calls = ns.calls + [{'action': 'humidifier.set_mode', 'data': dict(id, mode=s.mode)}] %}
            {% endif %}
          {% elif domain in ['number', 'input_number'] %}
            {% set ns.calls = ns.calls + [{'action': domain ~ '.set_value', 'data': rest}] %}
          {% elif domain in ['select', 'input_select'] %}
            {% set ns.calls = ns.calls + [{'action': domain ~ '.select_option', 'data': rest}] %}
          {% else %}
            {% set ns.calls = ns.calls + [{'action': domain ~ '.turn_' ~ s.state, 'data': rest}] %}
          {% endif %}
        {% endfor %}
        {{ ns.calls }}
  - repeat:
      for_each: "{{ calls }}"
      sequence:
        - action: "{{ repeat.item.action }}"
          data: "{{ repeat.item.data }}"
          continue_on_error: true
```

</details>

When a period starts, every device gets its start settings. When it ends, the devices that have end settings get those; "Leave as is" changes nothing. If the next period follows directly, a device that is in both goes straight to its new settings. Changing the period that is running takes effect at once.

##### Good to know

- **Only administrators can save.** Home Assistant does not let other users change helpers. They can look at the schedule.
- **"Schedule unavailable"** means that the helper does not exist, is written in YAML, or that its entity ID was changed.
- **A period made in Home Assistant's own helper editor** has no actions yet. Open it in the card and save it once.
- **Periods stay within a day** and cannot overlap. For a night, end one at 24:00 and start the next at 00:00.
- **An existing week goes to Scheduler at your next save**, not by itself. The same goes for a changed `run_by` or device list. Before you remove a group from the card, delete its entries in Scheduler.
- **After a restart** the automation sends nothing until the next start or end.
- **A change by hand** stays until the next start or end.

---

#### `materia-switch`

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/Suskerp/Materia/main/docs/images/card-switch-dark.png">
  <img src="https://raw.githubusercontent.com/Suskerp/Materia/main/docs/images/card-switch-light.png" width="432" alt="materia-switch">
</picture>

Generic toggle row: icon + name + secondary line + a spec-faithful M3 switch. Compose lists (heating zones, plugs) from several of these.

```yaml
type: custom:materia-switch
entity: switch.zone_living
secondary: "{{ 'Heating' if ... else 'Idle' }}"
```

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `entity` | string | **required** | Any toggleable entity |
| `name` / `icon` | string | entity | Row identity |
| `secondary` | string | localized state | Secondary line. *Templatable* |
| `color` / `color_on` | string | | Row colors (state escalation). *Templatable* |
| `switch_color` / `switch_color_on` | string | primary pair | The toggle's selected track/thumb. *Templatable* |
| `flat` | boolean | `false` | Drop card chrome for nesting |
| `tap_action` | object | toggle | Row tap |

---

#### `materia-glance-tile`

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/Suskerp/Materia/main/docs/images/card-glance-tile-dark.png">
  <img src="https://raw.githubusercontent.com/Suskerp/Materia/main/docs/images/card-glance-tile-light.png" width="432" alt="materia-glance-tile">
</picture>

View-only sensor tile for **any** entity. `variant` is a required, explicit category (like `materia-weather-metric`'s `metric` field — never inferred): current-value visualizations, calibrated gauges, recorder-backed history, and generic multi-metric summaries.

```yaml
type: custom:materia-glance-tile
entity: sensor.bathroom_humidity
variant: percent
```

```yaml
type: custom:materia-glance-tile
entity: vacuum.roborock_qrevo
variant: vacuum
status_entity: sensor.roborock_qrevo_status
room_entity: sensor.roborock_qrevo_current_room
battery_entity: sensor.roborock_qrevo_battery
```

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `entity` | string | **required** | Any entity |
| `variant` | string | **required** | Current value: `percent`, `battery`, `temperature`, `power`, `energy`, `binary`, `plain`, `vacuum`; gauge: `fill`, `bar`, `ladder`, `ring`, `scale`; history: `spark`, `sparkline`, `weekbars`, `events`; summary: `detail`, `progress_summary` |
| `label` | string (templatable) | | Subtitle — literal text or a Jinja template |
| `show_icon` | boolean | `true` | Show the icon beside the tile heading |
| `min` / `max` | number | per variant | Scale (temperature/power) |
| `critical_dry` / `dry_below` / `soggy_above` | number | 10/20/60 | `percent` + `device_class: moisture` sweet-spot thresholds |
| `battery_entity` | string | | `plain` / `vacuum` — a paired battery sensor, rendered as a vertical bar |
| `status_entity` | string | | `vacuum` only — richer status sensor shown as the centered state (falls back to the entity's own state) |
| `room_entity` | string | | `vacuum` only — current-room sensor, shown at the bottom while cleaning |
| `metrics` | array | | `detail` — up to three `{ entity, label, value, unit, tap_action }` supporting facts; metrics with an entity open that entity's more-info dialog by default |
| `days` / `aggregate` | number / string | 7 / `delta` | `detail` — recorder-backed bars and their daily aggregation |
| `headline` / `caption` / `footer` | string (templatable) | | `progress_summary` authored copy; supports `{value}`, `{min}`, `{max}`, `{unit}`, `{percent}` |
| `footer_icon` | string | `m3of:trending-up` | `progress_summary` footer icon |
| `accent` / `color` / `color_on` | string | | Colors |
| `tap_action` | object | more-info | Tap |

---

#### `materia-list`

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/Suskerp/Materia/main/docs/images/card-list-dark.png">
  <img src="https://raw.githubusercontent.com/Suskerp/Materia/main/docs/images/card-list-light.png" width="432" alt="materia-list">
</picture>

Compact entity list — name left, localized state right.

```yaml
type: custom:materia-list
title: Indoor sensors
icon: m3o:home
entities:
  - entity: sensor.bathroom_humidity
    name: Humidity Bathroom
```

---

#### `materia-weather-hero`

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/Suskerp/Materia/main/docs/images/card-weather-hero-dark.png">
  <img src="https://raw.githubusercontent.com/Suskerp/Materia/main/docs/images/card-weather-hero-light.png" width="432" alt="materia-weather-hero">
</picture>

Pixel-style weather hero: big light temperature, condition glyph + text, feels-like and day range. Add `temperature_entity` for a real outdoor sensor.

#### `materia-forecast-daily` / `materia-forecast-hourly`

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/Suskerp/Materia/main/docs/images/card-forecast-daily-dark.png">
  <img src="https://raw.githubusercontent.com/Suskerp/Materia/main/docs/images/card-forecast-daily-light.png" width="432" alt="materia-forecast-daily">
</picture>

Forecast tiles fed by the weather entity's forecast subscription. Daily supports tap-a-day to expand its hourly detail (`show_hourly`); hourly is drag-scrollable.

#### `materia-weather-metric`

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/Suskerp/Materia/main/docs/images/card-weather-metric-dark.png">
  <img src="https://raw.githubusercontent.com/Suskerp/Materia/main/docs/images/card-weather-metric-light.png" width="228" alt="materia-weather-metric">
</picture>

One metric per tile, Pixel-style: `wind` (direction/strength blob), `uv`, `aqi`, `pollen` (gauges or small list), `precipitation`, `sun`, `visibility`, `humidity` (drifting wave), `pressure`.

```yaml
type: custom:materia-weather-metric
metric: wind
entity: weather.home
```

#### `materia-weather-glance`

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/Suskerp/Materia/main/docs/images/card-weather-glance-dark.png">
  <img src="https://raw.githubusercontent.com/Suskerp/Materia/main/docs/images/card-weather-glance-light.png" width="432" alt="materia-weather-glance">
</picture>

Home-card weather pill: condition + temperature plus the worst metrics first (priority configurable and drag-sortable in the editor), with a chevron when it navigates.

#### `materia-spacer`

Empty space of an exact height. In a sections view's header, `height` is the whole
empty space above the badges (at least about 20 px, which Home Assistant adds itself).

```yaml
type: custom:materia-spacer
height: 24
```

| Option | Type | Default | Description |
|---|---|---|---|
| `height` | number | `24` | Height in pixels |

---

#### `materia-lock`

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/Suskerp/Materia/main/docs/images/card-lock-dark.png">
  <img src="https://raw.githubusercontent.com/Suskerp/Materia/main/docs/images/card-lock-light.png" width="432" alt="materia-lock">
</picture>

A lock shape that morphs square -> circle as it turns 45 degrees, over a **commit gesture** -- drag the handle across, or press and hold. There is deliberately **no tap**: the one thing a lock card must never do is throw a bolt on a mis-tap while you scroll past.

`entity` is **optional**. With no entity the card is self-contained and flips its own state, so you can lay it out and feel the gesture before a lock integration exists.

Unlocked is the **high-emphasis** state (filled surface), locked the quiet one -- the state you need to notice from the doorway is the open one. The two states differ in fill *and* in silhouette, so the card does not lean on hue.

```yaml
# self-contained -- nothing to control, just the interaction
type: custom:materia-lock
gesture: slide
```

Pair it with `materia-hero` for the title block. The hero's default active state for a lock is `locked`, so flip it to `unlocked` and match the colours for the two to read as one object:

```yaml
- type: custom:materia-hero
  entity: lock.front_door
  name: Appartment door
  active_state: unlocked          # hero defaults to `locked` for locks
  title: "{{ 'Locked' if is_state('lock.front_door','locked') else 'Open' }}"
  burst: false
- type: custom:materia-lock
  entity: lock.front_door
  gesture: slide
```

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `entity` | string | | `lock`, `switch` or `input_boolean`. **Optional** -- omit to run self-contained |
| `gesture` | string | `slide` | `slide` (drag the handle across) or `hold` (press and hold) |
| `shape` | boolean | `true` | Show the morphing lock shape |
| `threshold` | number | `0.55` | Fraction of the track a slide must pass to commit |
| `hold_ms` | number | `800` | Hold duration. Keep above 500ms -- the platform long-press timeout -- or a long-press commits by accident |
| `locked_state` | string | `locked` / `off` | Which state counts as locked. Defaults to `off` for a switch: a relay strike is energised to *release* the door |
| `initial_locked` | boolean | `true` | Starting state when self-contained |
| `pending_timeout_ms` | number | `10000` | Give up on the optimistic state if the entity never answers |
| `unlock_hint` / `lock_hint` | string | `Slide to unlock` / `Slide to lock` | Track hint per state |
| `unlock_hold_hint` / `lock_hold_hint` | string | `Hold to unlock` / `Hold to lock` | Track hint in `hold` mode |
| `locking_label` / `unlocking_label` / `jammed_label` | string | `Locking…` / `Unlocking…` / `Jammed — check the door` | In-flight and fault lines |
| `demo_label` | string | `Demo · no entity` | Note shown while self-contained |
| `unlocked_color` / `unlocked_color_on` | string | `device` / `on-device` | Surface pair while unlocked |
| `locked_color` / `locked_color_on` | string | `surface-container-low` / `on-surface` | Surface pair while locked |
| `accent` / `accent_on` | string | `primary` / `on-primary` | Locked glyph and slide handle |
| `locked_icon` / `unlocked_icon` | string | `m3o:lock` / `m3o:lock-open-right` | Icons per state |
| `tap_action` | action | `more-info` | Tapping **the shape only** -- never the gesture track |

The gesture itself is a reusable primitive, `<materia-drag-confirm>`, so a garage door or an alarm can take the same treatment.

---

### Elements

---

#### `materia-badge`

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/Suskerp/Materia/main/docs/images/card-badge-dark.png">
  <img src="https://raw.githubusercontent.com/Suskerp/Materia/main/docs/images/card-badge-light.png" width="148" alt="materia-badge">
</picture>

A compact Material You badge for the view's badge area, with color variants, optional state text, and templated colors. Includes a special `battery` variant.

```yaml
type: custom:materia-badge
entity: lock.front_door
name: Front Door
icon: m3o:lock
variant: primary-container
show_state: true
```

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `name` | string | **required** | Badge label. *Templatable* |
| `icon` | string | **required** | Icon to display. *Templatable* |
| `entity` | string | | Entity ID (enables state / active logic) |
| `variant` | string | `primary` | See variants below |
| `show_state` | boolean | `false` | Show the entity state |
| `active_state` | string | | State considered active |
| `state_display` | string | | Custom state text. *Templatable* |
| `color` | string | | Background override when active. *Templatable* |
| `color_on` | string | | Text/icon override when active. *Templatable* |
| `tap_action` | object | `{ action: "toggle" }` | Tap action |
| `double_tap_action` | object | `{ action: "none" }` | Double-tap action |

**Variants:** `primary`, `secondary`, `tertiary`, `error`, `device`, `primary-container`, `secondary-container`, `error-container`, `device-container`, `primary-state`, `secondary-state`, `tertiary-state`, `error-state`, `device-state`, `battery`.

---

#### `materia-pill`

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/Suskerp/Materia/main/docs/images/card-pill-dark.png">
  <img src="https://raw.githubusercontent.com/Suskerp/Materia/main/docs/images/card-pill-light.png" width="432" alt="materia-pill">
</picture>

A compact info pill showing icon, name, and state, with active-state coloring and optional numeric range-to-label classification (useful for AQI, CO₂, soil moisture, …).

```yaml
type: custom:materia-pill
entity: sensor.air_quality
name: Air Quality
icon: mdi:air-filter
ranges:
  - max: 50
    label: Good
    color: var(--md-sys-cust-color-water-eco)
  - max: 100
    label: Moderate
    color: var(--md-sys-cust-color-warning-container)
  - label: Poor
    color: var(--md-sys-color-error-container)
```

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `entity` | string | **required** | Entity ID |
| `name` | string | friendly name | Display name. *Templatable* |
| `icon` | string | | Icon to show. *Templatable* |
| `state_display` | string | | Custom state text. *Templatable* |
| `color` | string | | Background when active. *Templatable* |
| `color_on` | string | | Text/icon when active. *Templatable* |
| `background` | boolean | `true` | Render the filled pill background |
| `ranges` | array | | `{ max, label, color }` entries; the first whose `max ≥ value` (or with no `max`) wins |
| `tap_action` | object | `{ action: "more-info" }` | Tap action |

---


#### `materia-checkbox`

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/Suskerp/Materia/main/docs/images/card-checkbox-dark.png">
  <img src="https://raw.githubusercontent.com/Suskerp/Materia/main/docs/images/card-checkbox-light.png" width="432" alt="materia-checkbox">
</picture>

A checkbox row with custom checked-state logic and separate actions for the checked and unchecked states.

```yaml
type: custom:materia-checkbox
entity: input_boolean.do_not_disturb
name: Do Not Disturb
```

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `entity` | string | **required** | Entity ID |
| `name` | string | friendly name | Display name. *Templatable* |
| `checked_entity` | string | | Separate entity to evaluate the checked state against |
| `checked_value` | string | | Value that must be present in `checked_entity` state |
| `checked_values` | array | | Values that must ALL be present in `checked_entity` state |
| `tap_action` | object | `{ action: "toggle" }` | Default tap action |
| `tap_action_checked` | object | | Tap action when currently checked |
| `tap_action_unchecked` | object | | Tap action when currently unchecked |

---

#### `materia-button`

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/Suskerp/Materia/main/docs/images/card-button-dark.png">
  <img src="https://raw.githubusercontent.com/Suskerp/Materia/main/docs/images/card-button-light.png" width="432" alt="materia-button">
</picture>

An M3 (expressive) button — icon and/or label, five variants, five sizes (or a custom pixel height), round/square shape, optional full-width, and shape-morphing on state. Supersedes the old `materia-icon-button` (legacy `variant`/`size` names still accepted).

```yaml
type: custom:materia-button
icon: mdi:play
variant: filled
size: m
shape: round
entity: media_player.living_room
# stateful icon — template the icon field:
# icon: "{{ 'mdi:pause' if is_state('media_player.living_room','playing') else 'mdi:play' }}"
tap_action_map:
  playing:
    action: perform-action
    perform_action: media_player.media_pause
    target: { entity_id: media_player.living_room }
  default:
    action: perform-action
    perform_action: media_player.media_play
    target: { entity_id: media_player.living_room }
```

`icon` or `label` (or both) is required.

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `icon` | string | | Icon. *Templatable* (template it for a stateful icon) |
| `label` | string | | Text label, with or instead of an icon. *Templatable* |
| `variant` | string | `filled` | `elevated`, `filled`, `tonal`, `outlined`, `text` (legacy `filled-tonal`→tonal, `standard`→text) |
| `size` | string \| number | `m` | `xs` (32) · `s` (40) · `m` (56) · `l` (96) · `xl` (136), or a custom height in px (e.g. `72`) |
| `shape` | string | `round` | `round` (pill) or `square` (rounded-rect) |
| `wide` | boolean | `false` | Grow to fill the row width |
| `entity` | string | | Entity ID (for state maps, morph, toggle) |
| `active_state` | string \| list | domain default | State(s) considered active |
| `morph_on_active` | boolean | `false` | Swap shape (round↔square) when active |
| `disabled` | string | | Template returning `true`/`false` to disable |
| `tap_action` | object | toggle (if entity) | Default tap action |
| `tap_action_map` | object | | State-to-action mapping, e.g. `{ playing: {…}, default: {…} }` |

---

#### `materia-menu`

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/Suskerp/Materia/main/docs/images/card-menu-dark.png">
  <img src="https://raw.githubusercontent.com/Suskerp/Materia/main/docs/images/card-menu-light.png" width="432" alt="materia-menu">
</picture>

A button that opens a dropdown of options -- useful for `input_select`/`select`/`water_heater` entities or a list of actions. `position: auto` (default) flips up when there's no room below; `menu_variant: expressive` renders the M3-expressive menu (tertiary container tone, 28px corners, trailing icons, content-sized and elevated).

```yaml
type: custom:materia-menu
entity: input_select.scene_mode
name: Scene
icon: mdi:palette
position: below
options:
  - label: Movie
    value: movie
    icon: mdi:movie
  - label: Relax
    value: relax
    icon: mdi:sofa
```

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `entity` | string | | Entity reflected/controlled by the menu |
| `name` | string | | Display name. *Templatable* |
| `icon` | string | | Icon to show. *Templatable* |
| `position` | string | `below` | Menu open direction: `below` or `above` |
| `options` | array | | Option entries `{ label, value, icon, secondary }`. `secondary` is a line below the label. *Templatable* |
| `color` / `color_on` | string | | Trigger background / text. *Templatable* |
| `state_colors` | array | | Per-state colors `{ state, color, color_on }` — the matching state tints the trigger and dropdown (`state` may be a list). Set in the editor's **State colors** manager |

---

#### `materia-split-button`

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/Suskerp/Materia/main/docs/images/card-split-button-dark.png">
  <img src="https://raw.githubusercontent.com/Suskerp/Materia/main/docs/images/card-split-button-light.png" width="432" alt="materia-split-button">
</picture>

An [M3 Expressive split button](https://m3.material.io/components/split-button) — a leading action button plus a trailing menu button that rotates 180° and morphs its inner corner when opened, revealing a menu of related actions. Outer corners are fully rounded, the inner corner is small (the connected look), with the standard five sizes and four color variants.

```yaml
type: custom:materia-split-button
label: Living room
icon: mdi:lightbulb
variant: tonal
size: s
tap_action: { action: toggle }
options:
  - label: 100%
    icon: mdi:brightness-7
    tap_action: { action: perform-action, perform_action: light.turn_on, target: { entity_id: light.living_room }, data: { brightness_pct: 100 } }
  - label: Dim
    icon: mdi:brightness-5
    tap_action: { action: perform-action, perform_action: light.turn_on, target: { entity_id: light.living_room }, data: { brightness_pct: 30 } }
```

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `label` | string | | Leading button label. *Templatable* |
| `icon` | string | | Leading button icon. *Templatable* |
| `tap_action` | object | `{ action: "more-info" }` | Leading button action |
| `options` | array | | Menu items `{ icon, label, tap_action }` |
| `variant` | string | `tonal` | `filled` · `tonal` · `elevated` · `outlined` |
| `size` | string | `s` | `xs` · `s` · `m` · `l` · `xl` |
| `menu_position` | string | `bottom-right` | Menu alignment: `bottom-right` · `bottom-left` · `top-right` · `top-left` |
| `wide` | boolean | `false` | Leading button grows to fill the row (trailing stays fixed) |
| `color` / `color_on` | string | variant colors | Override background / text. *Color picker / templatable* |

---

#### `materia-media`

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/Suskerp/Materia/main/docs/images/card-media-dark.png">
  <img src="https://raw.githubusercontent.com/Suskerp/Materia/main/docs/images/card-media-light.png" width="432" alt="materia-media">
</picture>

A now-playing card — album art, title and subtitle (all templatable).

```yaml
type: custom:materia-media
entity: media_player.living_room
fallback_image: /local/cover.jpg
art_size: 220
```

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `entity` | string | **required** | Media player |
| `name` | string | `media_title` | Title. *Templatable* |
| `subtitle` | string | artist / album | Secondary line. *Templatable* |
| `image` | string | `entity_picture` | Album-art URL. *Templatable* |
| `fallback_image` | string | | Shown when there's no art |
| `show_art` | boolean | `true` | Show the album art |
| `art_size` | number | `240` | Max art size (px) |
| `tap_action` | object | `{ action: "more-info" }` | Tap action |

---

#### `materia-media-progress`

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/Suskerp/Materia/main/docs/images/card-media-progress-dark.png">
  <img src="https://raw.githubusercontent.com/Suskerp/Materia/main/docs/images/card-media-progress-light.png" width="432" alt="materia-media-progress">
</picture>

A wavy (M3 expressive) media seek bar — a flowing squiggle for the played portion, a flat track for the rest, elapsed/duration labels below, and tap-to-seek.

```yaml
type: custom:materia-media-progress
entity: media_player.living_room
```

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `entity` | string | **required** | Media player |
| `show_times` | boolean | `true` | Elapsed / duration labels |
| `seekable` | boolean | `true` | Tap to seek |
| `color` | string | primary | Wave color. *Templatable* |

---

## Features

### Typography

Materia uses Home Assistant's configured font by default, so dashboards remain complete on an isolated LAN and do not make third-party font requests. Figtree, Outfit and Fraunces remain optional visual voices: set `window.MATERIA_LOAD_REMOTE_FONTS = true` before loading the Materia resource to opt in, or provide those families locally through your theme. Swap the display face via `--materia-font-display`.

### Visual editor

Every card has a GUI editor organized into collapsible **Content / Appearance / Actions** sections. Editors use a searchable icon picker, a Material You color picker (theme palette first, with swatches and a custom-color escape hatch), and HA selectors instead of raw text fields. Any templatable field shows a `</>` toggle that switches it between the friendly control and a Jinja template editor; fields that already contain a `{{ … }}` template open in template mode automatically.

### Jinja2 template support

`name`, `subtitle`, `icon`, `color`, and `color_on` (and `state_display` on badges/pills) accept Jinja2 templates, rendered through Home Assistant's WebSocket template subscription.

```yaml
type: custom:materia-card
entity: sensor.cpu_temperature
icon: mdi:thermometer
show_state: true
color: >-
  {% if states('sensor.cpu_temperature') | float > 80 %}
    var(--md-sys-color-error-container)
  {% else %}
    var(--ha-card-background)
  {% endif %}
```

### Domain-aware active states

`materia-card` detects the "active" state and accent colors per domain:

| Domain | Active state | Extras |
|--------|--------------|--------|
| `light` | `on` | brightness slider when dimmable; `light` colors |
| `cover` | `open` | position slider + up/stop/down sub-buttons; `device` colors |
| `switch`, `fan`, `input_boolean` | `on` | `device` colors |
| `lock` | `locked` / `locking` | conditional lock icon; `device` colors |
| `vacuum` | `cleaning` | `device` colors |
| `climate` | `heat` | `climate-heat` colors |
| `media_player` | `playing` | `device` colors |
| `scene` | *(never)* | tonal style |
| `alarm_control_panel` | `armed_away` | `error` colors |
| *anything else* | `on` | `device` colors |

Override with `active_state`, and override colors with `color` / `color_on`.

### Action handler

All interactive cards support these `tap_action` (and `double_tap_action`) types:

- `toggle` -- toggles the entity via `homeassistant.toggle`
- `call-service` / `perform-action` -- calls a service with `service_data`/`data` and optional `target`
- `navigate` -- navigates to a path (adds a chevron to the card)
- `materia-panel` -- opens a panel: the `panel` id of a surrounding `materia-panel-host`, or its own `card` / `cards` in a bottom sheet, with an optional `heading`, head row `actions` and `size: large` for a map or 3D view (adds a chevron to the card)
- `more-info` -- opens the entity more-info dialog
- `fire-dom-event` -- fires a `ll-custom` DOM event with the config (for browser_mod popups, etc.)
- `none` -- no action

## Example Dashboard

[docs/examples/dashboard.yaml](docs/examples/dashboard.yaml) is a complete dashboard
modelled on one in daily use, with generic names. It uses every Materia card and no other
custom cards.

| View | Shows |
|---|---|
| Home | Alerts, badges, favourites, weather, navigation tiles |
| Lighting | Rooms that unfold, scenes, moods |
| Shutters | All at once, or one by one |
| Climate | Thermostat panel, dehumidifier, weekly schedule |
| Music | Player with volume and stations, a second zone |
| Security | Alarm, doorbell, lock, gate |
| Weather | Conditions, warnings, forecasts, metrics |
| Energy and car | Solar and charging, car readings with history |
| Vacuum | Status, controls, modes, rooms, map |
| Automations | Switches with their settings behind a fold |
| Tablet | Three-column overview for a wall tablet |

To try it:

1. Add an empty dashboard with the URL `materia-example`; the navigation paths use it.
2. Paste the file into **Edit > Raw configuration editor**.
3. Replace the entity IDs with your own. Station images go in `config/www/stations/`.

A smaller example to start from:

```yaml
views:
  - title: Home
    type: sections
    badges:
      - type: custom:materia-badge
        entity: lock.front_door
        name: Front Door
        icon: m3o:lock
        variant: primary-container
        show_state: true
    sections:
      - type: grid
        cards:
          - type: custom:materia-weather
            entity: weather.home
            humidity_entity: sensor.outdoor_humidity

          - type: custom:materia-climate
            entity: climate.living_room
            name: Living Room
            humidity_entity: sensor.living_room_humidity
            outdoor_temp_entity: sensor.outdoor_temperature

          - type: custom:materia-room
            entity: light.living_room
            name: Living Room
            icon: mdi:sofa
            columns: 2
            cards:
              - type: custom:materia-card
                entity: light.floor_lamp
                name: Floor Lamp
              - type: custom:materia-card
                entity: switch.tv
                name: TV
                icon: mdi:television

          - type: custom:materia-card
            entity: cover.living_room_blinds
            name: Blinds

          # Entity-less navigation tile
          - type: custom:materia-card
            name: Automations
            icon: m3o:automation
            subtitle: Manage your automations
            tap_action:
              action: navigate
              navigation_path: /lovelace/automations
```
