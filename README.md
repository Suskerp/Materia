# Materia

A collection of Material 3 Expressive cards for Home Assistant dashboards.

## Overview

Materia is a collection of custom cards, built with [Lit](https://lit.dev/) and styled with Material You (M3) design tokens. Each card works on its own. It does not need other custom cards or template cards.

The collection has two parts:

- **Cards** are the content of a dashboard:
  - entities, rooms and layout
  - climate, weather and energy
  - media players, security and vacuums
  - schedules and alerts
- **Elements** are smaller building blocks:
  - buttons, button groups and menus
  - badges, pills and checkboxes
  - media controls

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/Suskerp/Materia/main/docs/images/everyday-dark.png">
  <img src="https://raw.githubusercontent.com/Suskerp/Materia/main/docs/images/everyday-light.png" width="868" alt="Everyday cards: badges, entity tiles, an unfolded room, a switch, a slider row and an attention card">
</picture>

More to see:

- [all cards](#all-cards): the full list
- [gallery](#gallery): pictures
- [example dashboard](docs/examples/dashboard.yaml): all cards in use

Use the [card selection guide](docs/CARD_CATALOG.md) to choose a card. It gives the
recommended card for each job and explains what happens to deprecated cards.

What Materia offers:

- **One card for most entities**: `materia-card` detects the type of entity, for example a light or a cover. It then shows the right controls, colors and active state.
- **Visual editor**: you can set up every card without YAML. The visual editor has an icon picker and a Material You color picker. The `</>` button on a field switches between a simple control and a Jinja template.
- **Jinja templates**: options such as `name`, `subtitle`, `icon`, `color` and `color_on` accept templates. Home Assistant sends each new result over its WebSocket connection, so the card does not poll. See [the options](#jinja2-template-support).
- **Active states per type**: each type of entity has its own "active" state and colors. A vacuum is active when it cleans, and a cover when it is open. See [the full table](#domain-aware-active-states).
- **Sliders where they fit**: dimmable lights and covers get a slider. Other entities that can turn on or off do so with a tap.

## Prerequisites

- Home Assistant 2024.1 or later
- [material-you-utilities-custom-harmonization](https://github.com/Suskerp/material-you-utilities-custom-harmonization): required for the colors. This fork of material-you-utilities provides the color tokens that Materia uses.
- [Material Symbols](https://github.com/beecho01/material-symbols): for the `m3o:` and `m3of:` icons. Several cards use them by default, and so do the examples. `mdi:` icons work without it.
- [Scheduler component](https://github.com/nielsfaber/scheduler-component): only for `materia-schedule`. [`materia-weekly-scheduler`](#materia-weekly-scheduler) uses it when it is installed.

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

An AI agent can build your dashboard with the
[`build-materia-dashboard` skill](skills/build-materia-dashboard/SKILL.md). It explains:

- the purpose of every card, color and option
- how to lay out a page
- why to send a feature request instead of using card-mod

For Claude Code:

```bash
for f in SKILL.md references/cards.md references/roles.md references/options.md; do
  curl -fsSL --create-dirs -o ~/.claude/skills/build-materia-dashboard/$f \
    https://raw.githubusercontent.com/Suskerp/Materia/main/skills/build-materia-dashboard/$f
done
```

Other agents can read the same files as instructions. Always review what the agent changes.

## Custom Colors

Materia needs a set of custom color tokens, which material-you-utilities provides. Each token has a CSS custom property, such as `--md-sys-cust-color-light` or `--md-sys-cust-color-device-container`.

### Default colors included

Materia comes with its own color palette. After a HACS installation, the palette file is at:

```
/local/community/materia/custom_colors.json
```

Set this path in your [material-you-utilities-custom-harmonization](https://github.com/Suskerp/material-you-utilities-custom-harmonization) configuration. You do not need to copy files by hand. The source of the palette is `src/custom_colors.json`, and every build copies it to `dist/custom_colors.json`.

To use your own colors, do one of these:

- Set the path of your own JSON file in the material-you-utilities configuration.
- Edit the installed file, `config/www/community/materia/custom_colors.json`.
- Edit `src/custom_colors.json` and rebuild Materia.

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

The color picker in every visual editor shows these colors with a sample, next to the standard `--md-sys-color-*` roles. The names are:

- `light` and `device`
- `climate-heat`, `climate-cool` and `climate-auto`
- `water-eco` and `water-performance`
- `warning`
- `weather-*`, for the weather icons
- the `on-*` and `*-container` variants of these colors

## Card Reference

### All cards

The [example dashboard](docs/examples/dashboard.yaml) uses every card. The name of a card links to its options below. Each option also has a field in the visual editor.

For the media cards, see also the [card selection guide](docs/CARD_CATALOG.md#expressive-media-family).

| | Card | What it does |
|---|---|---|
| **Everyday** | [`materia-card`](#materia-card) | Universal entity, navigation and action card |
|  | [`materia-room`](#materia-room) | Entity card that opens a grid of cards |
|  | [`materia-expander`](#materia-expander) | Switch row that opens to show its settings. `size: large` makes it as tall as a `materia-card`. `progress` draws a wavy progress ring around the icon |
|  | [`materia-switch`](#materia-switch) | Toggle row with an M3 switch |
|  | [`materia-level`](#materia-level) | Slider row for volumes, dimmers, number helpers |
|  | [`materia-list`](#materia-list) | Entity readings and lines of text |
|  | [`materia-glance-tile`](#materia-glance-tile) | Sensor tile: gauges, history, summaries |
|  | [`materia-bars`](#materia-bars) | Readings as bars on one shared scale |
|  | [`materia-hero`](#materia-hero) | The state of one entity, in large text |
|  | [`materia-heading`](#materia-heading) | Section heading |
| **Choosing and confirming** | [`materia-button-group`](#materia-button-group) | Segmented control or a row of buttons |
|  | [`materia-button`](#materia-button) | M3 button, with optional press and hold to confirm |
|  | [`materia-split-button`](#materia-split-button) | Main action plus a menu of related ones |
|  | [`materia-menu`](#materia-menu) | Pick a value, or a menu of switches |
|  | [`materia-chips`](#materia-chips) | Filter chips, single or multi-select |
|  | [`materia-cards`](#materia-cards--materia-carousel) | Selectable tiles, as a grid or carousel |
|  | [`materia-carousel`](#materia-cards--materia-carousel) | The old name of `materia-cards`, as a carousel |
|  | [`materia-checkbox`](#materia-checkbox) | Checkbox row with custom checked logic |
|  | [`materia-bar-select`](#materia-bar-select) | A select with ordered options, as bars of increasing height |
|  | [`materia-select-hero`](#materia-select-hero) | A select whose current option fills the card |
|  | [`materia-confirm`](#materia-confirm) | Press and hold, or slide, to run an action |
|  | [`materia-time-input`](#materia-time-input) | Time, date or date and time picker |
| **Status** | [`materia-attention`](#materia-attention) | Messages that show only while their rule is true, most urgent first |
|  | [`materia-badge`](#materia-badge) | View badge with state and colors |
|  | [`materia-pill`](#materia-pill) | Compact status pill with ranges |
|  | [`materia-clock`](#materia-clock) | Analog clock |
| **Climate and schedules** | [`materia-climate-panel`](#materia-climate-panel) | Thermostat or humidifier with a slider, its modes and your own rows |
|  | [`materia-climate`](#materia-climate) | Compact thermostat |
|  | [`materia-humidifier`](#materia-humidifier) | Humidifier or dehumidifier control |
|  | [`materia-weekly-scheduler`](#materia-weekly-scheduler) | A week of periods for any group of devices |
|  | [`materia-schedule`](#materia-schedule) | One-time actions, periods and plans, with Scheduler |
| **Weather** | [`materia-weather-glance`](#materia-weather-glance) | Weather pill for the home page |
|  | [`materia-weather-hero`](#materia-weather-hero) | Current conditions, large |
|  | [`materia-forecast-hourly`](#materia-forecast-daily--materia-forecast-hourly) | Hourly forecast strip |
|  | [`materia-forecast-daily`](#materia-forecast-daily--materia-forecast-hourly) | Daily forecast |
|  | [`materia-weather-metric`](#materia-weather-metric) | One metric: wind, UV, pollen, sun and more |
|  | [`materia-weather-tile`](#materia-weather-tile) | Large tilted temperature tile |
|  | [`materia-weather`](#materia-weather) | Compact condition card |
|  | [`materia-alerts`](#materia-alerts) | Weather warnings, hidden when there are none |
| **Media** | [`materia-art-scope`](#materia-art-scope) | Gives the cards inside it the colors of the cover art. For a phone or a wall screen |
|  | [`materia-media`](#materia-media) | Now playing, compact or as a player |
|  | [`materia-media-progress`](#materia-media-progress) | Wavy seek bar |
|  | [`materia-media-header`](#materia-media-header) | Source, power, stations and volume |
|  | [`materia-media-source`](#materia-media-source) | Source button |
|  | [`materia-volume`](#materia-volume) | Volume as a knob, arc or tap-first bar |
|  | [`materia-volume-ring`](#materia-volume-ring) | Round button that opens the volume |
|  | [`materia-tile-grid`](#materia-tile-grid) | Image tiles, such as radio stations |
| **Security** | [`materia-alarm`](#materia-alarm) | Alarm panel: press and hold to arm, zones with bypass |
|  | [`materia-lock`](#materia-lock) | Slide, or press and hold, to lock and unlock |
|  | [`materia-doorbell`](#materia-doorbell) | Ring countdown, buzz and unlock |
| **Vacuum** | [`materia-vacuum-hero`](#materia-vacuum-hero) | Robot status, progress and maintenance warnings |
| **Layout** | [`materia-stack`](#materia-stack) | Cards in a column, a row or a grid |
|  | [`materia-tabs`](#materia-tabs) | Tabs, each with its own cards |
|  | [`materia-switcher`](#materia-switcher) | Segmented bar over one card slot |
|  | [`materia-panel-host`](#materia-panel-host) | Buttons that open named panels, in the card or in a bottom sheet |
|  | [`materia-toggle-chip`](#materia-toggle-chip) | On/off chip or switch with a label, also for panel headers |
|  | [`materia-spacer`](#materia-spacer) | Empty space of an exact height |

### Gallery

These are cards from the example dashboard, with made-up data and the default colors. The pictures follow your light or dark GitHub theme.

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
  <img src="https://raw.githubusercontent.com/Suskerp/Materia/main/docs/images/climate-light.png" width="1288" alt="Thermostat with zones, compact thermostat, dehumidifier, weekly schedule and pool schedules">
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

Materia does not accept alarm codes in dashboard YAML, because everyone with access to the
dashboard can read it. Older dashboards may have a `code:` option on `materia-alarm`.
Materia ignores that option, and removes it at the next change in the visual editor.

Did you share or export a dashboard with a code? Then change the alarm code.

If your alarm panel needs a code to arm, use Home Assistant's own alarm details. There you
enter the code each time.

### Cards

---

#### `materia-card`

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/Suskerp/Materia/main/docs/images/card-card-dark.png">
  <img src="https://raw.githubusercontent.com/Suskerp/Materia/main/docs/images/card-card-light.png" width="228" alt="materia-card">
</picture>

A card for any entity. It detects the type of entity and adapts:

- Dimmable lights and covers get a slider.
- Covers also get buttons for up, stop and down.
- Scenes get the tonal style.
- Sensors show their unit, and numbers are rounded to 2 decimals.
- Each type has its own active state and colors.

`entity` is **optional**. Leave it out for a tile that only opens a page or runs an action.

```yaml
type: custom:materia-card
entity: light.living_room
name: Living Room
icon: mdi:sofa
```

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `entity` | string | | Entity ID. **Optional**: leave it out for a tile that only opens a page or runs an action |
| `name` | string | friendly name | Display name. *Templatable* |
| `subtitle` | string | | Secondary line. *Templatable* |
| `subtitle_inline` | boolean | `true` | Show the subtitle on the state line, as `State · Subtitle`. `false` puts it on its own line |
| `icon` | string | domain / entity default | Icon to show. *Templatable* |
| `icon_color` | string | text color | Color of the icon, in each state. *Color picker / templatable* |
| `color` | string | domain color | Background color when active. *Templatable* |
| `color_on` | string | domain color | Text/icon color when active. *Templatable* |
| `show_state` | boolean | `true` | Show the entity state text |
| `show_last_changed` | boolean | `false` | Add the time since the last change to the state line |
| `show_slider` | boolean | auto | Always show or hide the slider for brightness or position (lights and covers) |
| `slider_turn_off` | boolean | `false` | Allow the light slider to reach 0% and turn the light off |
| `show_sub_buttons` | boolean | auto (cover) | Show the up, stop and down buttons of a cover |
| `show_stop` | boolean | `true` | Include the stop button for a cover |
| `active_state` | string \| list | domain default | The state, or states, that count as active |
| `image` | string | | Address (URL) of a picture, shown in place of the icon. *Templatable* |
| `fallback_image` | string | | Picture to show when `image` does not load |
| `sub_buttons` | array | | Your own buttons, `{ icon, name, label, variant, tap_action }`. They replace the cover buttons. See below for the other types |
| `styles` | string | | Your own CSS for this card. `${ }` can hold JavaScript, with `hass`, `entity`, `state`, `stateObj`, `active` and `card` |
| `rules` | array | | Color, icon and `subtitle` for a state, as in [`materia-expander`](#materia-expander) |
| `tap_action` | object | toggle | Tap action. `navigate` and `materia-panel` add a chevron |

With `rows: 1` in `grid_options`, the card is 56 px high, as the rows of a menu. Otherwise it is 88 px.

See [Domain-aware active states](#domain-aware-active-states) for the active state of each type.

A sub-button can have a `type`:

- `toggle`: filled while its `entity` is on. Without `entity`, it uses the entity of the card.
- `cycle`: each tap shows the next option in `options`, `{ label, icon, value, tap_action }`. `attribute` is the attribute of the entity that holds `value`, and the default is the state. `delay` is the time in ms before the action runs, and the default is `1500`.
- `group`: its `buttons`, `{ icon, label, tap_action }`, joined together.

##### Energy

With `variant: energy`, the card shows what powers your home. The bar starts at zero in the middle. It grows to the left for power from the grid, and to the right for power to the grid.

```yaml
type: custom:materia-card
variant: energy
grid_entity: sensor.grid_power
solar_entity: sensor.solar_power
battery_entity: sensor.battery_power
car_entity: sensor.charger_power
tap_action:
  action: navigate
  navigation_path: /lovelace/energy
```

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `grid_entity` | string | **required** | Grid power. Positive while you take power from the grid |
| `grid_export_entity` | string | | Power to the grid, only if your meter has two sensors |
| `solar_entity` | string | | Solar power |
| `battery_entity` | string | | Battery power. Positive while the battery gives power |
| `car_entity` | string | | Power of the car charger |
| `max` | number | `5000` | Power in W for a full bar, in both directions |

The power sensors can use W, kW or MW. `subtitle` replaces the text that the card makes.

---

#### `materia-room`

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/Suskerp/Materia/main/docs/images/card-room-dark.png">
  <img src="https://raw.githubusercontent.com/Suskerp/Materia/main/docs/images/card-room-light.png" width="432" alt="materia-room">
</picture>

A card for a room, which unfolds to show a grid of other cards. The title row shows and controls the main entity. It accepts the title row options of `materia-card`.

A tap on the title row toggles the entity, or runs `tap_action`. The arrow is a segment of its own, and it opens and closes the grid.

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
| `entity` | string | **required** | Main entity for the title row, usually a light group |
| `columns` | number | `2` | Number of cards beside each other. The visual editor offers 1 and 2 |
| `cards` | array | | The cards in the grid |

---

#### `materia-climate`

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/Suskerp/Materia/main/docs/images/card-climate-dark.png">
  <img src="https://raw.githubusercontent.com/Suskerp/Materia/main/docs/images/card-climate-light.png" width="432" alt="materia-climate">
</picture>

A compact thermostat, with minus and plus buttons for the temperature.

Its color follows the mode:

- heat
- cool
- auto
- off

In the mode "heat/cool" it shows both targets, and the buttons change both. The state line shows these values, also when the thermostat is off:

- the current temperature
- the humidity
- the outdoor temperature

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
| `name` | string | entity friendly name | Display name. *Templatable* |
| `temperature_entity` | string | | Sensor for the current temperature. Default: the climate entity's `current_temperature` |
| `humidity_entity` | string | | Humidity sensor for the state line |
| `outdoor_temp_entity` | string | | Outdoor temperature sensor for the state line |
| `step` | number | `0.5` | Temperature change per tap |
| `tap_action` | object | `{ action: "more-info" }` | Tap action |

---

#### `materia-humidifier`

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/Suskerp/Materia/main/docs/images/card-humidifier-dark.png">
  <img src="https://raw.githubusercontent.com/Suskerp/Materia/main/docs/images/card-humidifier-light.png" width="432" alt="materia-humidifier">
</picture>

A card for a humidifier or dehumidifier. The limits and the step size come from the entity. The card has:

- a power button
- the current humidity
- controls for the target humidity
- the modes of the device, if it has any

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
| `humidity_entity` | string | | Another sensor for the current humidity |
| `step` | number | entity step or `1` | Humidity change per tap |
| `show_modes` | boolean | `true` | Show the modes when the device has more than one |
| `tap_action` | object | `{ action: "more-info" }` | Tap on the card background |

---

#### `materia-weather`

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/Suskerp/Materia/main/docs/images/card-weather-dark.png">
  <img src="https://raw.githubusercontent.com/Suskerp/Materia/main/docs/images/card-weather-light.png" width="432" alt="materia-weather">
</picture>

A compact weather pill. It shows:

- a name
- an icon for the condition
- a state line with temperature, condition and humidity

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
| `icon` | string | condition icon | Another icon. *Templatable* |
| `show_temperature` | boolean | `true` | Show the temperature on the state line |
| `temperature_entity` | string | | Temperature sensor. Without a value from this sensor, the card shows the temperature of the weather entity |
| `humidity_entity` | string | | Humidity sensor. Default: the humidity of the weather entity |
| `tap_action` | object | `{ action: "more-info" }` | Tap action |

---

#### `materia-weather-tile`

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/Suskerp/Materia/main/docs/images/card-weather-tile-dark.png">
  <img src="https://raw.githubusercontent.com/Suskerp/Materia/main/docs/images/card-weather-tile-light.png" width="228" alt="materia-weather-tile">
</picture>

A large, tilted weather tile, in the style of the Google Pixel weather widget. It shows:

- the temperature, in large text
- the minimum and maximum of today, in small text (optional)
- a **colored** icon for the condition

The tile uses the [Material 3 **pill** shape](https://m3.material.io/styles/shape). Its default background color is the same as that of `materia-clock`, so the two match. The icons use the `--md-sys-cust-color-weather-*` colors (see [Custom Colors](#custom-colors)). You can change the size and the tilt. The rest of the layout is fixed.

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
| `show_minmax` | boolean | `false` | Show the minimum and maximum of today. They come from `high_entity` and `low_entity`, or from the daily forecast of the weather entity |
| `high_entity` | string | | Your own sensor for the maximum |
| `low_entity` | string | | Your own sensor for the minimum |
| `size` | number | `10` | Largest width, from `1` to `10`. `10` fills the column |
| `tilt` | number | `-45` | Angle of the pill in degrees, from `-45` to `45` |
| `mirror` | boolean | `false` | Tilt the pill the other way |
| `icon` | string | colored icon | A Home Assistant icon in one color, instead of the colored icon. *Templatable* |
| `moon_entity` | string | `sensor.moon_phase` or `sensor.moon` | Sensor with the phase of the moon, for the colored icon of a clear night |
| `color` | string | `surface-container-high` | Tile background. *Color picker / templatable* |
| `color_on` | string | `primary` | Temperature / text color. *Color picker / templatable* |
| `minmax_color` | string | text color | Color of the minimum and maximum. *Color picker / templatable* |
| `tap_action` | object | `{ action: "more-info" }` | Tap action |

---

#### `materia-clock`

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/Suskerp/Materia/main/docs/images/card-clock-dark.png">
  <img src="https://raw.githubusercontent.com/Suskerp/Materia/main/docs/images/card-clock-light.png" width="228" alt="materia-clock">
</picture>

An analog clock in Material You style. It can show:

- a round face or a **12-sided cookie** face ([Material 3 shape](https://m3.material.io/styles/shape))
- the hours as numbers or dots
- the digital time, large and faint, behind the hands
- the date, along the edge, in the largest space between the hands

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
| `second_dot` | boolean | `false` | Show the seconds as a dot on the edge instead of a hand |
| `smooth` | boolean | `false` | The second hand moves smoothly, not in steps |
| `digital` | boolean | `false` | Digital time, large and faint, behind the hands |
| `date` | boolean | `false` | Date in the largest space between the hands |
| `hand_width` | number | `5` | Hand thickness (1-12) |
| `size` | number | `10` | Size 1-10 (10 = fill the card) |
| `face_color` / `number_color` / `hand_color` / `second_color` | string | theme | Your own colors. *Color picker / templatable* |

---

#### `materia-button-group`

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/Suskerp/Materia/main/docs/images/card-button-group-dark.png">
  <img src="https://raw.githubusercontent.com/Suskerp/Materia/main/docs/images/card-button-group-light.png" width="432" alt="materia-button-group">
</picture>

The M3 **button group**. Material 3 describes one component with two configurations. This card has both, and `group` selects one:

- **`connected`** (default): a row of joined buttons, with one selected. The selection follows the state or an attribute of an entity. Set the buttons with `options`.

  Options that do not fit are in a menu behind the last button. The selected option is always in the row. In a very narrow card, two options stay in the row, and their text ends in an ellipsis. With `equal_width` or `multi_select`, all options stay visible.
- **`standard`**: separate buttons in a row, each with its own action and variant. Set them with `buttons`. A button with `type: split` or with `options` is a `materia-split-button`.

`size` applies to the **whole group**, as in Material 3. The card ignores a `size` on a single button. `variant` sets only the color style, filled or tonal.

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
| `group` | `connected` \| `standard` | `connected` | Joined buttons, or separate buttons |
| `size` | `xs`…`xl` | `m` | Sizes the whole group (`standard` uses `materia-button`'s scale, `connected` its own) |
| `variant` | `filled` \| `tonal` | `tonal` | Surface style |
| `options` | array | | **connected**: `{label, value, icon, entity, active, tap_action, aria_label, disabled}`. `aria_label` is the text for screen readers. `disabled: true` turns the button off. Without a `tap_action`, a tap selects the `value` of a `select`, `input_select` or `water_heater` entity |
| `buttons` | array | | **standard**: the options of `materia-button` per button. With `type: split` or `options`, those of `materia-split-button` |
| `gap` / `padding` | number | 8 / 4 | **standard**: space between the buttons, and above and below them, in px |
| `align` | `start` \| `center` | `center` | **standard**, **toolbar**: the place of the buttons in the row |
| `bar` | boolean | `false` | **standard**: put the buttons on a bar with its own background, as wide as the buttons, or as the card with a `wide` button. The default `gap` is then 4 |
| `entity` / `attribute` | string | | **connected**: what the selection follows |
| `preset` | string | `secondary` | **connected**: color preset, or `custom` |
| `multi_select` / `columns` | boolean / number | | **connected**: allow more than one selection, or show the buttons in a grid |
| `equal_width` | boolean | `false` | **connected**: give all buttons the same width |
| `active_shape` | `round` \| `square` | `round` | **connected**: shape of the selected button |
| `color_active` / `color_on_active` | string | | **connected**: background and text color of the selected button. Set both. They have priority over `preset`. *Templatable* |
| `aria_label` / `name` | string | `Options` | **connected**: name of the group for screen readers. `aria_label` has priority |

> `custom:materia-icon-row` is **deprecated**. It works as `group: standard`, so existing dashboards keep working. Use `materia-button-group` for new cards.

#### `materia-climate-panel`

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/Suskerp/Materia/main/docs/images/card-climate-panel-dark.png">
  <img src="https://raw.githubusercontent.com/Suskerp/Materia/main/docs/images/card-climate-panel-light.png" width="432" alt="materia-climate-panel">
</picture>

The full climate card, for `climate` and `humidifier` entities. From top to bottom it has:

- the device on one surface, with:
  - its name, and below it what the device does and the current value
  - the target, as a large number
  - a slider between a minus and a plus button
  - its modes, as buttons or in a menu
- a row for the water tank of a humidifier, with `tank_entity` or `tank_full_entity`
- rows that you set up yourself, with `sections`

The line below the name starts with a word such as "Heating" or "Idle", when the device reports
what it does (`hvac_action`, or `action` of a humidifier). Otherwise it starts with the mode.
While the device is idle, the slider is paler.

To change the target, drag the handle of the slider or use the buttons. A tap beside the handle
does nothing, so a stray touch cannot change the target.

A thermostat with a lowest and a highest temperature (`target_temp_low` and `target_temp_high`)
has a slider with two handles. Tap one of the two numbers to change it with the buttons.

All cards look the same by default. When two of them are easy to confuse, give one of them an
`icon`, or something in its `slider`:

```yaml
type: custom:materia-climate-panel
entity: humidifier.bedroom
slider: icon
```

A row is one of three kinds. `style` sets the kind:

- `section`: **cards for settings**. The row can show live `info`, which accepts templates, and buttons for actions.
- `menu`: a compact row that opens a **menu**.
- `buttons`: the same options as a menu, as **buttons** in the row.

`section_mode` sets how all rows with settings open. With `fold` they unfold in the card, and exactly one is open. With `link` each row opens a pop-up.

For a humidifier or dehumidifier, the card shows `%` and uses the `humidifier` actions of Home Assistant. The range and the step come from the device.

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

With pop-ups, a row can show the current state of a schedule and open its settings:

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
| `name` | string | name of the entity | Name of the device. *Templatable* |
| `icon` | string | | Icon before the name |
| `slider` | `plain` \| `dots` \| `icon` | `plain` | What is in the slider. `dots`: a dot for each step, or for each degree when the steps are smaller. `icon`: an icon, in a thicker slider. A slider with two handles has no icon |
| `slider_icon` | string | thermometer or water drop | The icon for `slider: icon` |
| `section_mode` | `fold` \| `link` | `fold` | Sections unfold in the card, or each open a pop-up |
| `sections` | list | `[]` | The rows below the modes, see below |
| `reserve_height` | boolean | `false` | Always keep the height of the tallest section |
| `show_modes` | boolean | `true` | Show the mode buttons of a thermostat. A humidifier always shows them |
| `hvac_modes` | list | all | The modes of a thermostat that get a button: `off`, `heat`, `cool`, `heat_cool`, `auto`, `dry`, `fan_only` |
| `modes` | list | all | The modes of a humidifier that get a button, such as `auto` or `night`. The button to switch it off is always there. While the humidifier is unavailable, the card can show only these modes |
| `mode_size` | `xs` \| `s` \| `m` \| `l` | `s` | Size of the mode buttons |
| `mode_layout` | `auto` \| `buttons` \| `menu` | `auto` | `buttons`: a button for each mode. Modes that do not fit are in a menu that the last button opens. `menu`: a button for the power, and a button that opens a menu with the modes. `auto`: a menu with more than four modes, Off included |
| `temperature_entity` | string \| list | entity | Sensor for the current temperature. With more sensors, the card uses the average |
| `humidity_entity` | string \| list | entity | Sensor for the current humidity. With more sensors, the card uses the average |
| `window_entity` | string \| list | | Window or door sensor. While one of them is open, the card shows a window icon beside the target. Default: the `window_open` attribute of a thermostat that has it |
| `show_current` | boolean | `true` | Show the current temperature or humidity below the name |
| `step` | number | entity | Change of the target per tap |
| `min_temp` / `max_temp` | number | entity | Ends of the slider for a temperature |
| `min_humidity` / `max_humidity` | number | entity | Ends of the slider for a humidity |
| `tank_entity` | string | | Humidifier: sensor for the water level in the tank, from 0 to 100 %. The card shows it in a row below the modes |
| `tank_full_entity` | string | | Humidifier: entity that is on when the tank is full. Without it, the tank is full at 100 %. When the tank is full, the row is red. It says that the device has stopped, if the device reports that |
| `tank_emptied_action` | action | see description | Humidifier: action of the button "Emptied" in the row of the tank. With this option, the button also shows before the tank is full, and then asks first. By default, it turns off an `input_boolean` in `tank_full_entity`, or presses a button entity. `none` removes the button |
| `hold_default` | `next` \| `1` \| `2` \| `4` | `next` | RoomMind room: how long a change on this card stays. `next` is until the schedule changes, a number is in hours |
| `hold_choices` | boolean | `true` | RoomMind room: show buttons to keep a change for another time |

**Row**

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `style` | `section` \| `menu` \| `buttons` | `section` | Kind of row |
| `title` / `icon` | string | `Section 1`, and so on | Title and icon of the row. *Templatable* |
| `info` | string | see description | `section`: text when closed, or below the title with `section_mode: link`. A row with only `materia-switch` cards shows by default which switches are on. `buttons`: second line, by default the chosen option. *Templatable* |
| `info_entity` | string | | The state of this entity, in place of `info` |
| `cards` | list | | `section`: the cards for settings |
| `actions` | list | | `section`: buttons in the open row or at the top of the pop-up, `{label, icon, tap_action}` |
| `heading` | string | `title` | `section` with `section_mode: link`: title of the pop-up |
| `entity` | string | | `menu` / `buttons`: a select entity or a water heater |
| `options` | list | from the entity | `menu` / `buttons`: your own options, `{label, value, icon, secondary}` |
| `substate` | string | | `menu`: second line. *Templatable* |
| `state_colors` | list | | `menu`: colors per state, `{state, color, color_on}` |
| `compact` | boolean | `false` | `buttons`: icons beside the text |

A row with `style: section` accepts only cards for settings:

- on or off: `materia-switch`, `materia-checkbox`, `materia-toggle-chip`
- a value: `materia-level`, `materia-time-input`
- a choice: `materia-button-group`, `materia-bar-select`, `materia-chips`, `materia-menu`
- an action: `materia-button`, `materia-split-button`
- a schedule: `materia-schedule`, `materia-weekly-scheduler`
- layout: `materia-heading`, `materia-spacer`, `materia-stack`, and Home Assistant's `heading` and `conditional`

Any other card, such as `materia-card`, shows an error.

`style: buttons` shows the options of a select or water heater as buttons in the row. With `compact: true` they are icons beside the text. Otherwise they are words below the text, each with its `secondary`. The row shows at most three buttons. With more options it becomes a menu:

```yaml
  - title: Water heater
    style: buttons
    compact: true
    icon: mdi:water-boiler
    entity: water_heater.home
```

Switches inside the panel automatically use the color of the current mode.

---

#### `materia-schedule`

Sets a moment, or a period of the day, for something that must happen later. Install the [Scheduler component](https://github.com/nielsfaber/scheduler-component) first. Only `presentation: datetime` works without it. For a week of periods per room, use [`materia-weekly-scheduler`](#materia-weekly-scheduler).

`presentation` sets the purpose of the card:

| `presentation` | Purpose | Stored in |
|--------|-------------|---------|
| `moment` | One date and time that runs a list of `steps`, each some time before or after it | One Scheduler entry per step |
| `datetime` | One date and time for your own automations to trigger on | An `input_datetime` helper |
| `manager` | List, add, edit, pause and delete the schedules of chosen devices | Scheduler entries |
| `inline` (default) / `sheet` | A picker that gives the chosen moment to `confirm_action`. `sheet` is always open, for use in a pop-up | Whatever the action does |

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
| `name` | string | `Schedule`; `datetime`: the name of the helper; `moment`: none | Name of the card |
| `icon` | string | `mdi:calendar-clock` | `moment` / `datetime`: icon of the card |
| `steps` | list | | `moment`: `{offset_minutes, action, name}`. A negative number is before the moment |
| `datetime_entity` | string | | `datetime`: the `input_datetime` helper to set |
| `targets` | list | | `manager`: `{entity, name, icon, actions}`. Some devices cannot simply turn on and off, open and close, or lock and unlock. Only they need `actions`: `{service, label, icon, service_data}` |
| `schedule_types` | list | `[window]` | `manager`: `window` (weekly start and stop), `once` and `plan` |
| `plans` | list | | `manager`: `{key, name, icon, phases}`, needed for the type `plan` |
| `editor_presentation` | `inline` \| `popup` | `inline` | `manager`: where a schedule is edited |
| `manager_tag` | string | from `name` for `moment` | Scheduler tag for the entries of this card. Give every card its own tag |
| `presets` | list | built in for the picker | Quick picks, not for `manager`: `{label, offset: 90m}` (`m`, `h`, `d`) or `{label, at: "18:00"}` with optional `days` (days from now) or `weekday` (1 is Monday). For `inline` / `sheet`, a quick pick can have its own `tap_action` |
| `confirm_action` | action | | `inline` / `sheet`: runs on confirm. Its data can use `$datetime`, `$date`, `$time`, `$duration`, `$weekdays`, `$repeat`, `$trigger` and `$label`. With `schedule_entity` or `show_stop`, it can use `$start`, `$stop`, `$weekdays` and `$actions` |
| `schedule_entity` | string | | `inline` / `sheet`: an existing `switch.schedule_*` entry to edit |
| `schedule_entities` | list | | `manager`: more `switch.schedule_*` entries to show in the list |
| `show_stop` | boolean | `false` | `inline` / `sheet`: also ask for an end time and the weekdays |
| `actions` | list | | With `schedule_entity` or `show_stop`: the actions at the start time |
| `end_actions` | list | opposite of `actions` | With `schedule_entity` or `show_stop`: the actions at the end time |
| `show_time` / `show_triggers` | boolean | `true` | `inline` / `sheet`: show the tab with the time, and the tab with the triggers |
| `default_mode` | `clock` \| `event` | `clock` | `inline` / `sheet`: the first tab, when both show |
| `triggers` | list | four examples for the picker | `moment` / `inline` / `sheet`: triggers to choose in place of a time: `{label, secondary, icon, tap_action}` |
| `trigger_action` | action | `confirm_action` | `inline` / `sheet`: runs on confirm of a trigger without its own `tap_action` |
| `pending` | string | | `inline` / `sheet`: text of what is scheduled now. Empty when nothing is scheduled. *Templatable* |
| `clear_action` | action | | `inline` / `sheet`: runs when you clear what `pending` shows |
| `close_action` | action | closes a Browser Mod pop-up | `sheet`: how the card closes its pop-up |
| `empty_label` | string | `Not scheduled`, or `Not set` for `datetime` | `moment` / `datetime` / `inline`: title when nothing is set |
| `empty_sub` | string | `Pick a moment`, or `Tap to pick a time or a trigger` for `inline` | Text below that title. For `moment` and `datetime`, the name of the card takes its place |

**How it works.** Scheduler runs the actions, not the card. So they also run when no dashboard is open. The entries appear as `switch.schedule_*`. Scheduler deletes a one-time entry after it runs, and the card is then empty again. Read more about [plans and one-time moments](docs/SCHEDULER_PLANS.md).

---

#### `materia-weekly-scheduler`

A week of periods for any group of devices. The card stores each group in one of Home Assistant's own [schedule helpers](https://www.home-assistant.io/integrations/schedule/). The [Scheduler component](https://github.com/nielsfaber/scheduler-component) carries it out when you have it.

On the card you can:

- tap empty time to add a period
- tap a period to edit it
- press and hold a period to drag it
- copy a day to other days
- apply a preset to a day or to the whole week
- set the whole home at once with a plan

##### Who carries it out

The card only sets the schedule. Something else carries it out. Set it per group with `run_by`:

| `run_by` | Who carries out the schedule |
|--------|-------------|
| `scheduler` | The Scheduler component. The card makes its entries and keeps them up to date |
| `other` | Anything that reads the schedule helper, such as [RoomMind](https://github.com/snazzybean/roommind) or [your own automation](#carrying-out-the-periods) |

You rarely need to set it. The default is `scheduler` when that component is installed, and `other` when it is not or when the group is a RoomMind thermostat.

##### Setup

1. **Create a schedule helper per group**: Settings > Devices & services > Helpers > Create helper > Schedule. Leave the week empty. Do not change the entity ID afterwards, because the card finds the helper by its original ID.
2. **Add the card.** In its visual editor, add a group. Pick its **entities** (everything you want to switch together) and its helper. Set a name, icon or default temperature per entity under **Settings per entity**.
3. **Choose who carries out the periods:**
   - The Scheduler component: there is nothing to do.
   - RoomMind: pick the helper as the room's schedule there.
   - Something else: add the [automation](#carrying-out-the-periods) below.
4. Optional: add **presets** to a group and draw their day in the visual editor. Then combine presets into **plans**. The card stores them, so a group needs only one helper.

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
| `title` | string | `Schedules` | Title of the overview, shown with two or more groups |
| `show_title` | boolean | `true` | Show the title of the overview. Set it to `false` in a pop-up that has its own title |
| `plans` | list | | `{name, groups: [{schedule, preset}]}`: per group, the name of the preset to copy. For a preset in a helper: `{schedule, source, source_day}` with `source` its helper |

**Group**

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `schedule` | string | **required** | The schedule helper that stores this group. Must be made in the UI, not in YAML |
| `members` | list | | The devices, see below. An entity can appear once per group |
| `name` / `icon` | string | first device's icon | Name and icon of the group |
| `presets` | list | | Patterns to copy from, see below. Give each its own name within the group |
| `run_by` | `scheduler` \| `other` | detected | Who carries out the schedule, see above |
| `mode` | `heat` \| `cool` \| `auto` \| `light` \| `neutral` | from the first device | Color of the group |
| `eco_temperature` | number | from RoomMind | RoomMind thermostat: the temperature to show outside the periods, when RoomMind does not give one |

**Member**

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `entity` | string | **required** | `climate`, `humidifier`, `light`, `switch`, `input_boolean`, `fan`, `number`, `input_number`, `select`, `input_select`, `button`, `input_button`, `scene` or `script` |
| `name` / `icon` | string | entity | Device identity |
| `defaults` | object | from the entity | What a new period starts with. Give a thermostat its mode as well: `{ hvac_mode: heat, temperature: 19 }`. RoomMind needs only `temperature` |
| `quick` | list | `[16, 18, 20, 22]`, or `[61, 64, 68, 72]` in °F | Thermostat: the temperatures to choose with one tap |

**Preset**

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `name` | string | **required** | Shown in the preset list, and used by plans |
| `periods` | list | | Stored in the card: `{from, to, temperature}` for a single thermostat, else `{from, to, actions: [{entity, start, end}]}`. The same every day. `24:00` is midnight |
| `schedule` | string | | Instead of `periods`: a schedule helper to copy from. Use it for a preset that differs per day |
| `source_day` | `monday` to `sunday` | first day with periods | With `schedule`: the day that is copied to a single day. The whole week copies the whole week |

In the visual editor a preset has the same day bar as the card, and it works the same way.

**Stored in** switches between the card and a helper. If you choose **This card** for a preset that is in a helper, the card copies the periods of one day. Plans keep working. You can then delete that helper if nothing else uses it.

##### Example: a light schedule

This is one group with one light. In the morning the light is bright and cool, in the evening dimmed and warm. It turns off at the end of each period. With the Scheduler component this is all you need.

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

The presets are only patterns. Open the group on the card. Then choose a preset and apply it to a day or to the whole week, or draw the periods on the day bar yourself. Leave out `color_temp_kelvin` for a light without color temperature. Use `end: {}` to leave the light as it is.

##### How it works

A schedule helper is `on` during a period and `off` outside it. Every period can hold extra data. Home Assistant shows that data as attributes of the helper while the period runs. The card uses it to store what each device does at the start and at the end:

```yaml
# schedule.hallway_lights while a period runs
state: "on"
attributes:
  materia_actions: '[{"entity":"light.hallway","start":{"state":"on","brightness_pct":30},"end":{"state":"off"}}]'
```

- **With Scheduler.** Each time you save, the card also writes the week to Scheduler, with one entry for all days that do the same. The helper stays the original, and the entries have the tag `materia_week_<helper>`. Edit the week on the card, not in Scheduler. A change to the running period applies at once. Scenes, scripts and buttons only run at the start.
- **With something else.** The helper turns on and off, and whatever reads it acts on that state. A period with one thermostat also gets a plain `temperature` attribute, for thermostats that take their target from the helper.
- **With RoomMind.** A group whose only device is `climate.roommind_<area>` is recognized automatically. Its periods hold only a temperature. Outside them, the card shows RoomMind's eco temperature. Pick the helper as the room's schedule in RoomMind.
- **Presets and plans are copies.** When you apply one, the card writes its periods into the group's helper. If you change the preset later, nothing changes in the group. Nothing carries out a preset or plan itself.
- **Saving writes the whole week** to the helper at once. The card offers Undo for a few seconds. If a plan fails halfway, the card puts the groups it already changed back.

##### Carrying out the periods

One automation carries out the periods of all groups with `run_by: other`. You need it only when nothing else, such as RoomMind, carries them out. Create an automation, choose **Edit in YAML** and paste this. Then list your groups' helpers under `entity_id` (not the presets).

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

What the automation does:

- When a period starts, every device gets its start settings.
- When a period ends, the devices with end settings get those. "Leave as is" changes nothing.
- When the next period follows directly, a device that is in both goes directly to its new settings, without its end settings.
- When you change the running period, the change applies at once.

##### Good to know

- **Only administrators can save.** Home Assistant does not let other users change helpers. They can look at the schedule.
- **"Schedule unavailable"** means that the helper does not exist, is written in YAML, or that its entity ID was changed.
- **A period made in Home Assistant's own helper editor** has no actions yet. Open it in the card and save it once.
- **Periods stay within a day** and cannot overlap. For a night, end one at 24:00 and start the next at 00:00.
- **The card writes an existing week to Scheduler at your next save**, not before. The same applies to a changed `run_by` or device list. Before you remove a group from the card, delete its entries in Scheduler.
- **After a restart** the automation sends nothing until the next start or end.
- **A change by hand** stays until the next start or end.

---

#### `materia-switch`

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/Suskerp/Materia/main/docs/images/card-switch-dark.png">
  <img src="https://raw.githubusercontent.com/Suskerp/Materia/main/docs/images/card-switch-light.png" width="432" alt="materia-switch">
</picture>

A row to turn something on or off. It shows:

- an icon
- a name
- a secondary line
- a Material 3 switch

Only the switch turns the entity on or off. A tap beside it does nothing, unless the row has a `tap_action`. So a tap during a scroll changes nothing.

Use several of these to build a list, for example of heating zones or plugs.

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
| `color` / `color_on` | string | | Row colors, for example to make a state stand out. *Templatable* |
| `switch_color` / `switch_color_on` | string | primary pair | The toggle's selected track/thumb. *Templatable* |
| `flat` | boolean | `false` | No card background, for use inside another card |
| `tap_action` | object | none | Tap on the row beside the switch |

---

#### `materia-glance-tile`

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/Suskerp/Materia/main/docs/images/card-glance-tile-dark.png">
  <img src="https://raw.githubusercontent.com/Suskerp/Materia/main/docs/images/card-glance-tile-light.png" width="432" alt="materia-glance-tile">
</picture>

A tile that shows **any** entity. It does not control the entity. `variant` is required, because the card never guesses it. The looks show:

- the current value
- the value on a gauge
- the recorded history of one or more entities
- the parts of a whole
- a summary of several values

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

By default, most tiles are square. With a number of `rows` in `grid_options`, a tile fills that height.

A status, such as a pump that runs, has two forms:

- two rows high: `variant: binary`
- one row high: a [`materia-card`](#materia-card)

To show a few of them as one group, put them in a [`materia-stack`](#materia-stack) with `joined: true`:

```yaml
type: custom:materia-stack
joined: true
columns: 2
cards:
  - type: custom:materia-glance-tile
    entity: binary_sensor.circuit_pump
    variant: binary
    neutral: true
  - type: custom:materia-glance-tile
    entity: binary_sensor.compressor
    variant: binary
    neutral: true
```

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `entity` | string | **required** | Any entity. A look with a list can use `entities` instead |
| `variant` | string | **required** | The look of the tile:<br>value or state: `plain`, `binary`, `vacuum`<br>on a scale: `upright`, `ladder`, `bar`, `ring`, `percent`, `fill`, `scale`, `zones`<br>over time: `spark`, `weekbars`, `lines`, `columns`, `timeline`, `forecast`<br>summary: `detail`, `progress_summary`<br>See [older names](#older-names-of-a-look) |
| `entities` | array | | The list of `lines`, `columns`, `timeline`, `spark`, `weekbars`, `ring` and `bar`. An item is an entity ID or `{ entity, name, color }`. `timeline` also has `attribute` and `states`, and the parts of `ring` and `bar` have `minus`. The first entity is the entity of the tile, for example for a tap |
| `name` | string | friendly name | Name of the tile. A list without a `name` shows the names of its entities |
| `label` | string (templatable) | | Subtitle: text or a Jinja template. For a `scale` with a `label` in `ramp`, it is the name of the value, above the number. Not for `vacuum`, `zones`, `forecast`, `lines`, `columns`, `timeline`, `detail`, `progress_summary` and a list of parts |
| `show_icon` | boolean | `true` | Show the icon beside the name |
| `size` | number | 200 px | Largest width, from `1` to `10`. `10` fills the column |
| `active_state` / `active_states` | string / list | usual active states | `binary`: the state, or states, that count as active. `active_state` is *templatable* |
| `neutral` | boolean | `false` | `binary`: keep the color of the tile while the entity is active. The word and the star show the state |
| `surface` | `wave` \| `still` | by device class | `percent`: show the top of the fill as moving water, or still. By default, humidity and moisture move |
| `icon` | string | per look | Another icon |
| `corner_icon` | string | | `plain`: an icon in the corner that says what the number is about |
| `precision` | number | at most 1 | Number of decimals. `progress_summary`, and `weekbars` without a value, use it only in your own texts, for example in `{value}`. Not for `percent`, `binary`, `vacuum` and `timeline` |
| `unit` | string | from the entity | Another text for the unit. It does not change the number. `progress_summary`, and `weekbars` without a value, use it only in your own texts, as `{unit}`. Not for `percent`, `binary`, `vacuum` and `timeline` |
| `auto_unit` | boolean | `false` | `plain`, `detail`, `forecast` and `ladder`: show W or kW, and Wh or kWh, whichever fits the value. A `ladder` does this only for power, and always when it has no `max` |
| `show_value` | boolean | `true` | `zones`, `spark` and `weekbars`: show the value |
| `min` / `max` | number | per look | Ends of the scale. `lines` and `columns` choose them by themselves. `upright` uses 10 and 30 °C for a temperature. `ladder` uses 3000 W for power |
| `critical_dry` / `dry_below` / `soggy_above` | number | 10/20/60 | `percent` + `device_class: moisture` limits of the ideal range. Too dry or too wet has the warning color and an icon |
| `dry_label` / `soon_label` / `optimal_label` / `wet_label` | string | translated | `percent` + `device_class: moisture`: the text for each level |
| `colors` | string | automatic | The colors of the value: `one` (the color `accent`), `battery`, `temperature` or `own` (the steps of `ramp`). See [Colors by value](#colors-by-value). For `upright`, `ladder`, `bar`, `ring`, `percent`, `fill`, `spark`, `weekbars` and `progress_summary` |
| `ramp` | array | | Your own colors, `{ below, color }`, with `below` in percent of the scale. `scale` also takes a `label` for each step: what the value means, in a few words. The tile then shows that text first, and the value beside it. `label` is *templatable* |
| `active_band` | boolean | `false` | `scale` with `ramp`: color only the step that holds the value |
| `good` | `low` \| `high` | | `scale`: which end is green. Without `good` and `ramp`, the scale has one color |
| `markers` | array | | `scale`: marks on the scale, `{ value, label, color }`. `value` is a number or an entity. `label` is *templatable* and has its own line above the scale |
| `min_label` / `max_label` | string | the number | `scale`: your own text at the ends. Supports `{bound}` and `{unit}`. *Templatable* |
| `zones` | array | | `zones`: the parts of the scale, `{ label, to, entity }`. Each part ends at the number `to` or at the value of `entity` |
| `battery_entity` | string | | `plain` / `vacuum`: a battery sensor, shown as a vertical bar |
| `status_entity` | string | | `vacuum` only: a more detailed status sensor for the state in the center. Default: the entity's own state |
| `room_entity` | string | | `vacuum` only: the sensor for the current room, shown at the bottom while cleaning |
| `metrics` | array | | `detail` and `forecast`: up to three extra values, `{ entity, label, value, unit, tap_action }`. `unit` is for `detail`. By default, a tap on a value with an entity opens the more-info dialog of that entity. `tap_action` also acts on that entity |
| `from` / `until` | string | per look | The period: how long ago it starts and ends, such as `36 hours` or `2 days`. Without `until`, it ends now. See [Period](#period) |
| `whole` | boolean | `false` | Complete days, weeks or months. `from: 0 days` is then today |
| `bar` | string | automatic | The time of one bar or one point, such as `30 minutes`. For `columns`, `weekbars` and `lines` |
| `stacked` | boolean | `false` | `columns`: stack the bars, and show the total at the top right |
| `fill` | boolean | `true` | `spark`: fill the area below the line. The chart then goes to the edges of the tile |
| `color_today_only` | boolean | `true` | `weekbars`: only the last bar has the full color. With `false`, each bar with a value has it |
| `labels` | `above` \| `beside` | `above` | `timeline`: the place of the names |
| `show_time` | boolean | `true` / `false` | `timeline`: show how long the entity was on. `false` by default with `labels: beside` |
| `center` | `share` \| `total` \| `none` | `total` | Parts: what the middle of the ring shows, or the top right of the bar. `share` is the default with `share_of` |
| `share_of` / `center_label` | array / string | | Parts: the entities in the share, and the text with it. `center_label` is *templatable* |
| `show_names` | boolean | `true` | Parts: show the names and the values. Without them, a ring fits half the width |
| `hours` | number | `24` | `spark`: an older way to write the period. `scale`: the hours of the change. `forecast` of a weather entity: hours ahead |
| `points` | number | `48` | `spark`: number of points in the line |
| `history_refresh` | number | `5` | Minutes between two readings of the history |
| `show_delta` | boolean | `true` / `false` | Show the change over the period. `true` by default for `spark`, `false` for `scale` |
| `delta_label` | string | the change | Your own text for the change. Supports `{delta}`, `{delta_pct}`, `{from}`, `{to}`, `{unit}`, `{hours}` and `{days}`. *Templatable* |
| `summary_period` | `current_month` | | `weekbars`: calculate the change of this month. `caption` can show it with `{summary_delta}`, `{summary_delta_signed}` or `{summary_delta_pct}` |
| `forecast_attribute` / `forecast_key` | string | detected | `forecast`: the attribute with the forecast, and the key of its values. For a weather entity, `forecast_key` is a field of the hourly forecast, by default `temperature`. `dew_point` also works when the weather service does not give it |
| `compare_entity` | string | | `forecast` of a weather entity: a sensor. Each bar is the value of this sensor minus the forecast, and not below 0. The tile names the best hour |
| `actual_entity` | string | | `forecast`: the entity that measures the real value. It fills the bars |
| `show_x_axis` / `show_y_axis` | boolean | `true` | `forecast`, `lines` and `columns`: show the time below the bars, and the scale beside them. `timeline` has only `show_x_axis` |
| `days` / `aggregate` | number / string | 7 / `delta` | `detail`: the number of bars. `detail` and `weekbars`: how each bar is calculated: `delta`, `mean`, `min`, `max`, `sum` or `count`. With more than one entity, `weekbars` shows the average of an entity that is not a meter. `days` is an older way to write the period of `weekbars` |
| `headline` / `caption` / `footer` | string (templatable) | | Your own text for `progress_summary`. Supports `{value}`, `{min}`, `{max}`, `{unit}`, `{percent}`. With more than one entity, `{value}` and `{unit}` are those of the first one |
| `footer_icon` | string | `m3of:trending-up` | `progress_summary` footer icon |
| `accent` | string | | Color of the drawing, such as the bars, the ring or the line. Not for `plain`, `scale` and a list with more than one entity. *Color picker / templatable* |
| `color` / `color_on` | string | | Background and text color. *Color picker / templatable* |
| `tap_action` | object | more-info | Tap. Without `tap_action`, a tap on the value of another entity opens that entity |

##### Sensors in one chart

`variant: lines` draws a line for each sensor, and `variant: columns` draws bars beside each other. Both have axes and show the value of each sensor:

```yaml
type: custom:materia-glance-tile
variant: lines
name: Solar panels
entities:
  - entity: sensor.roof_east_power
    name: East
  - entity: sensor.roof_west_power
    name: West
    color: var(--md-sys-color-tertiary)
```

- All sensors share one scale. The values are in the unit of the first sensor, so one chart can have both W and kW. A sensor that measures something else keeps its own unit.
- A chart of today leaves out the empty hours at both ends, such as the night of solar panels. Until the hour of the first value of yesterday, it shows yesterday.
- A sensor that counts, such as an energy meter, shows how much it counted in each bar. A meter with the state class `total` starts again only when its attribute `last_reset` changes. The statistics of Home Assistant do the same.
- A tap on a bar or a line shows the values of that moment. Or hold the graph and slide. With a keyboard, the arrow keys go to the next or the previous moment.
- With `stacked: true`, `columns` stacks the bars and shows the total.

##### Period

`from` and `until` say how long ago the period starts and ends. The units are:

- `minutes`
- `hours`
- `days`
- `weeks`
- `months`

Examples:

| Period | Options |
|--------|---------|
| Today | `from: 0 days`, `whole: true` |
| Yesterday | `from: 1 day`, `until: 1 day`, `whole: true` |
| The past 36 hours | `from: 36 hours` |
| This month and the month before | `from: 1 month`, `whole: true` |

Without `from`, the period is:

- today for `lines`, `columns`, `timeline` and the parts of `ring` and `bar`
- the past 24 hours for `spark`
- the past three days for `weekbars`

A week starts on Monday, as in the statistics of Home Assistant.

The card chooses the time of one bar, unless `bar` sets it. `weekbars` has a bar for each day when the period is a number of whole days. At most 200 bars fit in a tile.

By default, Home Assistant keeps the detailed history for 10 days. For an older period, the card uses the long-term statistics, which have one value per hour. Only sensors with a `state_class` have them.

##### Timeline

`variant: timeline` shows when each entity was on, as a strip. It works for any entity:

```yaml
type: custom:materia-glance-tile
variant: timeline
name: On today
entities:
  - entity: climate.living_room
    name: Heating
    attribute: hvac_action
    states: [heating]
  - entity: sensor.washing_machine
    states:
      - state: washing
      - state: spinning
        color: var(--md-sys-cust-color-weather-sun)
```

Without `states`, the strip shows each state in which something happens. States such as `off`, `idle` and `closed` do not show. When a strip has more than one color, the names of the states are below it.

##### Parts of a whole

`ring` and `bar` with more than one entity show the parts of a whole, for anything that adds up:

```yaml
type: custom:materia-glance-tile
variant: ring
name: Energy today
entities:
  - entity: sensor.solar_energy
    name: Solar
    minus: sensor.energy_to_grid
  - entity: sensor.energy_from_grid
    name: Grid
share_of: [sensor.solar_energy]
center_label: Own energy
```

- A sensor that counts shows what it counted in the period. Another sensor shows its current value, or its average when `from` is set.
- `minus` is an entity to subtract. The result is never below zero.
- The card leaves out an entity that is not available or that measures something else. A sensor that counts keeps what it counted before, such as a solar inverter that is off at night. It is 0 when the sensor was off during the whole period, and had a reading in the two days before it.

##### Colors by value

Without `colors`, the card chooses:

1. one color, when `accent` is set
2. the steps of `ramp`, when it is set. `variant: percent` skips this step
3. the battery colors, for a battery. A battery is a sensor with the type `battery`. It is also a percentage with `battery`, `batterij` or `accu` in its name or entity ID
4. the temperature colors, for a temperature, only with `variant: upright`
5. one color, for all other entities

##### Older names of a look

These names still work, and the tile looks the same. The editor shows the new name:

| Older name | The same as |
|------------|-------------|
| `battery` | `upright` with `colors: battery` |
| `temperature` | `upright` with `colors: temperature` |
| `power` | `ladder` with `auto_unit: true`. `min` and `max` of `power` are in W. Those of `ladder` are in the unit of the entity |
| `energy` | `plain` with a `corner_icon` |
| `sparkline` | `spark` with `fill: false` |
| `events` | `weekbars` with `color_today_only: false`, `show_icon: false` and `show_value: false` |

##### Forecast of a weather entity

With `variant: forecast` and a weather entity, the tile shows a bar for each of the coming hours. With `compare_entity`, it shows when the difference with your own sensor is largest. This example shows how well opening a window dries a room:

```yaml
type: custom:materia-glance-tile
variant: forecast
entity: weather.home
name: Best hour to air
forecast_key: dew_point
compare_entity: sensor.living_room_dew_point
```

The top of the tile shows the best hour and its value. A tap on a bar shows that hour.

---

#### `materia-list`

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/Suskerp/Materia/main/docs/images/card-list-dark.png">
  <img src="https://raw.githubusercontent.com/Suskerp/Materia/main/docs/images/card-list-light.png" width="432" alt="materia-list">
</picture>

A compact list of entities, with the name on the left and the translated state on the right.

```yaml
type: custom:materia-list
title: Indoor sensors
icon: m3o:home
rows:
  - entity: sensor.bathroom_humidity
    name: Humidity Bathroom
  - text: Keep the windows closed.
    icon: mdi:information-outline
```

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `rows` | array | **required** | Entities and lines of text together: `{ entity, name, icon, attribute, unit, tap_action }` or `{ text, icon, entity, tap_action }`. `name`, `icon` and `text` are *templatable* |
| `entities` | array | | Older list with entities only. The card uses it when there are no `rows`. A change in the visual editor replaces it by `rows` |
| `title` / `icon` | string | | Heading of the list. The icon needs a title. *Templatable* |
| `variant` | `surface` \| `tonal` | `surface` | `tonal` gives the card a color |
| `color` / `color_on` | string | `primary-container` / `on-primary-container` | `tonal`: background and text color |

---

#### `materia-weather-hero`

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/Suskerp/Materia/main/docs/images/card-weather-hero-dark.png">
  <img src="https://raw.githubusercontent.com/Suskerp/Materia/main/docs/images/card-weather-hero-light.png" width="432" alt="materia-weather-hero">
</picture>

The current weather in large type, in the style of Google Pixel. It shows:

- the temperature
- the condition, as an icon and text
- the feels-like temperature
- the lowest and highest temperature of the day

Add `temperature_entity` to use your own outdoor sensor.

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `entity` | string | **required** | Weather entity |
| `temperature_entity` | string | | Your own sensor for the temperature |
| `show_condition` / `show_icon` | boolean | `true` | Show the condition, and its icon |
| `show_feels_like` | boolean | `true` | Show the feels-like temperature |
| `feels_like_entity` | string | | Your own sensor for the feels-like temperature |
| `show_minmax` | boolean | `true` | Show the lowest and highest temperature of the day |
| `low_entity` / `high_entity` | string | daily forecast | Your own sensors for the lowest and highest temperature |
| `night_label` / `day_label` | string | `Night` / `Day` | Text before the lowest and highest temperature |
| `separator` | string | `•` | Sign between the two temperatures |
| `moon_entity` | string | `sensor.moon_phase` or `sensor.moon` | Sensor with the phase of the moon, for the icon of a clear night |
| `color_on` | string | | Text color. *Templatable* |
| `tap_action` | object | more-info | Tap |


#### `materia-forecast-daily` / `materia-forecast-hourly`

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/Suskerp/Materia/main/docs/images/card-forecast-daily-dark.png">
  <img src="https://raw.githubusercontent.com/Suskerp/Materia/main/docs/images/card-forecast-daily-light.png" width="432" alt="materia-forecast-daily">
</picture>

Tiles with the forecast of a weather entity, per day or per hour. On the daily card, tap a day to see its hours (`show_hourly`). Drag the hourly card to scroll it.

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `entity` | string | **required** | Weather entity |
| `days` | number | `10` | Daily card: number of days |
| `show_hourly` | boolean | `true` | Daily card: tap a day to see its hours |
| `today_label` | string | `Today` | Daily card: name of the first day |
| `hours` | number | `24` | Hourly card: number of hours |
| `show_header` | boolean | `true` | Hourly card: show the title |
| `name` | string | `Hourly forecast` | Hourly card: the title |
| `show_precipitation` | boolean | `true` | Show the chance of precipitation |
| `min_precipitation` | number | `10` | Lowest chance to show, in percent |
| `moon_entity` | string | `sensor.moon_phase` or `sensor.moon` | Sensor with the phase of the moon, for the icon of a clear night |


#### `materia-weather-metric`

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/Suskerp/Materia/main/docs/images/card-weather-metric-dark.png">
  <img src="https://raw.githubusercontent.com/Suskerp/Materia/main/docs/images/card-weather-metric-light.png" width="228" alt="materia-weather-metric">
</picture>

One weather value per tile, in the style of Google Pixel. `metric` picks the value:

- `wind`: direction and strength, as a shape
- `uv` and `aqi`: a gauge
- `pollen`: gauges or a small list
- `humidity`: a moving wave
- `precipitation`
- `sun`
- `visibility`
- `pressure`

```yaml
type: custom:materia-weather-metric
metric: wind
entity: weather.home
```

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `metric` | string | **required** | The value to show, see above |
| `entity` | string | | Weather entity |
| `sensor` | string | | Your own sensor for the value, in place of the weather entity |
| `name` / `icon` | string | per metric | Title of the tile, and its icon |
| `size` | number | 200 px | Largest width, from `1` to `10`. `10` fills the column |
| `unit` | string | from `sensor`, else from `entity` | `wind`: converts to `km/h`, `m/s`, `mph`, `kn`, `ft/s` or `bft`. `visibility`, `pressure` and `precipitation`: the unit to show, without conversion |
| `min` / `max` | number | 950 / 1050 hPa | `pressure`: the scale, in the unit of the value. The default scale follows that unit. `pollen`: `max` is the highest level of a sensor with numbers, by default 4 |
| `bearing_entity` | string | weather entity | `wind`: your own sensor for the direction, in degrees |
| `from_label` | string | `From` | `wind`: text before the direction |
| `dew_entity` / `dew_label` | string | weather entity / `Dew point` | `humidity`: your own sensor for the dew point, and its text |
| `total_label` / `none_label` | string | `Total rain for the day` / `No precipitation expected` | `precipitation`: text with and without rain |
| `sun_entity` | string | `sun.sun` | `sun`: the entity of the sun |
| `moon_entity` | string | `sensor.moon_phase` or `sensor.moon` | `sun`: sensor with the phase of the moon |
| `entities` | array | | `pollen`: the sensors, as an entity ID or as `{ entity, label, icon }` |
| `variant` | `small` | | `pollen`: a small list in place of gauges |
| `max_shown` | number | `4` | `pollen`: the most kinds of pollen to show, highest first |
| `hide_inactive` | boolean | `false` | `pollen`: hide a kind of pollen without a value |
| `color` / `color_on` | string | | Background and text color. *Templatable* |
| `shape_color` | string | | Color of the shape |
| `tap_action` | object | more-info | Tap. It acts on `sensor`, else on `entity` |


#### `materia-weather-glance`

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/Suskerp/Materia/main/docs/images/card-weather-glance-dark.png">
  <img src="https://raw.githubusercontent.com/Suskerp/Materia/main/docs/images/card-weather-glance-light.png" width="432" alt="materia-weather-glance">
</picture>

The weather in one pill, for a home page. It shows:

- the condition
- the temperature
- the values that need attention most. Drag them in the visual editor to change their priority
- a chevron, when a tap opens another page

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `entity` | string | **required** | Weather entity |
| `temperature_entity` | string | | Your own sensor for the temperature |
| `metrics` | array | `[minmax]` | The values: `minmax`, `precipitation`, `wind`, `uv`, `humidity`, `pressure`, `pollen`, `aqi` and `sensor`. As a name, or as `{ type, entity, label, icon, unit, severity }` |
| `max_metrics` | number | all | The most values to show |
| `hide_quiet` | boolean | `true` | Hide a value when there is nothing to report, such as no rain, no pollen or UV 0 |
| `sort_by_severity` | boolean | `false` | Show the value that needs attention most first |
| `priority` | array | `[precipitation, pollen, aqi]` | With `sort_by_severity`: the order of values with the same level |
| `show_metric_icons` | boolean | `false` | Show an icon before each value |
| `pollen_entities` | array | | The sensors for `pollen` |
| `aqi_entity` | string | | The sensor for `aqi` |
| `alerts_entity` | string | | Entity with weather warnings. The card shows the most serious one that is active or starts within 24 hours |
| `alert` | string | | Your own text in place of the condition, when it is not empty. *Templatable* |
| `show_chevron` | boolean | with `navigate` | Show the chevron |
| `moon_entity` | string | `sensor.moon_phase` or `sensor.moon` | Sensor with the phase of the moon, for the icon of a clear night |
| `color` / `color_on` | string | | Background and text color. *Templatable* |
| `tap_action` | object | more-info | Tap |


#### `materia-spacer`

Empty space of an exact height. In the header of a sections view, `height` is the whole
empty space above the badges. The minimum there is about 20 px, which Home Assistant adds itself.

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

A lock that you operate with a **gesture**: drag the handle across, or press and hold. The lock shape turns 45 degrees and changes from a square to a circle. On purpose, a **tap never operates the lock**. An accidental tap while you scroll must never move a bolt.

`entity` is **optional**. Without an entity the card changes only its own state. So you can place it and try the gesture before you have a lock in Home Assistant.

Unlocked is the **high-emphasis** state, with a filled surface, because an open lock needs attention. Locked has low emphasis. The two states differ in fill *and* in shape, so the card does not depend on color alone.

If the lock does not answer, the card shows "Unavailable" in neutral colors. It then shows no position of the lock, and the gesture is not available.

```yaml
# self-contained -- nothing to control, just the interaction
type: custom:materia-lock
gesture: slide
```

Pair it with `materia-hero` for the title block. The hero's default active state for a lock is `locked`, so change it to `unlocked`. Use the same colors on both, so they look like one card:

```yaml
- type: custom:materia-hero
  entity: lock.front_door
  name: Apartment door
  active_state: unlocked          # hero defaults to `locked` for locks
  title: "{{ 'Locked' if is_state('lock.front_door','locked') else 'Open' }}"
  burst: false
- type: custom:materia-lock
  entity: lock.front_door
  gesture: slide
```

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `entity` | string | | `lock`, `switch` or `input_boolean`. **Optional**: without it, the card changes only its own state |
| `gesture` | string | `slide` | `slide` (drag the handle across) or `hold` (press and hold) |
| `shape` | boolean | `true` | Show the morphing lock shape |
| `shape_style` | `cookie9` \| `squircle` \| `pill` \| `gem` | `cookie9` | Which shape |
| `threshold` | number | `0.55` | How much of the track the handle must pass, from 0 to 1 |
| `hold_ms` | number | `800` | How long to hold, in ms, for the gesture `hold` and for the open button. Keep it above 500, the normal time for press and hold. Otherwise the lock can operate by accident |
| `locked_state` | string | `locked` / `off` | Which state counts as locked. Defaults to `off` for a switch: an electric strike gets power to *release* the door |
| `initial_locked` | boolean | `true` | State at the start, without an entity |
| `pending_timeout_ms` | number | `10000` | How long the card waits for the entity to answer, in ms. Then it shows the real state again |
| `state_remap` | object | | Read one state as another, for example `{ unlatched: unlocked }`. For a lock that reports its own words |
| `unlock_service` | `unlock` \| `open` | `unlock` | What the gesture does to unlock. Use `open` for a lock that must also open the door |
| `open_action` | action | | Adds a separate button below the gesture, for example to open the door. It needs a hold, also while the lock is locked |
| `open_button_label` / `open_button_icon` | string | `Hold to open` / `m3o:door-open` | Text and icon of that button |
| `unlock_hint` / `lock_hint` | string | `Slide to unlock` / `Slide to lock` | Track hint per state |
| `unlock_hold_hint` / `lock_hold_hint` | string | `Hold to unlock` / `Hold to lock` | Track hint in `hold` mode |
| `locking_label` / `unlocking_label` / `jammed_label` | string | `Locking…` / `Unlocking…` / `Jammed: check the door` | Text while the lock moves, and when it is jammed |
| `demo_label` | string | `Demo · no entity` | Note shown without an entity |
| `unlocked_color` / `unlocked_color_on` | string | `device` / `on-device` | Background and text color while unlocked |
| `locked_color` / `locked_color_on` | string | `surface-container-low` / `on-surface` | Background and text color while locked |
| `accent` / `accent_on` | string | `primary` / `on-primary` | Color of the locked icon and the handle |
| `jammed_color` / `jammed_color_on` | string | `error-container` / `on-error-container` | Background and text color while jammed |
| `locked_icon` / `unlocked_icon` | string | `m3o:lock` / `m3o:lock-open-right` | Icons per state |
| `open_icon` / `jammed_icon` | string | `m3o:door-open` / `m3o:warning` | Icon while the door is open, and while the lock is jammed |
| `tap_action` | action | `more-info` | Tap on **the lock shape only**, never on the track |

The gesture is a separate part, `<materia-drag-confirm>`, so a card for a garage door or an alarm can use it too.

---

#### `materia-expander`

A row with a switch. A tap on the row opens or closes the cards below it. A tap on the switch turns the entity on or off.

```yaml
type: custom:materia-expander
entity: switch.coffee_machine
progress: sensor.coffee_machine_progress
cards:
  - type: custom:materia-level
    entity: number.coffee_machine_strength
    variant: flat
```

| Option | Type | Default | Description |
|---|---|---|---|
| `entity` | string | | The entity of the row. The card needs `entity` or `name` |
| `name` | string | name of the entity | Text of the row. *Templatable* |
| `icon` | string | icon of the entity | Icon to show. *Templatable* |
| `secondary` | string | state | Line below the name. *Templatable* |
| `cards` | array | | The cards that open below the row |
| `expanded` | boolean | `false` | Show the cards from the start |
| `collapsible` | boolean | `true` | `false`: the cards always show |
| `show_switch` | boolean | `true` | Show the switch. The switch needs an `entity` |
| `tap_action` | object | toggle | Action of the switch |
| `size` | string | | `large`: as tall as a `materia-card` |
| `flat` | boolean | `false` | No background, for use inside another card |
| `color` / `color_on` | string | | Background and text color of the row. *Templatable* |
| `switch_color` / `switch_color_on` | string | | Colors of the track and the handle of the switch. *Templatable* |
| `progress` | number \| string | | Percentage for the wavy ring around the icon: a number, an entity or a template. *Templatable* |
| `progress_color` | string | | Color of that ring. *Templatable* |
| `rules` | array | | Color and icon for a state. See below |
| `disabled_when` | list | | Conditions, as for the visibility of a card. While they are true, the card dims and does not respond |

The card uses the first of the `rules` that fits. A rule has a `color`, an `icon` or both, and on `materia-card` it can also have a `subtitle`. Each rule has one of these tests:

| Rule option | Fits when |
|---|---|
| `below` | the number is lower than this value |
| `above` | the number is higher than this value |
| `above` and `below` | the number is one of these values or between them |
| `state` | the state is equal to this value |
| `template` | the template gives `true` |

---

#### `materia-level`

A row with a slider that sets a value, such as a volume.

```yaml
type: custom:materia-level
entity: light.reading_lamp
label: Brightness
control_entity: light.reading_lamp
```

| Option | Type | Default | Description |
|---|---|---|---|
| `entity` | string | **required** | The entity that the slider controls |
| `label` | string | name of the entity | Text above the slider. *Templatable* |
| `icon` | string | | Icon before the label. *Templatable* |
| `attribute` | string | see below | Attribute with the value, in place of the state |
| `min` / `max` / `step` | number | from the entity, or `0` / `100` / `1` | Range and step of the slider |
| `max_entity` | string | | Entity with the highest value. Used only without `max` |
| `max_entity_factor` | number | `1` | The card multiplies the value of `max_entity` by this number |
| `unit` | string | unit of the entity | Unit after the value |
| `service` | string | from the kind of entity | Action that sets the value, such as `number.set_value` |
| `service_key` | string | from the kind of entity | Name of the value in the data of that action |
| `control_entity` | string | | Shows a round button beside the slider, for this entity |
| `control_action` | object | toggle | Action of that button |
| `control_icon` | string | `m3o:power-settings-new` | Icon of that button |
| `control_label` | string | name of `control_entity` | Name of that button for a screen reader |
| `variant` | `filled` \| `flat` | `filled` | `flat`: no background, for use inside another card |
| `slider_size` | `xs` \| `s` \| `m` | `xs` | Height of the slider |
| `hide_stops` | boolean | `false` | Hide the dots of the steps |
| `color` / `color_on` | string | | Background and text color. *Templatable* |
| `slider_color` | string | `color_on`, or `primary` | Color of the active part of the slider. *Templatable* |
| `slider_track_color` | string | a tint of `slider_color` | Color of the rest of the slider. *Templatable* |
| `rules` | array | | Color and icon for a state, as in [`materia-expander`](#materia-expander) |
| `disabled_when` | list | | Conditions, as for the visibility of a card. While they are true, the card dims and does not respond |

Without `attribute`, the card uses these attributes:

- `volume_level` for a media player
- `brightness` for a light
- `percentage` for a fan
- `current_position` for a cover

For other entities it uses the state.

---

#### `materia-bars`

Readings as horizontal bars on one scale. A reading that is not known shows a hatched bar, not zero.

```yaml
type: custom:materia-bars
eyebrow: Energy today
ramp:
  - below: 50
    color: green
  - color: orange
rows:
  - entity: sensor.washing_machine_energy
    label: Washing machine
  - entity: sensor.dishwasher_energy
    label: Dishwasher
```

| Option | Type | Default | Description |
|---|---|---|---|
| `rows` | array | | The bars and the group headings |
| `max` | number \| string | largest value | The value of a full bar. *Templatable* |
| `ramp` | array | | Colors by value, `{ below, color }`. The card uses the first step with a `below` equal to or above the value. A step without `below` fits every value |
| `ramp_unit` | `percent` \| `value` | `percent` | `below` is a percentage of the scale, or a reading |
| `auto_unit` | boolean | `false` | Show Wh or kWh, and W or kW, by the size of the value |
| `precision` | number | automatic | Number of decimals |
| `eyebrow` | string | | Small text at the top. *Templatable* |
| `meta` | string | | Text at the top right. *Templatable* |
| `status` | string | | Line with a status. *Templatable* |
| `status_icon` | string | | Icon of that line. *Templatable* |
| `status_color` | string | `tertiary` | Color of `status_icon`. *Templatable* |
| `footnote` | string | | Text below the bars. *Templatable* |
| `background` / `background_on` | string | card background / `on-surface` | Background and text color |
| `disabled_when` | list | | Conditions, as for the visibility of a card. While they are true, the card dims and does not respond |

**Row options:**

| Option | Type | Default | Description |
|---|---|---|---|
| `entity` | string | | The entity with the value |
| `attribute` | string | | Attribute with the value, in place of the state |
| `label` | string | name of the entity | Text of the row. *Templatable* |
| `unit` | string | unit of the entity | Unit after the value |
| `color` | string | from `ramp`, or a different color for each row | Color of the bar |
| `heading` | string | | A row with only a `heading` is the title of a group. *Templatable* |

---

#### `materia-hero`

The state of one entity in large text. The card can also show:

- a number
- an alert
- cards

```yaml
type: custom:materia-hero
entity: climate.living_room
value: "{{ state_attr('climate.living_room', 'current_temperature') }}"
unit: °C
alerts:
  - entity: binary_sensor.living_room_window
    text: The window is open
```

| Option | Type | Default | Description |
|---|---|---|---|
| `entity` | string | **required** | The entity to show |
| `name` | string | name of the entity | Small text at the top |
| `icon` | string | icon of the entity | Icon before the name |
| `title` | string | state | The large text. When the state is a number, and the card has no `title` and `value`, only the large number shows. *Templatable* |
| `value` | string | state, when it is a number | The large number. *Templatable* |
| `unit` | string | unit of the entity | Unit after the number. *Templatable* |
| `caption` | string | | Text beside the number. *Templatable* |
| `secondary` | string | | Line below the title. *Templatable* |
| `active_state` | string \| array | by domain | States in which the entity is active |
| `locked_state` | string | `locked` | The state of a lock that is locked |
| `variant` | `hero` \| `sidekick` | `hero` | `sidekick`: smaller and in neutral colors, beside a hero |
| `burst` | boolean | `true` | Show the shape in the background. A `sidekick` never has it |
| `color` / `color_on` | string | | Background and text color. *Templatable* |
| `active_color` / `active_color_on` | string | | Background and text color while active. *Templatable* |
| `cards` | array | | Cards inside the hero |
| `alerts` | array | | Alerts. The card shows the first one that is active |
| `alert` | object | | One alert, the older form of `alerts` |
| `alert_tints_hero` | boolean | `true` | The whole card gets the color of the alert |
| `tap_action` | object | more-info | Tap |
| `rules` | array | | Color and icon for a state, as in [`materia-expander`](#materia-expander) |

**Alert options:**

| Option | Type | Default | Description |
|---|---|---|---|
| `entity` | string | | The entity of the alert. Without it, the alert shows while `text` is not empty |
| `state` | string \| array | any active state | States in which the alert shows |
| `text` | string | state | Text of the alert. *Templatable* |
| `icon` | string | `mdi:alert-circle-outline` | Icon of the alert |
| `color` / `color_on` | string | `error-container` / `on-error-container` | Background and text color |
| `tap_action` | object | more-info | Tap on the alert |

---

#### `materia-heading`

A heading above a group of cards.

```yaml
type: custom:materia-heading
heading: Lights
icon: mdi:lightbulb
secondary: "{{ states.light | selectattr('state', 'eq', 'on') | list | count }} on"
```

| Option | Type | Default | Description |
|---|---|---|---|
| `heading` | string | | The text |
| `heading_style` | `title` \| `subtitle` | `title` | Size of the text |
| `icon` | string | | Icon before the text |
| `secondary` | string | | Text at the right. *Templatable* |
| `tap_action` | object | | Tap |

---

#### `materia-icon-row`

The old name of [`materia-button-group`](#materia-button-group) with `group: standard`. It has the same options. Use `materia-button-group` for new cards.

---

#### `materia-chips`

Filter chips, to choose one or more values.

```yaml
type: custom:materia-chips
entity: input_select.house_mode
chips:
  - Home
  - Away
  - label: At night
    value: Night
```

| Option | Type | Default | Description |
|---|---|---|---|
| `chips` | array | **required** | The chips: a text, or an object with the options below |
| `entity` | string | | The entity with the current value |
| `attribute` | string | | Attribute with the current value, in place of the state |
| `multi_select` | boolean | `false` | The value is a list, separated by commas. More than one chip can be on |
| `show_check` | boolean | `true` | Show a check mark on a chip that is on |
| `color` / `color_on` | string | `device` / `on-device` | Background and text color of a chip that is on. *Templatable* |
| `disabled_when` | list | | Conditions, as for the visibility of a card. While they are true, the card dims and does not respond |

**Chip options:**

| Option | Type | Default | Description |
|---|---|---|---|
| `label` | string | | Text of the chip |
| `value` | string | `label` | The value for which the chip is on |
| `icon` | string | | Icon. Shows only with `show_check: false` |
| `tap_action` | object | select the value | Tap. The default works for a `select` or `input_select` entity |

---

#### `materia-cards` / `materia-carousel`

Tiles to choose from. `materia-cards` puts them in a grid. `materia-carousel` is the older name and puts them in one row that scrolls.

```yaml
type: custom:materia-cards
entity: input_select.scene_mode
items:
  - label: Movie
    icon: mdi:movie
  - label: Reading
    icon: mdi:book-open-variant
    secondary: Bright light
```

| Option | Type | Default | Description |
|---|---|---|---|
| `items` | array | **required** | The tiles: a text, or an object with the options below |
| `carousel` | boolean | `false`. `true` for `materia-carousel` | One row that scrolls, in place of a grid |
| `entity` | string | | The entity with the current value |
| `attribute` | string | | Attribute with the current value, in place of the state |
| `multi_select` | boolean | `false` | The value is a list, separated by commas. More than one tile can be on |
| `sort_by_history` | boolean | `false` | Put the tiles that you use most first |
| `sort_history_days` | number | `30` | Number of days for that order |
| `color` / `color_on` | string | `secondary-container` / `on-secondary-container` | Background and text color of a tile that is on. *Templatable* |
| `disabled_when` | list | | Conditions, as for the visibility of a card. While they are true, the tiles are dimmed and do not respond |

**Item options:**

| Option | Type | Default | Description |
|---|---|---|---|
| `label` | string | | Text of the tile |
| `value` | string | `label` | The value for which the tile is on |
| `secondary` | string | | Line below the label |
| `icon` | string | | Icon of the tile |
| `entity` | string | | Entity of this tile. A tap turns it on or off |
| `match` | string \| array | an active state, such as `on` or `home` | State of that entity for which the tile is on |
| `tap_action` | object | select the value, or toggle | Tap |

---

#### `materia-bar-select`

A select whose options have an order, such as low, medium and high. Each option is a bar that is taller than the one before.

```yaml
type: custom:materia-bar-select
entity: select.humidifier_level
label: Mist
off_option: "off"
```

| Option | Type | Default | Description |
|---|---|---|---|
| `entity` | string | **required** | The entity to control |
| `label` | string | name of the entity | Text of the card |
| `attribute` | string | | Attribute with the value, such as `fan_mode`. The options then come from `<attribute>_list` or `<attribute>s`, such as `fan_modes` |
| `options` | array | from the entity | The options, from low to high |
| `off_option` | string | | The option that means off. It gets its own round button |
| `off_icon` | string | `mdi:water-off` | Icon of that button |
| `accent` / `accent_on` | string | `device`, or `primary` / `on-primary` | Color of the bars that are on, and of the icon on the round button while that option is on. *Templatable* |
| `service` | string | `select_option`, or `set_<attribute>` | Action that sets the option |
| `service_key` | string | `attribute`, or `option` | Name of the option in the data of `service` |
| `disabled_when` | list | | Conditions, as for the visibility of a card. While they are true, the card dims and does not respond |

---

#### `materia-select-hero`

A select as a large card. The current option fills the card, and each option has a button. Options that do not fit are in a menu behind the last button.

```yaml
type: custom:materia-select-hero
entity: input_select.house_mode
name: House
options:
  - value: Home
    icon: mdi:home
    secondary: Everything is on
  - value: Away
    icon: mdi:home-export-outline
```

| Option | Type | Default | Description |
|---|---|---|---|
| `entity` | string | **required** | The `select` or `input_select` entity |
| `name` | string | | Small text at the top |
| `options` | array | from the entity | The options, with the settings below |
| `variant` | `hero` \| `sidekick` | `hero` | `sidekick`: smaller and in neutral colors, beside a hero |
| `burst` | boolean | `true` | Show the shape in the background. A `sidekick` never has it |
| `color` / `color_on` | string | | Background and text color |
| `alerts` | array | | Alerts, as in [`materia-hero`](#materia-hero): `{ entity, state, text, icon, color, color_on, tap_action }` |
| `alert_tints_hero` | boolean | `true` | The whole card gets the color of the alert |
| `disabled_when` | list | | Conditions, as for the visibility of a card. While they are true, the card dims and does not respond |

**Settings of an option:**

| Option | Type | Default | Description |
|---|---|---|---|
| `value` | string | **required** | The option of the entity |
| `label` | string | `value` | The large text |
| `short` | string | `label` | Text on the button |
| `secondary` | string | | Line below the large text |
| `icon` | string | | Icon on the button |
| `glyph` | string | | Your own drawing in place of `icon`: an SVG path of 48 by 34 |
| `tap_action` | object | select the option | Tap on the button |

---

#### `materia-confirm`

An action that starts only after you press and hold, or slide. After that, the card shows that it is active. A tap then stops it.

```yaml
type: custom:materia-confirm
entity: switch.garden_pump
label: Hold to start the pump
active_label: The pump is on
```

| Option | Type | Default | Description |
|---|---|---|---|
| `entity` | string | | The entity to turn on and off |
| `gesture` | `hold` \| `slide` | `hold` | The gesture that starts the action |
| `require_gesture` | `activate` \| `both` | `activate` | `both`: to stop also needs the gesture |
| `hold_ms` | number | `800` | Time to hold, in ms |
| `threshold` | number | `0.55` | Part of the track to slide, from 0 to 1 |
| `action` | object | turn on | Action after the gesture |
| `deactivate_action` | object | turn off | Action that stops it |
| `active_state` | string | a state such as `on`, `open` or `unlocked` | State in which the card is active |
| `pending_timeout_ms` | number | `10000` | Time to wait for the new state, in ms |
| `eyebrow` | string | | Small text at the top. *Templatable* |
| `label` | string | `Hold to confirm` | Text on the track. *Templatable* |
| `active_label` | string | `label` | That text while active. *Templatable* |
| `caption` | string | | Text below the track. *Templatable* |
| `active_caption` | string | `caption` | That text while active. *Templatable* |
| `caption_warn` | boolean | `true` | Show the caption in a warning color while the card is not active |
| `busy_label` | string | `Working…` | Text while the card waits for the new state |
| `deactivate_hint` | string | `Tap to stop` | Second line while active |
| `gesture_icon` | string | | Icon of the gesture |
| `active_icon` | string | `m3o:check-circle` | Icon while active |
| `track_color` / `track_color_on` | string | `surface-container-high` / `on-surface` | Background and text color of the track |
| `handle_color` / `handle_color_on` | string | `primary` / `on-primary` | Colors of the handle |
| `active_color` / `active_color_on` | string | `tertiary-container` / `on-tertiary-container` | Background and text color while active |
| `disabled_when` | list | | Conditions, as for the visibility of a card. While they are true, the card dims and does not respond |

---

#### `materia-time-input`

A field for the time, the date or both of an `input_datetime` entity. The entity decides which of them the card shows.

```yaml
type: custom:materia-time-input
entity: input_datetime.wake_up
name: Wake up
```

| Option | Type | Default | Description |
|---|---|---|---|
| `entity` | string | **required** | The `input_datetime` entity |
| `name` | string | name of the entity | Text of the card |
| `step` | number | `60` | Step of the time, in seconds |
| `short_date` | boolean | `false` | Show the date in a short form |
| `clearable` | boolean | `true` | Show a button that clears the value. Only for an entity with a date and a time. The entity then gets the value 2000-01-01 00:00, which the card shows as not set |

---

#### `materia-attention`

Messages that show only while their rule is true, with the most urgent first. Without a message, the card is hidden.

```yaml
type: custom:materia-attention
items:
  - name: The freezer is open
    level: urgent
    icon: mdi:fridge-alert
    for_minutes: 5
    conditions:
      - condition: state
        entity: binary_sensor.freezer_door
        state: "on"
  - type: battery
    below: 15
```

| Option | Type | Default | Description |
|---|---|---|---|
| `items` | array | | The rules, with the options below |
| `layout` | `horizontal` \| `vertical` \| `frame` | `horizontal` | Direction in which you swipe. `frame`: the messages take the place of `card` |
| `card` | object | | `frame`: the card that shows when there is no message |
| `return_seconds` | number | `10` | `frame`: after a swipe to the card, the time until the messages show again. `0` is never |
| `heading` | string | | Title. `{n}` becomes the number of messages |
| `id` | string | | A name for the rules of this card |
| `rules_from` | string | | Use the rules of the card with this `id` |
| `mode` | `later` | | Show only the messages that you put off |
| `later_hours` | number | `24` | How long a message stays hidden after you put it off, in hours |

**Options of each rule:**

| Option | Type | Default | Description |
|---|---|---|---|
| `type` | `vacuum` \| `battery` | | Without `type`, the rule is one of your own |
| `level` | `urgent` \| `warning` \| `info` | `warning` | How urgent the message is. Not for `vacuum` |
| `for_minutes` | number | | The state must last this long. Not for `vacuum` |
| `later` | boolean | `false` | You can put the message off |
| `later_hours` | number | `later_hours` of the card | How long it then stays hidden, in hours |

**Rule of your own:**

| Option | Type | Default | Description |
|---|---|---|---|
| `conditions` | array | `entity` is `on` | Conditions, as for the visibility of a card |
| `entity` | string | | The entity for the name, the icon and the tap |
| `name` | string | name of the entity | The message. *Templatable* |
| `secondary` | string | value of the entity in `conditions` | Line below the message. *Templatable* |
| `icon` | string | icon of the entity, or `mdi:alert-circle-outline` | Icon of the message |
| `action` / `action2` | object | | Actions of the buttons |
| `action_label` / `action2_label` | string | `Do it` for `action` | Text of the buttons |
| `tap_action` | object | more-info | Tap on the message |

**`type: vacuum`**, the messages of a robot vacuum:

| Option | Type | Default | Description |
|---|---|---|---|
| `entity` | string | | The vacuum |
| `errors_only` | boolean | `false` | Show errors only, and no worn parts or water tanks |
| `use_vacuum_card` | boolean | `true`, unless the rule has such options itself | Use the options of the `materia-vacuum-hero` card of this vacuum |

The rule also accepts the options of [`materia-vacuum-hero`](#materia-vacuum-hero) that find entities and set limits, such as `brand` and `consumable_hours`.

**`type: battery`**, one message for each low battery:

| Option | Type | Default | Description |
|---|---|---|---|
| `all` | boolean | `true` | All batteries, except those of phones, tablets and wall screens |
| `entities` | array | | The batteries, with `all: false` |
| `exclude` | array | | Batteries to leave out |
| `below` | number | `20` | A battery is low below this percentage |
| `icon` | string | `mdi:battery-low` | Icon of the messages |
| `custom` | array | | Your own text for a battery, `{ entity, name, secondary }`. In `secondary`, `{value}` becomes the percentage |

---

#### `materia-alerts`

Weather warnings of an entity with the attribute `warnings`. Without a warning, the card is hidden.

```yaml
type: custom:materia-alerts
entity: sensor.weather_warnings
```

| Option | Type | Default | Description |
|---|---|---|---|
| `entity` | string | **required** | The entity with the warnings |
| `show` | `all` \| `active` | `all` | `active`: leave out warnings that start later |
| `max` | number | no limit | The largest number of warnings |
| `expanded` | boolean | `false` | Show the full text of the warnings from the start |

Each warning is an object with these keys:

- `slug`
- `level`: 1 for yellow, 2 for orange and 3 for red
- `friendly_name`
- `text`
- `starts_at`
- `ends_at`

---

#### `materia-art-scope`

Gives the cards inside it the colors of the cover art. The media cards inside it use its `entity`, so they do not need their own.

```yaml
type: custom:materia-art-scope
entity: media_player.living_room
cards:
  - type: custom:materia-media-header
    entity: media_player.living_room
  - type: custom:materia-media
  - type: custom:materia-volume
```

| Option | Type | Default | Description |
|---|---|---|---|
| `entity` | string | **required** | The media player |
| `cards` | array | **required** | The cards inside it |
| `layout` | `stack` \| `row` \| `grid` \| `kiosk` | `stack` | Layout of the cards. `kiosk` is for a wall screen: the first card is the cover art, the other cards are beside it |
| `columns` | number \| string | `2` | `grid`: a number of columns, or CSS such as `1fr 2fr` |
| `gap` | number | `16` | Space between the cards, in px |
| `background` | boolean | `true` | Draw a background in the color of the cover art |
| `padding` | number | `16`, or `0` without background | Space around the cards, in px |
| `fill` | boolean | `true` | `kiosk`: use the full height of the screen |
| `panels` | object | | `kiosk`: panels that a button can open, as in [`materia-panel-host`](#materia-panel-host) |
| `panel_timeout` | number | `10` | `kiosk`: seconds until an open panel closes. `0` is never |
| `live` | boolean \| string | from the player | The player plays a live stream, such as radio. *Templatable* |
| `attributes` | object | | Names of the attributes of the player. See below |

**`attributes`** is for a media player that uses other names. The media cards inside the card use the same names. Set a name to `false` to ignore the attribute.

| Name | Default | Value in the attribute |
|---|---|---|
| `volume_steps` | `volume_steps` | Volume in steps |
| `limit` | `limit` | Highest volume |
| `controls` | `controls` | The controls that work now |
| `live` | `live` | The player plays a live stream |
| `transition` | `transition` | The player is turning on or off |
| `input` | `input` | The input in use |
| `steps` | `99` | Not an attribute: the number of volume steps. Use `100` for a player with percentages |

---

#### `materia-media-header`

One row for a media player, with:

- the name
- the source
- the power
- the stations
- the volume

```yaml
type: custom:materia-media-header
entity: media_player.living_room
stations:
  - name: Radio One
    image: /local/radio-one.png
    tap_action:
      action: perform-action
      perform_action: media_player.play_media
      target:
        entity_id: media_player.living_room
      data:
        media_content_id: https://example.com/radio-one
        media_content_type: music
```

| Option | Type | Default | Description |
|---|---|---|---|
| `entity` | string | **required** | The media player. Inside a [`materia-art-scope`](#materia-art-scope), the default is its player |
| `variant` | `default` \| `kiosk` | `default` | `kiosk`: for the kiosk layout of `materia-art-scope` |
| `zone_name` | string | name of the player | Name of the zone. It shows when `power_menu` has two or more players, and one is on while another is off. While the player is off, the title is the name of the player without the zone. Not for `kiosk` |
| `device_name` | string | | Title while the player is off. Not for `kiosk` |
| `show_source` | boolean | `true` | Show the source button. Not for `kiosk` |
| `source_menu` | boolean | `false` | `true`: the source button opens a list. `false`: it selects the next source. Not for `kiosk` |
| `show_volume` | boolean | `true` | Show the volume button. Not for `kiosk` |
| `show_power` | boolean | `true` | Show the power button |
| `power_menu` | object | | Options of [`materia-menu`](#materia-menu) for the menu of the power button, with the rows in `items` |
| `stations` | array | | The stations, with the item options of [`materia-tile-grid`](#materia-tile-grid) |
| `stations_label` | string | `Stations` | Text for the stations |
| `logo_fill` | boolean | `false` | The pictures of the stations fill their tile |
| `attributes` | object | | Names of the attributes of the player, as in [`materia-art-scope`](#materia-art-scope) |

---

#### `materia-media-source`

A button for the source of a media player. The card hides itself when the player has no list of sources.

```yaml
type: custom:materia-media-source
entity: media_player.living_room
mode: menu
```

| Option | Type | Default | Description |
|---|---|---|---|
| `entity` | string | **required** | The media player. Inside a [`materia-art-scope`](#materia-art-scope), the default is its player |
| `mode` | `cycle` \| `menu` | `cycle` | `cycle`: a tap selects the next source. `menu`: a tap opens a list |

---

#### `materia-volume`

The volume of a media player, with buttons for mute, lower and higher.

```yaml
type: custom:materia-volume
entity: media_player.living_room
style: arc
```

| Option | Type | Default | Description |
|---|---|---|---|
| `entity` | string | **required** | The media player. Inside a [`materia-art-scope`](#materia-art-scope), the default is its player |
| `style` | `knob` \| `arc` \| `tap` | `knob` | A knob that turns, a dial, or a bar with large buttons |
| `name` | string | `Volume` | Name for a screen reader. With `column`, the card also shows it, and the default is the name of the player |
| `column` | boolean | `false` | `tap`: a narrow column |
| `show_name` | boolean | `true` | `column`: show the name |
| `attributes` | object | | Names of the attributes of the player, as in [`materia-art-scope`](#materia-art-scope) |

---

#### `materia-volume-ring`

A round button that shows the volume. A tap opens the panel `volume` of the card around it, or the volume in a bottom sheet.

```yaml
type: custom:materia-volume-ring
entity: media_player.living_room
```

| Option | Type | Default | Description |
|---|---|---|---|
| `entity` | string | **required** | The media player. Inside a [`materia-art-scope`](#materia-art-scope), the default is its player |
| `attributes` | object | | Names of the attributes of the player, as in [`materia-art-scope`](#materia-art-scope) |

---

#### `materia-tile-grid`

Square tiles with a picture and a name, such as radio stations. The active tile has a ring.

```yaml
type: custom:materia-tile-grid
name: Radio
entity: media_player.living_room
items:
  - name: Radio One
    image: /local/radio-one.png
    tap_action:
      action: perform-action
      perform_action: script.play_radio_one
```

| Option | Type | Default | Description |
|---|---|---|---|
| `items` | array | **required** | The tiles, with the options below |
| `name` | string | | Title of the card |
| `entity` | string | | The entity that decides which tile is active |
| `active` | object | | `{ entity, attributes }`: another entity, and the attributes to compare. The default is the album, title and channel of a media player. `state` in `attributes` compares the state |
| `columns` | number | automatic | Number of columns |
| `tile` | `logo` \| `cover` | `logo` | `logo`: the whole picture shows. `cover`: the picture fills the tile |
| `tile_background` | string | | Background color of the tiles |
| `flat` | boolean | `false` | No card background, for use in a panel or pop-up |
| `close_on_select` | boolean | `true` | Close the panel or pop-up after a tap |

**Item options:**

| Option | Type | Default | Description |
|---|---|---|---|
| `name` | string | | Text of the tile |
| `image` | string | | Address of the picture |
| `icon` | string | | Icon for a tile without a picture |
| `match` | string \| array | `name` | The tile is active when an attribute has this value |
| `tap_action` | object | | Tap. The older form `action` with `data` also works |

---

#### `materia-alarm`

An alarm panel. Press and hold a mode to arm or disarm. The card can also show the zones, and bypass them.

The card has no field for a code. See [Alarm code migration](#alarm-code-migration).

```yaml
type: custom:materia-alarm
entity: alarm_control_panel.home
modes:
  - home
  - away
zones:
  - entity: binary_sensor.front_door
  - entity: binary_sensor.hall_motion
    transient: true
```

| Option | Type | Default | Description |
|---|---|---|---|
| `entity` | string | | The `alarm_control_panel` entity |
| `hero` | boolean | `true` | Show the shape and the state |
| `footnote` | boolean | `true` | Show the line with explanation |
| `modes` | array | from the alarm | The modes, in this order: `home`, `away`, `night`, `vacation`, `custom` |
| `label_<mode>` / `icon_<mode>` | string | | Text and icon of a mode, such as `label_night` |
| `direct_switch` | boolean | `false` | Go from one mode to another without disarming |
| `hold_ms` | number | `800` | Time to hold, in ms. At least 300 |
| `arming_duration_ms` / `pending_duration_ms` | number | | Time to leave and time to enter, in ms, as set in your alarm. The card then shows the progress |
| `pending_timeout_ms` | number | `20000` | Time to wait for the alarm, in ms |
| `hint_ms` | number | `2000` | How long a refusal shows, in ms |
| `tap_action` | object | more-info | Tap on the shape |
| `armed_color` / `armed_color_on` | string | `primary` / `on-primary` | Background and text color while armed |
| `background` / `background_on` | string | `surface-container-low` / `on-surface` | Background and text color of the card |
| `disarmed_icon` | string | `m3o:shield` | Icon while disarmed |
| `triggered_icon` | string | `m3of:crisis-alert` | Icon in an alarm |
| `disabled_when` | list | | Conditions, as for the visibility of a card. While they are true, the card dims and does not respond |

**Zones:**

| Option | Type | Default | Description |
|---|---|---|---|
| `zones` | array | | The zones, with the options below |
| `zone_filter` | string | | Find the zones by the start of the entity ID, such as `sensor.zone`. `zones` replaces this |
| `zone_pattern` | string | `zone(\d+)state$` | Regular expression that finds the zone number in the entity ID. A bypass needs that number |
| `zones_start_expanded` | boolean | `false` | Show the ready zones from the start |
| `show_unavailable` | boolean | `true` | Show unavailable zones. An always active zone, such as a smoke detector, always shows |
| `zone_settle_ms` | number | `8000` | How long a closed zone stays in the list, in ms |
| `zone_flap_detect` | boolean | `true` | See a zone that changes often as a movement detector |
| `zone_flap_count` | number | `6` | The number of changes for that. At least 2 |
| `zone_flap_window_ms` | number | `60000` | The time for those changes, in ms. At least 1000 |

**Options of each zone:**

| Option | Type | Default | Description |
|---|---|---|---|
| `entity` | string | **required** | The entity of the zone |
| `name` / `icon` | string | from the entity | Text and icon |
| `safety` | boolean | automatic | A 24-hour zone, for smoke, heat, gas or water. It blocks arming while it is open |
| `transient` | boolean | automatic | A movement detector. It never blocks arming |

**Bypass:**

| Option | Type | Default | Description |
|---|---|---|---|
| `bypass_action` | object | | Action that bypasses a zone. `{zone}` becomes the zone number. Without it, there is no bypass button |
| `unbypass_action` | object | | Action that ends a bypass. `{zone}` becomes the zone number |
| `zone_pending_timeout_ms` | number | `10000` | Time to wait for a zone, in ms |
| `bypass_from_can_bypass` | boolean | `true` | A ready zone with `can_bypass: false` counts as bypassed. Needs `unbypass_action` |
| `bypass_from_can_bypass_when_not_ready` | boolean | `false` | The same for a zone that is not ready |
| `allow_safety_bypass` | boolean | `false` | Allow a bypass of a 24-hour zone. The alarm then does not detect fire there |

---

#### `materia-doorbell`

A card for a doorbell that rings. It has:

- a countdown
- a button for the street door
- a gesture that unlocks the front door

Use it in a pop-up that opens when the bell rings.

```yaml
type: custom:materia-doorbell
entity: binary_sensor.doorbell
buzz_action:
  action: perform-action
  perform_action: button.press
  target:
    entity_id: button.street_door
lock: lock.front_door
```

| Option | Type | Default | Description |
|---|---|---|---|
| `entity` | string | **required** | The entity that is on while the bell rings |
| `name` | string | `Doorbell` | Small text at the top |
| `place` | string | `Front door` | Where the ring comes from |
| `timeout` | number | `30` | Length of the countdown, in seconds |
| `ring_seconds` | number | `timeout` | How long the bell rings, in seconds |
| `buzz_action` | object | | Action that opens the street door. Without it, there is no button |
| `buzz_entity` | string | | Entity that is on while the street door is open |
| `buzz_title` / `buzz_sub` | string | `Buzz in` / `Street door only` | Texts of that button |
| `lock` | string | | The lock of the front door |
| `open_gesture` | `slide` \| `hold` | `slide` | Gesture that unlocks |
| `open_action` | object | unlock | Action in place of unlocking. Locking always uses `lock` |
| `open_title` / `open_sub` | string | `Open the front door` / `Unlocks the front door for your visitor.` | Texts of the lock |
| `ignore_action` | object | | Action of the button **Ignore**. Without it, there is no button |
| `replay_action` | object | | Action of the button **Replay ring**. Without it, there is no button |
| `mute_entity` | string | | Entity that the button **Silence** turns on or off. Without it, there is no button |
| `demo` | string | | Always show one step, to try the card: `ringing`, `buzzing`, `buzzed`, `opened` or `lapsed` |

---

#### `materia-vacuum-hero`

A card for the status of a robot vacuum. It shows:

- the status in large text
- the progress
- the battery
- the most important alert

The card finds the other entities of the vacuum itself.

```yaml
type: custom:materia-vacuum-hero
entity: vacuum.robot
```

| Option | Type | Default | Description |
|---|---|---|---|
| `entity` | string | **required** | The vacuum |
| `brand` | `roborock` \| `ecovacs` \| `generic` | `roborock` | Decides which states mean that the vacuum does not work |
| `name` | string | name of the entity | Small text at the top |
| `icon` | string | `mdi:robot-vacuum` | Icon before the name |
| `docked_label` | string | `Docked` | Text at a full battery |
| `drying_label` | string | `Drying the mop` | Line while the mop dries |
| `consumable_hours` | number | `1` | Warn about a part when this many hours are left |
| `consumable_percent` | number | `5` | Warn about a part when this percentage is left |
| `idle_states` | array | from `brand` | States in which the vacuum does not work |
| `no_progress_states` | array | see below | Parts of a state in which the card shows the battery in place of the progress |
| `eta_min_progress` | number | `5` | Show the time left from this percentage of progress |
| `alerts` | array | | Your own alerts, after those of the vacuum |
| `alert_tints_hero` | boolean | `true` | The whole card gets the color of an error |
| `variant` | `hero` \| `sidekick` | `hero` | `sidekick`: smaller and in neutral colors, beside a hero |
| `burst` | boolean | `true` | Show the shape in the background. A `sidekick` never has it |
| `color` / `color_on` | string | | Background and text color while the vacuum does not work |
| `working_color` / `working_color_on` | string | | Background and text color while the vacuum works |
| `tap_action` | object | more-info | Tap |

An alert with `severity: info` can show what the next cleaning does, in the colors of the card. The button that starts the vacuum can then have a short text, such as "Start":

```yaml
alerts:
  - severity: info
    icon: mdi:broom
    text: "{{ states('select.cleaning_mode') }} · {{ states('sensor.selected_rooms') }} rooms"
```

The default of `no_progress_states` is:

- `return`
- `empty`
- `wash`
- `dry`
- `charg`
- `dock`
- `locat`
- `seek`
- `idle`

**Entities.** Set one only when the card does not find the correct entity:

| Option | Value |
|---|---|
| `status_entity` | Status or work mode |
| `progress_entity` | Progress of the cleaning |
| `battery_entity` | Battery |
| `room_entity` | Current room |
| `cleaning_time_entity` / `cleaning_area_entity` | Time and area of the cleaning |
| `error_entity` / `dock_error_entity` | Error of the vacuum and of the dock |
| `water_shortage_entity` | Too little water |
| `clean_water_entity` / `dirty_water_entity` | Water tanks of the dock |
| `mop_drying_entity` | The mop dries |
| `last_clean_entity` | End of the last cleaning |
| `consumable_entities` | List of sensors for the parts that wear |

**Alert options:**

| Option | Type | Default | Description |
|---|---|---|---|
| `text` | string | | Text of the alert. The alert shows while it is not empty. *Templatable* |
| `severity` | `error` \| `warning` \| `info` | `error` | Decides the color of the alert |
| `icon` | string | `mdi:alert-circle-outline` | Icon of the alert |
| `color` / `color_on` | string | from `severity` | Background and text color |
| `entity` | string | the vacuum | Entity for the tap |
| `tap_action` | object | more-info | Tap on the alert |

---

#### `materia-stack`

Cards in a column, a row or a grid. In a column, one card takes the space that is left.

```yaml
type: custom:materia-stack
direction: row
cards:
  - type: custom:materia-card
    entity: light.kitchen
  - type: custom:materia-card
    entity: light.hallway
```

A grid of four cards, joined as one group. Each card is one row high:

```yaml
type: custom:materia-stack
joined: true
columns: 2
cards:
  - type: custom:materia-card
    entity: binary_sensor.circuit_pump
  - type: custom:materia-card
    entity: binary_sensor.compressor
  - type: custom:materia-card
    entity: binary_sensor.backup_heater
  - type: custom:materia-card
    entity: binary_sensor.outdoor_fan
```

To keep the color of a `materia-card` the same while it is on, add:

- `color: var(--ha-card-background, var(--card-background-color))`
- `color_on: var(--primary-text-color)`

A card with `visibility` shows only while its conditions are true.

| Option | Type | Default | Description |
|---|---|---|---|
| `cards` | array | **required** | The cards |
| `direction` | `column` \| `row` | `column` | Below each other, or beside each other. For a grid, use `column` with `columns` |
| `joined` | boolean | `false` | Show the cards as one group, with 2 px between them and large corners only on the outside. A joined stack can be a part of another joined stack. `gap` and `grow` then do nothing. A square `materia-glance-tile` becomes two rows high |
| `columns` | number | `1` | `column`: with 2 or more, the cards are in a grid with this number of columns. If the last row is not full, its cards share the width |
| `gap` | number | `16` | Space between the cards, in px |
| `grow` | number | last card | `column` without `columns`: the card that takes the space that is left. The first card is `0` |

---

#### `materia-tabs`

Tabs, each with its own cards. Without cards, the tabs can show and set the value of an entity.

```yaml
type: custom:materia-tabs
vertical: false
items:
  - label: Lights
    icon: mdi:lightbulb
    cards:
      - type: custom:materia-card
        entity: light.kitchen
  - label: Climate
    icon: mdi:thermostat
    cards:
      - type: custom:materia-climate
        entity: climate.living_room
```

| Option | Type | Default | Description |
|---|---|---|---|
| `items` | array | **required** | The tabs: a text, or an object with the options below |
| `variant` | `connected` \| `secondary` | `connected` | Connected buttons, or tabs with a line below. `secondary` is always horizontal |
| `vertical` | boolean | `true` | Put the tabs below each other |
| `fill` | boolean | `false` | The tabs use the full width |
| `preset` | `secondary` \| `primary` | `secondary` | Color of the selected tab |
| `selected` | string | first tab | The `value` of the tab that is open first. The card reads a template once, when the page opens. *Templatable* |
| `entity` | string | | `input_select`, `select` or `input_text` entity that holds the selected tab |
| `attribute` | string | | Attribute with the selected tab, in place of the state |
| `buttons` | array | | Buttons beside horizontal tabs, with the options of [`materia-button`](#materia-button). Each button needs an `icon`. `name` is for a screen reader |
| `aria_label` | string | `title`, or `Sections` | Name of the tabs for a screen reader |
| `title` | string | | The same, when there is no `aria_label` |
| `disabled_when` | list | | Conditions, as for the visibility of a card. While they are true, the card dims and does not respond |

**Item options:**

| Option | Type | Default | Description |
|---|---|---|---|
| `label` | string | | Text of the tab |
| `value` | string | `label` | Value of the tab, for `selected` and `entity`. For `selected`, some tabs have `#` and their place as the value, such as `#2`. These are tabs without a `value` and `label`, and tabs with the same one as an earlier tab |
| `icon` | string | | Icon of the tab |
| `count` | number \| string | | Number on the tab. `0` is hidden. *Templatable* |
| `cards` / `card` | array / object | | The content of the tab |
| `max_height` | number \| string \| array | | Largest height of the content, such as `810` or `72vh`. The card uses the lowest value of a list |
| `tap_action` | object | | Tap on the tab |

---

#### `materia-switcher`

A bar that selects which of the cards shows.

```yaml
type: custom:materia-switcher
name: Period
items:
  - name: Day
    value: day
    card:
      type: custom:materia-forecast-hourly
      entity: weather.home
  - name: Week
    value: week
    card:
      type: custom:materia-forecast-daily
      entity: weather.home
```

| Option | Type | Default | Description |
|---|---|---|---|
| `items` | array | **required** | The choices, with the options below |
| `name` | string | | Name of the bar for a screen reader |
| `bar` | string | | `connected`: connected buttons in place of the default bar |
| `size` | string | `s` | `connected`: size of the buttons, as in [`materia-button-group`](#materia-button-group) |
| `remember` | boolean | `false` | The browser keeps the last choice. Needs `key` |
| `key` | string | | Name under which the browser keeps the choice |

**Item options:**

| Option | Type | Default | Description |
|---|---|---|---|
| `name` | string | | Text of the choice. *Templatable* |
| `value` | string | | Value of the choice. *Templatable* |
| `card` | object | | The card that shows |

---

#### `materia-panel-host`

Cards with buttons that open a panel. The panel takes the place of the cards, or opens in a bottom sheet.

```yaml
type: custom:materia-panel-host
panels:
  lights:
    heading: Lights
    cards:
      - type: custom:materia-card
        entity: light.kitchen
cards:
  - type: custom:materia-button
    name: Lights
    tap_action:
      action: materia-panel
      panel: lights
```

| Option | Type | Default | Description |
|---|---|---|---|
| `cards` | array | **required** | The cards that always show |
| `panels` | object | | The panels by ID. A panel is one card, or an object with the options below |
| `mode` | `inline` \| `sheet` | `inline` | In the card, or in a bottom sheet. In the card, the height stays the same, and a higher panel scrolls |
| `timeout` | number | `30` | Seconds without a touch until the panel closes. `0` is never |
| `gap` | number | `16` | Space between the cards, in px |

**Panel options:**

| Option | Type | Default | Description |
|---|---|---|---|
| `cards` | array | | The content of the panel |
| `heading` | string | | Title of the panel |
| `actions` | array | | Cards beside the title, such as [`materia-toggle-chip`](#materia-toggle-chip) |
| `head` | boolean | `true` | `false`: no row with the title |

---

#### `materia-toggle-chip`

A chip or a switch with a label that turns an entity on or off.

```yaml
type: custom:materia-toggle-chip
entity: input_boolean.guest_mode
label_on: Guests
label_off: No guests
```

| Option | Type | Default | Description |
|---|---|---|---|
| `entity` | string | **required** | The entity to turn on or off |
| `variant` | `chip` \| `switch` | `chip` | A chip, or a switch with a label |
| `name` | string | name of the entity | The label. *Templatable* |
| `label_on` / `label_off` | string | `name` | `chip`: label while on and while off. *Templatable* |
| `icon` | string | icon of the entity | Icon. For a `switch`, the default is a check mark |

---

### Elements

---

#### `materia-badge`

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/Suskerp/Materia/main/docs/images/card-badge-dark.png">
  <img src="https://raw.githubusercontent.com/Suskerp/Materia/main/docs/images/card-badge-light.png" width="148" alt="materia-badge">
</picture>

A compact badge for the top of a view. It has several color variants and can show the state. The `battery` variant is made for battery levels.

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
| `name` | string | name of the entity | Badge label. **Required** without an `entity`. *Templatable* |
| `icon` | string | icon of the entity | Icon to show. **Required** without an `entity`. *Templatable* |
| `entity` | string | | Entity ID, for the state and the active color |
| `variant` | string | `secondary` | See variants below |
| `show_state` | boolean | `false` | Show the entity state |
| `active_state` | string \| array | entity | The state or states that count as on. The default depends on the entity, such as `open` for a cover |
| `state_display` | string | | `show_state`: your own text in place of the state. *Templatable* |
| `color` | string | | Your own background color. It replaces the color of the `variant`. *Templatable* |
| `color_on` | string | | Your own text and icon color. *Templatable* |
| `tap_action` | object | `{ action: "toggle" }` | Tap action |
| `hold_action` | object | | Press and hold action |
| `double_tap_action` | object | `{ action: "none" }` | Double-tap action |
| `busy_entity` | string | | A second entity, such as a script or a timer. The badge is also on while this entity is on |
| `shape` | `leaf` \| `leaf-flip` | `leaf` | For a badge that runs an action: its corners go up to the right, or to the left |

**Variants**: the visual editor shows them as a color, and when the badge shows it.

| Color | Always | Only when on |
|-------|--------|--------------|
| Primary | `primary`, `primary-container` | `primary-state` |
| Secondary | `secondary-container` | `secondary`, `secondary-state` |
| Tertiary | `tertiary` | `tertiary-container`, `tertiary-state` |
| Error | `error`, or `error-container` for a soft color | `error-state` |
| Device | `device-container` | `device`, `device-state` |

With `battery`, the badge shows a color only when the battery is low.

---

#### `materia-pill`

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/Suskerp/Materia/main/docs/images/card-pill-dark.png">
  <img src="https://raw.githubusercontent.com/Suskerp/Materia/main/docs/images/card-pill-light.png" width="432" alt="materia-pill">
</picture>

A compact pill with an icon, a name and a state. It changes color when the entity is active. With `ranges` it shows a word for a number, for example "Good" for air quality.

```yaml
type: custom:materia-pill
entity: sensor.air_quality
name: Air Quality
icon: mdi:air-filter
ranges:
  - max: 50
    label: Good
  - max: 100
    label: Moderate
  - label: Poor
```

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `entity` | string | **required** | Entity ID |
| `name` | string | friendly name | Display name. *Templatable* |
| `icon` | string | | Icon to show. *Templatable* |
| `state_display` | string | | Your own state text. *Templatable* |
| `color` | string | | Background color when active. *Templatable* |
| `color_on` | string | | Text and icon color when active. *Templatable* |
| `background` | boolean | `true` | Show the background of the pill |
| `ranges` | array | | A list of `{ max, label }`. The card uses the first one with `max ≥ value`, or the first one without `max` |
| `tap_action` | object | `{ action: "more-info" }` | Tap action |

---


#### `materia-checkbox`

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/Suskerp/Materia/main/docs/images/card-checkbox-dark.png">
  <img src="https://raw.githubusercontent.com/Suskerp/Materia/main/docs/images/card-checkbox-light.png" width="432" alt="materia-checkbox">
</picture>

A row with a checkbox. You decide when it is checked, and what a tap does when it is checked or not checked.

```yaml
type: custom:materia-checkbox
entity: input_boolean.do_not_disturb
name: Do Not Disturb
```

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `entity` | string | **required** | Entity ID |
| `name` | string | friendly name | Display name. *Templatable* |
| `checked_entity` | string | | Another entity that decides if the box is checked |
| `checked_value` | string | | Checked when the state of `checked_entity` contains this value |
| `checked_values` | array | | Checked when the state of `checked_entity` contains all these values |
| `tap_action` | object | `{ action: "toggle" }` | Default tap action |
| `tap_action_checked` | object | | Tap action when checked |
| `tap_action_unchecked` | object | | Tap action when not checked |

---

#### `materia-button`

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/Suskerp/Materia/main/docs/images/card-button-dark.png">
  <img src="https://raw.githubusercontent.com/Suskerp/Materia/main/docs/images/card-button-light.png" width="432" alt="materia-button">
</picture>

A Material 3 Expressive button. You can set:

- an icon, a label or both
- one of five variants
- one of five sizes, or your own height
- a round or square shape, which can change when the entity is active
- the full width of the row

It replaces the old `materia-icon-button`. The old names for `variant` and `size` still work.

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

The button needs an `icon`, a `label` or an `entity`. With only an `entity`, it shows the icon of the entity.

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `icon` | string | icon of the entity, without a `label` | Icon. *Templatable*, for an icon that follows the state |
| `label` | string | | Text label, with or instead of an icon. *Templatable* |
| `subtitle` | string | | Second line below the label. *Templatable* |
| `name` / `aria_label` | string | label | Text for screen readers. `aria_label` has priority over the label. The button uses `name` when it has no other text |
| `variant` | string | `filled` | `elevated`, `filled`, `tonal`, `outlined`, `text` (old names: `filled-tonal` is tonal, `standard` is text) |
| `role` | string | per variant | Color of the button: `primary`, `secondary`, `tertiary` or `error` |
| `active_variant` | string | `variant` | The variant while active |
| `size` | string \| number | `m` | `xs` (32) · `s` (40) · `m` (56) · `l` (96) · `xl` (136), or a custom height in px (e.g. `72`) |
| `shape` | string | `round` | `round` (pill) or `square` (rounded corners) |
| `wide` | boolean | `false` | Use the full width of the row |
| `flex` | number | `1` | Share of the width in a row of buttons |
| `layout` | `inline` \| `stacked` | `inline` | Put the icon before or above the text |
| `entity` | string | | Entity ID, for a toggle or for options that follow the state |
| `active_state` | string \| list | domain default | The state, or states, that count as active |
| `active` | string | | A template that gives `true` while the button is active, in place of `active_state`. *Templatable* |
| `morph_on_active` | boolean | `false` | Change between round and square when active |
| `disabled_when` | list \| string | | Turns the button off: a list of conditions, as for the visibility of a card, or a template that gives `true` |
| `confirm` | `hold` \| `slide` | | Press and hold, or slide, in place of a tap |
| `confirm_direction` | `both` | only to turn on | With `confirm`: also ask for it when the entity is active |
| `confirm_hold_ms` | number | `800` | `hold`: how long to hold, in ms |
| `confirm_threshold` | number | `0.55` | `slide`: how much of the button the finger must pass, from 0 to 1 |
| `cycle` | array | | Each tap shows the next option: `{ label, icon, value, tap_action }`. Needs at least two |
| `cycle_attribute` / `cycle_delay` | string / number | state / `1500` | `cycle`: the attribute that holds `value`, and the time in ms before the action runs |
| `tap_action` | object | toggle (if entity) | Default tap action |
| `tap_action_map` | object | | A different action per state, for example `{ playing: {…}, default: {…} }` |

---

#### `materia-menu`

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/Suskerp/Materia/main/docs/images/card-menu-dark.png">
  <img src="https://raw.githubusercontent.com/Suskerp/Materia/main/docs/images/card-menu-light.png" width="432" alt="materia-menu">
</picture>

A button that opens a menu. Use it to pick an option of an `input_select`, `select` or `water_heater` entity, or for a list of actions. With `position: auto` (default) the menu opens upwards when there is no room below.

`menu_variant: expressive` gives the menu the Material 3 Expressive style. It has:

- a tertiary color and a shadow
- rounder corners
- icons at the end of each item
- a width that fits the content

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
| `mode` | `select` \| `list` | `select` | `select` picks an option of `entity`. `list` opens a menu of `items` |
| `entity` | string | | The entity that the menu shows and controls |
| `name` | string | friendly name | Name on the button. *Templatable*. `mode: list`: the name for a screen reader |
| `icon` | string | from the entity | Icon to show. *Templatable*. `mode: list`: three dots by default |
| `items` | array | | `mode: list`: the rows. A row is an entity, `{ entity, name, in_all }`, `{ type: divider }` for a line, or `{ type: all }` for "All off" and "All on" |
| `position` | string | `auto` | Where the menu opens: `auto`, `below` or `above` |
| `options` | array | from the entity | Menu options `{ label, value, icon, secondary }`. `secondary` is a line below the label. *Templatable* |
| `color` / `color_on` | string | | Background and text color of the button. *Templatable*. `mode: list`: `color` is the icon color, and `error` gives red |
| `substate` | string | | Text after the state. *Templatable* |
| `substate_entity` / `substate_attribute` | string | | The state or an attribute of this entity, in place of `substate` |
| `substate_separator` | string | `·` | Sign between the state and that text |
| `menu_variant` | `surface` \| `expressive` | `surface` | Style of the menu |
| `menu_color` / `menu_color_on` | string | tertiary | `expressive`: background and text color of the menu |
| `variant` | `default` \| `kiosk` | `default` | `mode: list`: a button of 48 px, or a round one of 44 px |
| `state_colors` | array | | Colors per state, `{ state, color, color_on }`, for the button and the menu. `state` can be a list. In the visual editor: **State colors** |

---

#### `materia-split-button`

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/Suskerp/Materia/main/docs/images/card-split-button-dark.png">
  <img src="https://raw.githubusercontent.com/Suskerp/Materia/main/docs/images/card-split-button-light.png" width="432" alt="materia-split-button">
</picture>

An [M3 Expressive split button](https://m3.material.io/components/split-button): two joined buttons. The first runs the main action. The second opens a menu with related actions. It rotates 180° when the menu opens, and its inner corner changes shape. There are five sizes and four color variants.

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
| `label` | string | | Label of the first button. *Templatable* |
| `subtitle` | string | | Second line below the label. *Templatable* |
| `icon` | string | icon of the entity, without a `label` | Icon of the first button. *Templatable* |
| `entity` | string | | Entity of the first button and, without `preset_entity`, of the menu |
| `tap_action` | object | `{ action: "more-info" }` | Action of the first button |
| `options` | array | | Menu options `{ icon, label, value, tap_action }`. `icon` is *templatable* |
| `preset_entity` | string | `entity` | Entity of the menu. The menu marks the option with a `value` equal to the state of this entity |
| `preset_attribute` | string | state | Attribute of `preset_entity` to compare with `value` |
| `attribute` | string | state | The same for `entity`, without a `preset_entity` |
| `variant` | string | `tonal` | `filled` · `tonal` · `elevated` · `outlined` |
| `size` | string | `s` | `xs` · `s` · `m` · `l` · `xl` |
| `menu_position` | string | `bottom-right` | Place of the menu: `bottom-right` · `bottom-left` · `top-right` · `top-left` |
| `wide` | boolean | `false` | The first button fills the row. The menu button keeps its size |
| `flex` | number | `1` | Share of the width in a row of buttons |
| `color` / `color_on` | string | variant colors | Background and text color. *Color picker / templatable* |
| `active_state` / `active` / `morph_on_active` | | | When the first button is active, as on `materia-button` |
| `aria_label` | string | label | Name of the first button for screen readers |

---

#### `materia-media`

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/Suskerp/Materia/main/docs/images/card-media-dark.png">
  <img src="https://raw.githubusercontent.com/Suskerp/Materia/main/docs/images/card-media-light.png" width="432" alt="materia-media">
</picture>

A card for the music or video that plays now. It shows:

- cover art
- a title
- a subtitle

All three accept templates.

```yaml
type: custom:materia-media
entity: media_player.living_room
fallback_image: /local/cover.jpg
art_size: 220
```

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `entity` | string | **required** | The media player. Inside a [`materia-art-scope`](#materia-art-scope), the default is its player |
| `variant` | `default` \| `player` | `default` | `player` is larger, and shows the name of the app |
| `name` | string | `media_title` | Title. *Templatable* |
| `subtitle` | string | artist / album | Secondary line. *Templatable* |
| `image` | string | `entity_picture` | Address (URL) of the cover art. *Templatable* |
| `fallback_image` | string | | Picture to show when there is no cover art |
| `show_art` | boolean | `true` | Show the cover art |
| `art_size` | number \| `auto` \| `fill` | `240` | Largest size of the cover art, in px. `auto` and `fill` follow the space in the card. With `variant: player` the default is `auto` |
| `art_max` | number | `420` | `art_size: auto` and `fill`: largest size, in px. `fill` has no limit by default |
| `live_logo` | boolean | `true` | `player`: show the complete logo of a radio station on a white background |
| `show_titles` | boolean | `true` | `player`: show the title and the subtitle |
| `scroll_title` | boolean | `true` | `player`: move a title that is too long. `false` cuts it |
| `show_app` | boolean | `true` | `player`: show the name of the app. In a `materia-art-scope` with a `materia-media-header` for the same player, the header shows it. Without this name, the title is in the middle below the cover art |
| `off_animation` | boolean | `true` | `player`: show a moving shape in place of the cover art while the player is off |
| `tap_action` | object | `{ action: "more-info" }` | Tap on the card. With `variant: player` the default is `none` |

---

#### `materia-media-progress`

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/Suskerp/Materia/main/docs/images/card-media-progress-dark.png">
  <img src="https://raw.githubusercontent.com/Suskerp/Materia/main/docs/images/card-media-progress-light.png" width="432" alt="materia-media-progress">
</picture>

A progress bar for media, in Material 3 Expressive style. A wave shows the part that has played, and a flat line shows the rest. The times are below the bar. Tap the bar to go to another position.

```yaml
type: custom:materia-media-progress
entity: media_player.living_room
```

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `entity` | string | **required** | The media player. Inside a [`materia-art-scope`](#materia-art-scope), the default is its player |
| `variant` | `default` \| `player` | `default` | `player`: drag the bar to go to another position |
| `live` | boolean | detected | Always show a stream without an end, such as a radio station |
| `show_times` | boolean | `true` | Show the played time and the total time |
| `seekable` | boolean | `true` | Tap to go to another position, when the player supports it. Not for a live stream. With `variant: player` and `false`, the bar shows only for a live stream |
| `color` | string | primary | Wave color. *Templatable* |

---

## Features

### Typography

Materia uses the font of Home Assistant by default. So a dashboard also works without internet access, and it does not load fonts from other servers.

Three other fonts are optional:

- Figtree
- Outfit
- Fraunces

To use them, do one of these:

- Set `window.MATERIA_LOAD_REMOTE_FONTS = true` before the Materia resource loads.
- Provide the fonts locally through your theme.

`--materia-font-display` sets the font for large text.

### Visual editor

Every card has a visual editor. It has three sections that you can open and close: **Content**, **Appearance** and **Actions**. You set most options with:

- an icon picker with search
- a color picker with the colors of your theme, or a color of your own
- the pickers of Home Assistant, for example for entities

A field that accepts a template has a `</>` button. It switches between the simple control and a template editor. A field that already has a `{{ … }}` template opens in the template editor.

### Jinja2 template support

These options accept Jinja templates:

- `name` and `subtitle`
- `icon`
- `color` and `color_on`
- `state_display`, on badges and pills
- every other option marked *Templatable* in the tables above

Home Assistant evaluates the template and sends each new result to the card.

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

`materia-card` has an active state and colors for each type of entity (domain):

| Domain | Active state | Controls and colors |
|--------|--------------|--------|
| `light` | `on` | brightness slider when dimmable, `light` colors |
| `cover` | `open` | position slider, buttons for up, stop and down, `device` colors |
| `switch`, `fan`, `input_boolean` | `on` | `device` colors |
| `lock` | `locked` / `locking` | lock icon that follows the state, `device` colors |
| `vacuum` | `cleaning` | `device` colors |
| `climate` | `heat` | `climate-heat` colors |
| `media_player` | `playing` | `device` colors |
| `scene` | *(never)* | tonal style |
| `alarm_control_panel` | `armed_away` | `error` colors |
| *anything else* | `on` | `device` colors |

To change this, set `active_state`, `color` and `color_on`.

### Action handler

Every card you can tap supports these actions for `tap_action`. [`materia-badge`](#materia-badge) also supports them for `double_tap_action`:

- `toggle`: turns the entity on or off
- `perform-action` (or the older `call-service`): runs a Home Assistant action, with `data` and an optional `target`
- `navigate`: opens another page. The card gets a chevron
- `materia-panel`: opens a panel. The card gets a chevron
  - `panel`: the ID of a panel in the `materia-panel-host` around the card
  - `card` or `cards`: the content of a bottom sheet, instead of `panel`
  - `heading` and `actions` (optional): the title and the buttons at the top of the bottom sheet
  - `size` (optional): `large` gives more room, for a map or 3D view. `fullscreen` is for long or complex content, such as a weekly schedule. Below 840 px it fills the screen and has a close button at the top. On a larger screen it is a dialog. A panel that opens from it is on top of it, and closes back to it
- `more-info`: opens the more-info dialog of the entity
- `fire-dom-event`: sends an `ll-custom` DOM event with the configuration, for example for browser_mod pop-ups
- `none`: does nothing

`toggle` and `more-info` use the entity of the row, tile, alert or rule that has the action. Without one, they use the entity of the card.

## Example Dashboard

[docs/examples/dashboard.yaml](docs/examples/dashboard.yaml) is a complete dashboard with
generic names. It uses every Materia card and no other custom cards.

| View | Shows |
|---|---|
| Home | Alerts, badges, favorites, weather, tiles that open other pages |
| Lighting | Rooms that unfold, scenes, moods |
| Shutters | All at once, or one by one |
| Climate | Thermostat panel, dehumidifier, weekly schedule |
| Music | Player with volume and stations, a second zone |
| Security | Alarm, doorbell, lock, gate |
| Weather | Conditions, warnings, forecasts, metrics |
| Energy and car | Solar and charging, car readings with history |
| Vacuum | Status, controls, modes, rooms, map |
| Automations | Switches that unfold to show their settings |
| Tablet | Three-column overview for a wall tablet |

To try it:

1. Add an empty dashboard with the URL `materia-example`. The links between the pages use it.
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
