# Card catalog and selection guide

Start with the recommended cards below. Use a specialized card only when you need what
it adds.

## Recommended starting set

| Need | Start with | Choose something else when… |
|---|---|---|
| Entity, navigation, or simple action | `materia-card` | You need a safety gesture (`materia-button` with `confirm`) or a dedicated slider (`materia-level`). |
| Room overview | `materia-card` with `cards` | The page already supplies navigation and only needs a plain list. |
| Compact sensor summary | `materia-glance-tile`, variant `plain` | A gauge or history gives useful information, not only decoration. |
| On/off row | `materia-switch` | `materia-card` does not fit the page. Do not replace it only for variety. |
| Media summary | `materia-media` | You want to seek (go to another position): add `materia-media-progress`. For a full player, use the media cards below. |
| Weather overview | `materia-card` with `variant: weather` | The page needs a hero, forecast strip, or one detailed metric. |
| Temperature or humidity control | `materia-climate-panel` | You only want to show a value or open a page: use `materia-card`. |
| An action with consequences | `materia-button` with `confirm: hold` | The confirmation of Home Assistant itself is enough for the risk. |

## Specialized families

- **Weather:** do not use all of these on one page.
  - `materia-card` with `variant: weather`: the normal overview
  - `weather-hero`: the main element of a page
  - `forecast-daily` and `forecast-hourly`: the forecast
  - `weather-metric`: one value in detail
  - `weather-tile`: a compact tilted tile
- **Glance:** start with `plain`, `percent` or `detail`. Use a gauge or a history variant
  only when its scale or history answers a real question. A history variant asks Home
  Assistant for the history, and does that again from time to time.
  - `zones`: divides the range into named parts. The limits are numbers or entities, for
    example for a tank, or a battery with a charge limit.
  - `scale`: shows a position between reference marks.
  - `forecast`: draws a bar per hour from a forecast attribute, for example solar
    production or electricity prices. It also shows the measured values. For a weather
    entity, it draws the coming hours, and `compare_entity` names the best hour.
    `show_y_axis: false` hides the values at the side, and `show_x_axis: false` the hours.
  - `auto_unit`, on `energy`, `detail` and `forecast`: switches between Wh and kWh, or W
    and kW, by the size of the number.
- **Scheduling:**
  - `materia-weekly-scheduler`: a week of periods per group of devices. The card stores
    the presets.
  - `materia-schedule`: one-time moments and Scheduler entries. `presentation: manager`
    manages the entries, and `inline` is a compact picker for one moment. `sheet` and the
    options for services are for advanced use, not for a normal dashboard.
- **Humidity:** `materia-climate-panel` also works for humidifiers and dehumidifiers. The limits, the step size and the modes come from the entity. Set
  another humidity sensor only when the entity has no `current_humidity`.

## Expressive media family

These cards are the parts of an M3 Expressive player. Stack them, or put them in
`materia-panel-host` to give them the colors of the cover art.

- **Controls:** each part reads the `controls` attribute (a list) of the player. Without
  it, the part reads `supported_features`.
- **Volume:** in steps from 0 to 99. The value comes from `volume_steps`, or else from
  `volume_level` × 99. The `limit` attribute sets the maximum.

Some players use other attribute names. Set those names with `attributes:`, on a media card
or on the `materia-panel-host` around it. A name on the card itself has priority. Use
`false` to ignore an attribute. `steps` sets the volume scale for a player without a step
attribute, for example 100 for percent. Defaults:

```yaml
attributes:
  volume_steps: volume_steps
  limit: limit
  controls: controls
  live: live
  transition: transition   # turning_on / turning_off
  input: input
  steps: 99
```

