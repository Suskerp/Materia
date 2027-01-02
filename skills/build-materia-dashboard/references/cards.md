# What every Materia card is for

Types are written as `custom:materia-…`. Option tables are in the README of
https://github.com/Suskerp/Materia. Cards without a table there are in
`options.md`, next to this file.

**Contents:** [Devices and rooms](#devices-and-rooms) ·
[Choosing](#choosing) · [Acting](#acting) · [Readings](#readings) ·
[Attention and status](#attention-and-status) · [Climate](#climate) ·
[Schedules](#schedules) · [Weather](#weather) · [Media](#media) ·
[Security](#security) · [Vacuum](#vacuum) · [Layout](#layout) ·
[Old names](#old-names)

## Devices and rooms

| Card | Role | Use something else when |
|---|---|---|
| `materia-card` | One device, scene or link to a page. Finds the controls and colours by itself. `variant: energy`: what powers the home, and power from or to the grid | It is one value of a choice: `materia-button-group` |
| `materia-card` with `cards` | A room entity that unfolds its devices | There is only one device: leave out `cards` |
| `materia-switch` | A row with a switch. Use several for a list | The device also has a level: `materia-card` or `materia-level` |
| `materia-expander` | A row that folds open to show its settings, with or without a switch | The settings are always needed: put them on the page |
| `materia-level` | A slider row for a dimmer, volume or number | It is a light tile: `materia-card` with `show_slider` |

## Choosing

| Card | Role | Use something else when |
|---|---|---|
| `materia-button-group` | Pick one of 2 to 5, always visible | More options than fit in a row, or long names: `materia-menu` |
| `materia-menu` | Pick one of many, or a menu of switches | The options fit in one row: keep them in sight |
| `materia-chips` | Filters, one or several at once, wrapping | It is a single choice with a few options |
| `materia-cards` | Selectable tiles with icons, such as rooms to clean | Text alone is enough: `materia-chips` |
| `materia-bar-select` | An ordered level, such as fan speed | The options have no order |
| `materia-select-hero` | A choice whose current option is the subject of the page | It is one setting among others |
| `materia-time-input` | A time, a date or both, in an `input_datetime` | It has to repeat: a schedule card |

## Acting

| Card | Role | Use something else when |
|---|---|---|
| `materia-button` | One action | It shows a device state: `materia-card` |
| `materia-split-button` | A main action with a menu of related ones | The actions are equal: a button group with `group: standard` |

## Readings

| Card | Role | Use something else when |
|---|---|---|
| `materia-glance-tile` | One sensor. `variant` says how it is drawn, see below | Several values must be compared |
| `materia-bars` | Values on one shared scale, with a status line | The units differ: `materia-list` |
| `materia-list` | Plain rows of readings or text | One value matters most: a tile or hero |
| `materia-hero` | The one state a page is about, large | It is not the subject of the page |
| `materia-clock` | An analog clock, for a wall screen | |

`materia-glance-tile` variants:

| Question | Variant |
|---|---|
| What is it now? | `plain` (default choice), `percent`, `upright` (battery, temperature), `binary` |
| Is it a good value within a range? | `bar`, `scale`, `ladder`, `ring`, `fill`, `zones` |
| How did it change? | `spark` (small line), `weekbars` (small bars). With axes, or to compare sensors: `lines`, `columns` |
| When was it on? | `timeline`, for any entity |
| What is it made of? | `ring` or `bar` with more than one of `entities`, `stacked: true` in `columns` for the parts over time |
| What is coming? | `forecast` |
| Several facts about one subject | `detail`, `progress_summary` |

The looks over time share `entities`, `from`, `until`, `whole` and `bar`. Put sensors of the same quantity in one chart. A meter needs the state class `total_increasing`, or `total` with `last_reset`. Two different quantities need two tiles.

A status that nobody operates, such as a pump that runs: choose by the space there is.

- Two rows high: `variant: binary` with `neutral: true`. A colored tile looks like a control that is on.
- One row high: `materia-card`, with the card color as `color` and the text color as `color_on`.
- The same card for the answer to a question, such as "Is this a good time to air?": a templated `name` and `icon`, and a `materia-panel` action for the details.

Two to six of them that belong together are one group. Three tiles: the last one takes the full width.

```yaml
type: custom:materia-stack
joined: true
columns: 2
cards:            # two or four
  - { type: custom:materia-glance-tile, variant: binary, neutral: true, entity: binary_sensor.circuit_pump }
  - { type: custom:materia-glance-tile, variant: binary, neutral: true, entity: binary_sensor.compressor }
```

`power` counts up to 3000 W unless `max` is set. Tiles that are compared need
the same `max`. A gauge needs a real minimum and maximum. A history variant asks the recorder
for data, so use a few per page. `forecast` takes `actual_entity` (what was
measured). The values at the side and the hours show by default: hide them with
`show_y_axis: false` and `show_x_axis: false`.
With a weather entity, `forecast` shows the coming hours of `forecast_key`.
`compare_entity` names the best hour, such as the hour to open a window
(`forecast_key: dew_point`, and a sensor for the dew point of the room).
`auto_unit` on `energy`, `detail` and `forecast` writes small amounts in Wh and
large ones in kWh, and the same for W and kW.

## Attention and status

| Card | Role | Use something else when |
|---|---|---|
| `materia-attention` | Problems, only while they last, most urgent first. Has quick actions and "Later" | The information is always there: a reading |
| `materia-badge` | State or link in the badge row of a view | It belongs in a section |

## Climate

| Card | Role | Use something else when |
|---|---|---|
| `materia-climate` | One thermostat on the home page: the target with minus and plus, and a tap opens the climate page | It needs modes or other settings: `materia-climate-panel` |
| `materia-climate-panel` | A thermostat or humidifier with a slider and its modes. Other settings are cards below it in a joined `materia-stack` | It only shows a value or opens a page: `materia-card` |

## Schedules

| Card | Role |
|---|---|
| `materia-weekly-scheduler` | A week of periods, for heating, lights or anything else |
| `materia-schedule` | A one-time moment or window, or managing entries of the Scheduler component, which must be installed. The `datetime` variant works without it |

## Weather

Use `materia-card` with `variant: weather` on the home page and the others on a weather page.
Do not put all of them on one page.

| Card | Role |
|---|---|
| `materia-card` with `variant: weather` | Current weather in one row, with a warning if there is one |
| `materia-weather-hero` | Current weather, large |
| `materia-forecast-hourly`, `materia-forecast-daily` | The coming hours and days |
| `materia-weather-metric` | One detail: wind, UV, pollen, sun and more |
| `materia-alerts` | Weather warnings. Hidden when there are none |
| `materia-weather-tile` | A large tilted tile, to put beside or below a clock |

## Media

Put the parts in one `materia-panel-host` with the player as its `entity`. Inside it, they
take the player and the colours of the cover.

| Card | Role |
|---|---|
| `materia-panel-host` | Container: colours from the cover, and panels |
| `materia-media-header` | Source, power, stations and volume |
| `materia-media` | What is playing. `variant: player` for the large one |
| `materia-media-progress` | Position in the track |
| `materia-button-group` with `group: standard` | Play and skip, or shuffle, repeat and volume: one button for each. `bar: true` puts them on a bar |
| `materia-volume` | Volume: `style` is `knob`, `arc` or `tap`. `tap` is easiest on a wall screen |
| `materia-tile-grid` | Pictures to tap, such as radio stations |

## Security

| Card | Role |
|---|---|
| `materia-alarm` | Alarm panel: hold to arm, with zones |
| `materia-lock` | The state of a lock, with a slide or a hold to change it. No `materia-hero` above it |

For a doorbell, use `materia-hero` with `variant: plain` in a pop-up.

## Vacuum

`materia-hero` with a vacuum as its entity shows room, progress, battery, faults and
maintenance, and the buttons to pause, stop and dock while it works. Put the start button in
its `cards`. Add
`materia-cards` for rooms and `materia-bar-select` for suction or water.

## Layout

| Card | Role | Use something else when |
|---|---|---|
| `materia-heading` | A section title (`title`) or a smaller one inside a card (`subtitle`) | |
| `materia-tabs` | Pages about the same subject, or one place with several cards, such as volume per zone. Keeps the height of the tallest | A tab holds something very tall: put that in a pop-up |
| `materia-stack` | A row, column or grid (`columns`) of cards inside a pop-up or tab. With `joined: true`: a few devices and their row that belong together | It is a page section: put the cards in the section |
| `materia-panel-host` | Buttons that share named pop-ups, or cards with the colours of an image | One card opens one pop-up: `tap_action` with `cards` |
| `materia-spacer` | An exact gap | The gap repairs a wrong layout |

## Old names

Replace these when you see them; do not use them in new pages.

| Old | Now |
|---|---|
| `materia-icon-row` | `materia-button-group` with `group: standard` |
| `materia-carousel` | `materia-cards` with `carousel: true` |
| `materia-weather-glance`, `materia-weather` | `materia-card` with `variant: weather` |
| `materia-humidifier` | `materia-climate-panel`, or `materia-card` to open a page |
| `materia-switcher` | `materia-tabs` with `vertical: false` |
| `materia-pill` | `materia-card` |
| `materia-art-scope` | `materia-panel-host` with `entity` and `background: true` |
| `materia-toggle-chip` | `materia-switch`, also in the title of a pop-up |
| `materia-checkbox` | `materia-switch`, or `materia-chips` with `multi_select` |
| `materia-volume-ring`, `materia-media-source` | `materia-media-header` |
| `materia-climate-scheduler` | `materia-weekly-scheduler` |