| Part | Type | Role |
|---|---|---|
| Container | `materia-panel-host` | Opens panels, and gives the cards inside it the colors of the cover art. |
| Media art | `materia-media`, `variant: player` | Cover, title, artist · album, app chip. |
| Progress | `materia-media-progress`, `variant: player` | Wave up to the position, handle, drag to seek, LIVE chip. |
| Transport | `materia-button-group`, `group: transport` | Previous, play or pause, next. |
| Toolbar | `materia-button-group`, `group: toolbar` | Shuffle, repeat, volume, custom buttons. |
| Header | `materia-media-header` | Source, input, app · zone, stations + volume ring. |
| Volume | `materia-volume` | One player's volume: knob, arc or tap-first bar. |
| Tiles | `materia-tile-grid` | Square image tiles (`items`, `tile: logo` or `cover`, `tile_background`); the `active` one gets a ring. |

**Set the entity once.** Inside a `materia-panel-host`, a media card without an `entity`
uses the player of the container, also inside a stack.

**Volume.** The following open the panel `volume` of the host around them, or the volume of
the player in a bottom sheet when there is no such panel:

- the volume ring
- the volume button of the toolbar
- the ring in the header

So the volume button of a `group: toolbar` works without extra options.

**Panels.** A panel is `{ heading, actions, card }` or `{ heading, actions, cards }`, under
`panels:` of a `materia-panel-host`. A panel opens:

- with `mode: inline`, in the place of the cards
- with `mode: sheet`, in a bottom sheet

Any button, chip or tile opens a panel with
`tap_action: { action: materia-panel, panel: <id> }`.

**Zones.** Use one `materia-volume` card per zone, in horizontal `materia-tabs` or in a row of a
`materia-stack`. A `materia-switch` in the `actions:` of the panel can link the zones.

A complete phone player is in the
[example dashboard](examples/dashboard.yaml).

### materia-panel-host

A container with panels. It also gives the cards inside it the colors of an image: the
picture of `entity`, or `image`. It sets:

- the `--md-sys-color-*` tokens
- the custom colors of the theme, tuned to the main color of the image
- the color of a device that is on
- the primary and text colors of Home Assistant

The browser calculates the colors, with the material-color-utilities of the theme and the
`material_you_*` helpers. The helpers of the user have priority over the global helpers.

A phone player:

```yaml
type: custom:materia-panel-host
entity: media_player.living_room
background: true
mode: sheet
panels:
  volume:
    heading: Volume
    actions:
      - { type: custom:materia-switch, entity: input_boolean.link_zones, name: Link zones }
    cards:
      - type: custom:materia-tabs
        vertical: false
        items:
          - { label: Living room, cards: [ { type: custom:materia-volume, entity: media_player.living_room } ] }
          - { label: Kitchen, cards: [ { type: custom:materia-volume, entity: media_player.kitchen } ] }
cards:
  - type: custom:materia-media-header
    stations: [ { name: Station one, image: /local/stations/one.png, action: script.station_one } ]
  - { type: custom:materia-media, variant: player }
  - { type: custom:materia-media-progress, variant: player }
  - { type: custom:materia-button-group, group: transport }
  - { type: custom:materia-button-group, group: toolbar }
```

### materia-media — `variant: player`

```yaml
type: custom:materia-media
entity: media_player.living_room
variant: player
art_size: auto      # auto | fill | a number in px
art_max: 420        # largest auto / fill size (or --materia-art-max)
show_app: true      # app chip, never when it repeats the title or source
show_titles: true   # false: art only
live_logo: true     # live radio: logo on white, contained
```

`art_size: auto` fits the cover art to the space of the player, between 136 px and
`art_max`. The header, the transport buttons and the toolbar then stay visible.

- The card measures the `materia-panel-host` around it, or itself without a player around it.
- It compares this with the nearest container that cuts it off, for example a slide of a
  swipe card, or the view.
- It uses the height of the screen only when the player is the main content of the view.
- Lower in a long column, the cover art fills the width, up to `art_max`.

`auto` and `fill` also work on the default variant. A number is still a size in px.

### materia-media-progress — `variant: player`

```yaml
type: custom:materia-media-progress
entity: media_player.living_room
variant: player
```

A wave shows the part that has played. After it come a handle, a flat line and an end dot.
The wave is flat during a pause.

- **Another position:** drag or tap. This works only when `seek` is one of the controls
  and `seekable` is not `false`.
- **Live stream:** the wave has the full width, with a LIVE chip and no handle. A stream is
  live with the `live` attribute, with `live: true`, or when it plays on after it
  reaches its end.
- **Hidden:** when the player is off, or when there is no position and no live stream.

### materia-button-group — media groups

`group: transport` is an M3 Expressive *standard* group with previous, play or pause, and
next.

- The button you tap becomes wider, and the buttons next to it become narrower.
- Play is larger. It is round during a pause and more square while the player plays.
- Play uses `tertiary-container`. Previous and next use `primary-container`.
- A radio without previous and next shows only play.
- The group is hidden while the player is off.
- The default height is 88 px. `size: m | l | xl` changes it.

```yaml
type: custom:materia-button-group
group: transport
entity: media_player.living_room
```

`group: toolbar` is a *connected* group on its own container (the M3 Expressive toolbar).

- `buttons` is `[shuffle, repeat, volume]` by default.
- Shuffle and repeat show only when the player supports them. Repeat goes from off to all
  to one.
- When only the volume button is left, it shows "Volume NN" and is as wide as play.
- `{ type: volume, style: ring }` shows the volume ring.
- Your own button runs its `tap_action`, or opens `card:`. This opens in the panel
  `panel:`, otherwise in a bottom sheet.
- `align: start` puts the toolbar on the left.

```yaml
type: custom:materia-button-group
group: toolbar
entity: media_player.living_room
buttons:
  - shuffle
  - repeat
  - volume
  - { icon: mdi:power, tap_action: { action: toggle } }
```

### materia-media-header

```yaml
type: custom:materia-media-header
entity: media_player.living_room
zone_name: Living room         # default: the friendly name
stations_label: Radio          # default: the translated "Stations"
stations: [ { name: Station one, image: /local/stations/one.png, action: script.station_one } ]
source_menu: true              # the source button opens a menu instead of cycling
# show_source: false / show_volume: false
```

The source button goes to the next source of `source_list`. With `source_menu: true` it
opens a menu with all sources. The stations button and the volume ring are joined.

### materia-volume

The volume of one player. The heading, the zones and the link between zones belong to the
panel around it.

```yaml
type: custom:materia-volume
entity: media_player.living_room
style: knob          # knob | arc | tap
column: false        # tap: a narrow column with the zone name on top, for a row of zones
```

- **Knob:** turns freely, with 24 steps per turn. After a fast swipe it keeps turning for a
  moment. The thin outer arc shows the volume that the player reports.
- **Arc:** a 270° dial with ticks.
- **Tap (tablets):** a level bar with a large number.
  - A tap moves at most 5 steps toward the spot.
  - Press and hold − or + to repeat.

Every style shows the maximum from the `limit` attribute in the error color.

### materia-tile-grid

```yaml
type: custom:materia-tile-grid
entity: media_player.living_room     # rings the tile that plays now
columns: 3                            # default: as many as fit
tile: logo                            # logo (on tile_background, default white) | cover
items:
  - name: Station one
    image: /local/stations/one.png
    match: [Station one]                  # default: the name, against album / title / channel
    tap_action: { action: perform-action, perform_action: script.station_one }
  - { name: Station two, image: /local/stations/two.png, action: script.station_two, data: {} }
```

In a bottom sheet, a tap runs the action and closes the bottom sheet.

## Deprecation policy

Existing cards and their YAML keep working when Materia adds a better way. A deprecated
card:

1. keeps working for at least two minor releases
2. is called "legacy" in this guide and in the card picker
3. gets security and compatibility fixes, but no new variants
4. gets a documented replacement before Materia removes it

There is no plan to remove a card at this moment. With this policy, no dashboard stops
working without a warning.

## Configuration principle

A visual editor shows the default values, but it does not write them to the YAML. It writes
only what the user sets. So a later change of a default does not change those choices.
Advanced options, such as service names, raw
objects and entity settings, must stay closed until the user opens them.
