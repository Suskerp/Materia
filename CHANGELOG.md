# Changelog

This file lists all important changes to Materia. Versions follow
[semver](https://semver.org). The version is in `package.json`, and the build writes it into
the bundle. Each release has a git tag `vX.Y.Z` and a GitHub release with the text of its
section below. The Home Assistant Marketplace shows that text as the release notes.

Every section starts with **Breaking changes**: what you must change in an existing
dashboard, or "None".

## 1.0.0-beta.33 — 2027-01-02

### Breaking changes

- `materia-panel-host`: `live` is removed. Materia recognizes a radio station by itself. For an amplifier that plays the music of another player, set that player in `live_entity`.

### Added

- `materia-panel-host`: `live_entity`, the media player that sends the music, and `live_sources`, the sources where that counts.
- `materia-climate` is back, with the same options as before. Beta 25 removed it, but `materia-climate-panel` does not replace its large number and its tap to another page.

### Changed

- `materia-hero`: a warning below the card has the warning color again, and its "Reset" button has a clear contrast.

### Fixed

- `materia-lock`, `materia-alarm`: with `gesture: hold`, the button changes its shape while you press it, as the other buttons do.
- `materia-split-button`, `materia-media` and `materia-media-progress`: the text uses the same font as the other cards. Before, it used the font of the theme.

## 1.0.0-beta.32 — 2027-01-02

### Breaking changes

None.

### Fixed

- `materia-panel` with `size: fullscreen`: a map did not fit on a low phone screen when its buttons went to a second row, and the page scrolled. It fits now.
- A Materia card in a pop-up of Browser Mod has no strip in another color around it. The card has the surface of the pop-up, as in a `materia-panel`.
- `materia-glance-tile`: the `upright` variant had another text size, weight and position than the `percent` variant. Temperature, humidity and battery tiles beside each other now look the same. The `plain` variant has the same text style.
- In a `materia-stack` with `joined: true`, these cards kept large corners on all sides. Their corners now follow their place in the group:
  - `materia-bar-select`
  - `materia-bars`
  - `materia-forecast-hourly`
  - `materia-list`
  - `materia-select-hero` with `variant: sidekick`
  - `materia-tile-grid`
  - `materia-volume`
  - `materia-weather-metric`

## 1.0.0-beta.31 — 2027-01-02

### Breaking changes

None.

### Fixed

- `materia-select-hero` with `variant: sidekick`: the card has the same background as the cards around it. Before, it had its own shade of grey.

## 1.0.0-beta.30 — 2027-01-02

### Breaking changes

None.

### Changed

- `materia-hero`: the level of a battery has a flat top. Other levels keep the wave.
- `materia-panel` with `size: fullscreen`: a map or a picture from another maker becomes smaller until it fits. Before, the panel scrolled.
- `materia-stack`: the editor names the arrangements **Vertical**, **Horizontal** and **Grid**. Before, the first two were **Column** and **Row**.

### Fixed

- `visibility` and `disabled_when` follow an option that you choose in a `materia-menu` immediately. Before, they waited until the device reported the option, which can take 10 seconds.
- `materia-menu` shows the real option again when Home Assistant refuses the action.
- `materia-glance-tile` in a joined `materia-stack`: `detail` and `progress_summary` have the corners of their place in the group.
- `materia-glance-tile` with `variant: zones`: the empty part is visible in a light theme.
- `materia-split-button`: the text in the menu has the same weight and letter spacing as in the other menus.

## 1.0.0-beta.29 — 2027-01-02

### Breaking changes

None.

### Added

- `materia-level`: `high_entity` shows a range with two handles. `low_label` and `high_label` are the names of the two values.

### Changed

- `materia-glance-tile` with `variant: forecast` and `actual_entity` shows the names of the shades below the bars.
- `materia-hero` shows a chevron when a tap on the card opens a page or a panel.

### Fixed

- The empty part of a slider, a bar and a ring is now visible in a light theme. Before, it had almost the color of the card.
- `materia-switch`: the row has the same color when the switch is on and off. The switch shows the state.
- A press on a button inside a card no longer changes the color and the corners of the whole card. An example is the button to hold on a doorbell. This applies to:
  - `materia-hero`
  - `materia-lock`
  - `materia-select-hero`
  - `materia-card`
- `materia-glance-tile` with `variant: forecast` and a `tap_action`: the measured value has the same size as the forecast again.

## 1.0.0-beta.28 — 2027-01-02

### Breaking changes

- Materia removes `materia-room`. Use `materia-card` with the same options: change only the type of the card. `cards` and `columns` are now options of `materia-card`.

### Changed

- `materia-weekly-scheduler`: the message with **Undo** stays above the buttons at the bottom of the card, and no longer covers them.
- `materia-weekly-scheduler` and `materia-button-group` of size `s`: the corners of a button move in one direction on selection. Before, they first became sharper and then round.

## 1.0.0-beta.27 — 2027-01-02

### Breaking changes

- Materia removes these fonts and CSS variables:
  - the font Outfit
  - the font Fraunces
  - the CSS variable `--materia-font-display`
  - the CSS variable `--materia-font-accent`
- Large numbers and headings now use Figtree.

### Changed

- The README explains how to store Figtree on Home Assistant.
- `materia-climate-panel`: the icon and the text of a hold start at the same place as in the rows around it.

## 1.0.0-beta.26 — 2027-01-02

### Breaking changes

None.

### Changed

- `materia-select-hero` with `variant: sidekick`: when no option has a `secondary`, the card shows only the name and the buttons. The large text repeated the selected button.
- `materia-switch`, `materia-expander` and `materia-level`: the icon and the text start at the same place as in `materia-card` and `materia-menu`, so the cards in a joined stack line up. A switch and a small expander are now 56 px high.
- `materia-level`: a value in parts of a minute shows minutes and seconds, such as 2:30.
- Small gray text has more contrast.
- The small buttons in `materia-card` and `materia-room`, and the buttons of `materia-bar-select`, have a touch target of 48 px.
- The corners of several cards are on the Material scale: `materia-list`, `materia-bar-select`, `materia-forecast-hourly`, `materia-forecast-daily`, `materia-media`, `materia-badge`, `materia-alarm`, `materia-schedule` and the heroes.

### Added

- The keyboard reaches the tap of `materia-hero`, `materia-lock`, `materia-room`, `materia-list`, `materia-heading`, `materia-badge`, `materia-media` and the name in `materia-climate-panel`. A screen reader calls them a button.
- `materia-card` and `materia-room` with a slider: the arrow keys set the level, and Enter does the tap.
- `materia-stack` and `materia-menu`: `disabled_when`.
- `materia-hero`: `name` and `icon` can be a template.

## 1.0.0-beta.25 — 2027-01-02

### Breaking changes

- `materia-weather` is removed. Use `materia-card` with `variant: weather`.
- `materia-climate` and `materia-humidifier` are removed. Use `materia-climate-panel`. For a card that only opens a page, use `materia-card`. These options have no replacement: `outdoor_temp_entity`, `tap_action`, and `show_modes` for a humidifier.
- `materia-switcher` is removed. Use `materia-tabs` with `vertical: false`. In each item, `name` becomes `label`, `value` becomes `count`, and `card` can stay. The tabs keep the last choice until the browser session ends.
- `materia-pill` is removed. Use `materia-card`. In place of `ranges`, use a template in `subtitle`.
- `materia-toggle-chip` is removed. Use `materia-switch`. In place of `label_on` and `label_off`, use a template in `name`.
- `materia-checkbox` is removed. Use `materia-switch`. For `checked_entity`, use `materia-chips` with `multi_select`.
- `materia-volume-ring` and `materia-media-source` are removed as cards. Use `materia-media-header`, which still has both buttons.
- `materia-art-scope` is removed. Use `materia-panel-host` with the same `entity` and with `background: true`. When the only card inside is a `materia-panel-host`, join the two. `panel_timeout` becomes `timeout`. The default is now 30 seconds. In place of `layout: row` and `layout: grid`, use a `materia-stack` inside. `layout: kiosk` and `fill` keep their names.

### Added

- `materia-panel-host`: the cards inside can take their colors from an image. Set an `entity` with a picture, such as a media player, person or camera, or set an `image`.
- `materia-panel-host`: the custom colors of the theme, such as the yellow of a light, also move to the color of the image.
- `materia-panel-host`: `background`, `padding`, `live` and `attributes`, from `materia-art-scope`.
- `materia-switch`: `name` can be a template.
- `materia-switch`: in the `actions` of a panel, the card shows only its name and the switch.

### Changed

- In a media player with the colors of the cover, the color of a device that is on also comes from the cover. Before, cards such as chips and button groups kept the color of the theme.
- The kiosk layout is hidden until it is ready. The editors and the README do not show it. A dashboard that uses it keeps it.

### Fixed

- A pop-up from a media player with the colors of the cover: the cards in the pop-up also take those colors.
- `materia-volume`: the mute button and the empty part of the track are visible on a card with the filled style.

## 1.0.0-beta.24 — 2027-01-02

### Breaking changes

None.

### Changed

- `materia-card`: in the editor, the variant is now a dropdown.

### Fixed

- `materia-button`: during a hold, the button changes its shape once when you press and once when you let go. Before, it changed its shape several times.
- `materia-lock`: the handle of the slider keeps its size while the lock moves.

## 1.0.0-beta.23 — 2027-01-02

### Breaking changes

- `materia-weather-glance` is removed. Use `materia-card` with `variant: weather`. All other options stay the same.
- `materia-climate-panel`: `sections`, `section_mode` and `reserve_height` are removed. Put the cards for other settings below it, in a `materia-stack` with `joined: true`.
- `materia-carousel` is removed. Use `materia-cards` with `carousel: true`. The old option `wrap` is also removed.
- `materia-icon-row` is removed. Use `materia-button-group` with `group: standard`.
- `materia-menu`: the menu has a color of its own by default. For a menu with the color of a surface, set `menu_variant: standard`.
- `materia-hero` shows the battery of a vacuum in place of the percentage of the progress.

### Added

- `materia-card`: `variant: weather`, the weather in one row.
- `materia-hero`: `level_entity` and `level_low`. The shape behind the icon fills up with the level of a battery or a tank, and a low level is red. A vacuum shows its battery in this way without an option.
- `materia-menu`: the keyboard opens the menu and goes through its options.

### Changed

- `materia-menu`: the menu floats above the cards, with a shadow and the width of its options.
- `materia-lock`: the arrow on the slider turns around in one movement when the lock opens or closes.

### Fixed

- `materia-menu`: a long menu stays on the screen and scrolls.
- `materia-hero`: with `variant: plain`, the parts in the card were as dark as the page in a dark theme. The line of the countdown now has a dot at its end.
- `materia-button`, `materia-lock`: a completed hold stays full for a moment and then fades out. Before, it ran back, as if you let go too early.
- `materia-button`, `materia-lock`: pressing and holding no longer opens the context menu of the browser.
- `materia-glance-tile`: the `detail` look no longer gets higher when you tap a day.

## 1.0.0-beta.22 — 2027-01-02

### Breaking changes

- `materia-doorbell` is removed. Use `materia-hero` with `variant: plain`, `countdown` and two `materia-button` cards. The README has an example.
- `materia-lock` has a new layout with the state and the name at the top. Remove a `materia-hero` above it.
- `materia-lock`: `shape` is removed. Use `size` to choose a compact or a large card.
- `materia-lock`: the default colors are now `primary-container` while unlocked and `secondary-container` while locked.

### Added

- `materia-lock`: `size`, `name` and `secondary`.
- `materia-hero`: `variant: plain`, with the color of a card and a separate part for each card inside.
- `materia-hero`: `countdown`, a line and the seconds that are left since the entity changed.
- `materia-button`: `shape: cookie`, a large shape for the main action of a page. With `turn`, it turns slowly.
- `materia-stack`, `materia-hero`: the editor has a field for the `visibility` of each card inside.
- Conditions can use a location or a time, as in Home Assistant.

### Changed

- `materia-lock`: a tap on the state opens the details. Before, only a tap on the shape did.
- `materia-lock`, `materia-alarm`: the text on the slider is centered in the free part of the track.

## 1.0.0-beta.21 — 2027-01-02

### Breaking changes

- `materia-vacuum-hero` is removed. Use `materia-hero` with the vacuum as `entity`. Options that change:
  - `alerts` with `severity: info` become a row below the card.
  - `working_color` and `working_color_on` are now `active_color` and `active_color_on`.
  - `docked_label` and `drying_label` are removed. Use `title` or `secondary`.
  - `variant`, `burst` and `alert_tints_hero` are removed.
- `materia-hero` has a new layout. `variant`, `burst`, `caption` and `alert_tints_hero` are removed. Use `size` for a large card, and `severity: warning` for an alert that does not color the whole card.
- `materia-hero` shows buttons for a vacuum. Remove your own buttons for pause, stop and dock, or set `show_controls: false`.

### Added

- `materia-hero`: `size`, `progress_entity`, and `severity` for an alert.
- `materia-hero` knows a robot vacuum. It shows the room, the progress, the time left, the battery, the faults, and the buttons to pause, stop and go to the dock.
- `materia-hero` can be attached to rows in a joined `materia-stack`.
- `materia-hero`: a card in `cards` can have a `visibility` condition.

## 1.0.0-beta.20 — 2027-01-02

### Breaking changes

None.

### Changed

- `materia-schedule`, `sheet`: the card now also works in a `materia-panel` action. It closes that panel by itself, and its blocks have the color of the cards on your page. In a Browser Mod pop-up, a dark band can show above the card.

## 1.0.0-beta.19 — 2027-01-02

### Breaking changes

None.

### Fixed

- `materia-schedule`: the arrow of "Other time" and the check mark of the chosen row did not show.

## 1.0.0-beta.18 — 2027-01-02

### Breaking changes

- `materia-schedule`, `inline` and `sheet`: without `triggers`, the card has only a time. The four example events are gone. They did nothing.
- `materia-schedule`, `inline` and `sheet`: an event does not repeat. `trigger_action` always gets `repeat: false` and no weekdays. An event starts the action each time it happens, so check that your script does not need these values.

### Changed

- `materia-schedule`, `inline` and `sheet`: a new, calmer design.
  - The times are in one block, with "Other time" below them.
  - A switch at the top has "Time" and "Event". It shows only when you have both.
  - The large headline is gone.
  - The help texts are gone.
  - The "Close" button is gone.
- `materia-schedule`: "Remove" shows only with a `clear_action`, and the pop-up stays open when that action fails.

### Fixed

- `materia-glance-tile`: in dark mode, the production above the forecast was hard to see. It is now much paler, and a narrow gap shows where the forecast ends. Light mode also has the gap.
- `materia-schedule`: you can no longer save a moment in the past, or a weekly repeat without a day.

## 1.0.0-beta.17 — 2027-01-02

### Breaking changes

None.

### Changed

- All cards now react in the same way when you press them: a light layer over the button or row, and tighter corners. Before, some cards did not react, and others lost their background color.

### Fixed

- A button or row no longer stays pressed after you scroll or drag over it.
- `materia-level`: an unavailable value shows "Unavailable". Before, it showed 0.

## 1.0.0-beta.16 — 2027-01-02

### Breaking changes

None.

### Changed

- `materia-climate-panel`: "Back to schedule" and the buttons at the top of a pop-up have a tonal color. Before, they had only an outline.

### Fixed

- A pop-up that opens from another pop-up has a background again. In 1.0.0-beta.15, the first pop-up was visible through the second one.

## 1.0.0-beta.15 — 2027-01-02

### Breaking changes

None.

### Changed

- `materia-weekly-scheduler`, in a pop-up on a phone: only the schedule of the day scrolls when it is longer than the screen. The day buttons and the text above them stay in view.

### Fixed

- `materia-weekly-scheduler`, the day buttons:
  - The shape and the color of a day button now change at the same time. Before, the shape changed after the color.
  - The first and the last day button keep their round outer corners during a press.
  - The small bars of a day button change directly to their new color. Before, they became gray first.
- `materia-weekly-scheduler`: the minus and plus buttons keep their round outer corners during a press.
- `materia-weekly-scheduler`, a list of groups in a full-screen pop-up:
  - A group opens on top of the list, with one title bar. Before, it had a second title bar below the first one.
  - The arrow in that bar goes back to the list. The back button of the phone does the same.
- `materia-hero` and `materia-vacuum-hero`: a pop-up that opens from a button inside the card has the colors of the page. Before, some of its buttons had the color of the card.
- `materia-weekly-scheduler`: a user can no longer select the titles as text.
- `materia-weekly-scheduler`: on a phone with a notch, the schedule of a day fits on the screen again. The card did not count the space of the notch and of the bar at the bottom.

## 1.0.0-beta.14 — 2027-01-02

### Breaking changes

None.

### Changed

- `materia-weekly-scheduler` has a new design:
  - One day is a vertical time line, and the seven days stand above it.
  - Text at the top says what runs now and what comes next.
  - A drag saves the new times at once. A message at the bottom has an "Undo" button.
  - A period past midnight is one period.
  - An edit applies to the day that is open. One button adds the other days with the same period.
  - On a wide card, the editor is beside the day.
  - On a wide card with more than one group, the schedule of the chosen group is beside the list.
  - A group of switches has its own color. Before, it had the neutral color.
- In a full-screen pop-up, `materia-weekly-scheduler` uses the whole screen of a tablet. On a larger screen, the pop-up is wider than before.

### Added

- `materia-weekly-scheduler`: the color `device` for `mode` of a group.
- `materia-card`: the Tab key reaches a card that has a tap action, and Enter or Space does that action.

### Fixed

- `materia-weekly-scheduler`: a new period starts in free time.

## 1.0.0-beta.13 — 2027-01-02

### Breaking changes

None.

### Added

- New colors in `custom_colors.json`:
  - `on-climate-heat-idle`
  - `on-climate-cool-idle`
  - `on-climate-auto-idle`
  - `on-scale`
  - `logo-backdrop`

  If you use your own copy of the file, add them to it. Without them, Materia uses a default color that does not follow your theme.

### Changed

- `materia-climate-panel`: the current temperature or humidity is easier to read. The second line is larger, and its number is dark.
- `materia-climate-panel`: a device that is off shows "Off" in place of its target.
- `materia-climate-panel`: the chosen mode button has the same color as the filled part of the slider. The color is:
  - strong while the device heats, cools or dries
  - softer while the device waits
  - gray when the device is off
- The logo of a radio station has a soft white background that follows the theme, in `materia-media` and `materia-tile-grid`.

### Fixed

- These colors did not follow the theme, and now they do:
  - the weather icons
  - the weather warnings
  - the pollen levels
  - the "Dark ink" text color

## 1.0.0-beta.12 — 2027-01-02

### Breaking changes

None.

### Fixed

- All editors: a number or text field stays empty after you empty it, so you can type a new value. Before, the default value returned at once, for example in "Hours shown" of `materia-forecast-hourly`. The field now shows the default value after you leave it.
- All editors: a template field stays a template field while you replace the template with normal text.
- `materia-glance-tile`: the period keeps its time unit while you change the number.
- `materia-tabs`: the "Value" field of a tab no longer disappears when you empty it.

## 1.0.0-beta.11 — 2027-01-02

### Breaking changes

- **`materia-confirm` is gone.** `materia-button` does the same with `confirm`. Replace the card in your dashboard before you update:

  ```yaml
  # Before
  type: custom:materia-confirm
  entity: switch.garden_pump
  label: Hold to start the pump
  active_label: Stop the pump

  # After
  type: custom:materia-button
  entity: switch.garden_pump
  confirm: hold
  wide: true
  label: "{{ 'Stop the pump' if is_state('switch.garden_pump', 'on') else 'Hold to start the pump' }}"
  ```

  | Option of `materia-confirm` | On `materia-button` |
  |---|---|
  | `gesture` | `confirm` |
  | `require_gesture: both` | `confirm_direction: both` |
  | `hold_ms` / `threshold` | `confirm_hold_ms` / `confirm_threshold` |
  | `action` and `deactivate_action` | `tap_action`, or `tap_action_map` for an action per state |
  | `active_label` | a template in `label` |
  | `eyebrow`, `caption` | a `materia-heading` above the button, or `subtitle` |

### Added

- `materia-button`: after a hold or a slide, the button shows "Working…" until the state of its `entity` changes. It shows this for at most 10 seconds.

### Fixed

- `materia-expander`: the example in the card picker has a card inside, so it shows the chevron.

## 1.0.0-beta.10 — 2027-01-02

### Breaking changes

None.

### Added

- `materia-glance-tile`: hold a graph with bars or lines and slide to read the values of each moment. A tap still shows one moment.

### Changed

- `materia-glance-tile`: in `lines`, a vertical mark and a dot on each graph line show which moment you read. The moments are now half a bar apart when no sensor is a meter and a bar is at most 12 hours.

## 1.0.0-beta.9 — 2027-01-02

### Breaking changes

None.

### Fixed

- `materia-bars`: in the editor, a heading stays a heading when you remove its text. Before, it became a bar and the heading was lost.

## 1.0.0-beta.8 — 2027-01-02

### Breaking changes

None.

### Changed

- `materia-glance-tile`: a tap on a value opens the entity of that value. Before, it opened the first entity of the tile. This is for:
  - the lists of a chart
  - the measured amount of `forecast`
  - `battery_entity`
  - `room_entity`
- `materia-glance-tile`: in `timeline`, a strip with more than one color has the names of its states below it.

### Fixed

- A tap that opens the more-info dialog now works in a pop-up of Materia. Before, nothing happened. This was the same for all cards.
- `materia-glance-tile`: in `ring` and `bar`, a meter that was off during the whole period shows 0 instead of "Unavailable". An example is a solar inverter at night. The meter must have a reading in the two days before the period.
- `materia-glance-tile`: `detail` shows 0 for today instead of "-" while such a meter is off.

## 1.0.0-beta.7 — 2027-01-02

### Breaking changes

None.

### Added

- `materia-glance-tile`: charts of one or more entities, with the list `entities`.
  - `lines` and `columns` have axes. `columns` can stack its bars with `stacked`.
  - `timeline` shows when each entity was on, as a strip. It works for any entity.
  - `spark` and `weekbars` can also show more than one entity.
- `materia-glance-tile`: `ring` and `bar` with more than one entity show the parts of a whole. For example, how much energy came from the sun and how much from the grid. The middle can show a share, the total or nothing.
- `materia-glance-tile`: choose any period with `from` and `until`, such as the past 36 hours or only yesterday. `bar` sets the time of one bar. For older days, the card uses the long-term statistics.
- `materia-glance-tile`: `colors` chooses how the value gets its color. The choices are:
  - one color
  - the battery colors
  - the temperature colors
  - your own limits

### Changed

- `materia-glance-tile`: the editor has fewer looks, with a name for what they draw. Each look has more settings. The older names in a dashboard still work and look the same:
  - `battery` and `temperature` are now `upright`
  - `power` is now `ladder` with `auto_unit`
  - `energy` is now `plain` with an icon in the corner
  - `sparkline` is now `spark` without the fill
  - `events` is now `weekbars` without the value
- `materia-glance-tile`: a percentage with the word "battery" in its name also gets the battery colors. Set `colors: one` to stop this.
- `materia-glance-tile`: in `percent`, the card uses the color `accent` instead of the battery colors.
- `materia-glance-tile`: `sparkline` shows the change over the period when `show_delta` is `true`. Before, it ignored this option.
- `materia-glance-tile`: `temperature` shows no bar when the unit is not °C or °F. With a `max`, it does show the bar.
- `materia-glance-tile`: `forecast` counts a measured value with the state class `total` as the statistics of Home Assistant do. With `last_reset`, the count starts again only when that attribute changes. Without it, a large drop is a new start, as before.
- `materia-glance-tile`: in the forecast, one bar is in the tab order. The arrow keys go to the other bars.

### Fixed

- `materia-glance-tile`: in the forecast with a measured value, a small drop of a meter reading no longer adds the whole reading.
- `materia-glance-tile`: `energy` keeps its icon inside the tile when the number is long.
- `materia-glance-tile`: `forecast` shows no measured value while the history is not available. Before, a meter showed 0.
- `materia-glance-tile`: the bars of a day are right in a country that changes the clock at midnight.
- `materia-glance-tile`: a temperature uses the decimal sign of the language.
- `materia-glance-tile`: `plain` uses `precision`.
- `materia-glance-tile`: `events` keeps its low height when its entity is not available.

## 1.0.0-beta.6 — 2027-01-01

### Breaking changes

None.

### Changed

- In all cards, parts that move or change shape bounce less. They now go at most 9 % past their end position. Before, this was 15 %. The expressive motion tokens use the curves that M3 publishes for the web.

### Fixed

- On an iPhone, movements with an expressive token stay smooth while the page is busy.

## 1.0.0-beta.5 — 2027-01-01

### Breaking changes

None.

### Changed

- The standard and effects motion tokens use the curves that M3 publishes for the web. The expressive tokens do not change.

### Fixed

- Sheets and the dialogs of `materia-weekly-scheduler`:
  - The page behind them does not scroll.
  - On an iPhone, they open and close smoothly, also while the page is busy.
  - While a sheet closes, the page reacts to touch at once.
- `materia-climate-panel`: a pressed button is one tone away from its normal color. Before, it was black in a dark theme.
- `materia-weekly-scheduler`: the bar of the chosen day has a tint of its row, as the bars of the other days have. Before, it was almost black in a dark theme.

## 1.0.0-beta.4 — 2027-01-01

### Breaking changes

None.

### Added

- `materia-climate-panel`: a window icon beside the target while a window is open. Choose the sensors with `window_entity`. A thermostat with a `window_open` attribute, such as a RoomMind room, needs no configuration.

### Fixed

- `materia-climate-panel`:
  - A tapped mode gets its own color at once. Before, Heat first got the color of Off.
  - A tapped mode of a humidifier is chosen at once. Before, the button went back until the device answered.
- `materia-button-group`: after a tap, the shape and the color of a button change at the same time. Before, the shape came later.

## 1.0.0-beta.3 — 2027-01-01

### Breaking changes

None.

### Fixed

- `materia-climate-panel`: a pressed button stays visible. Before, it got almost the color of the card. This also applies to a button below the mouse.

## 1.0.0-beta.2 — 2027-01-01

### Breaking changes

None.

### Fixed

- `materia-climate-panel` with `slider: icon`: the icon stays visible when the target is near the lowest value.
- `materia-heading`: a heading that is less wide than the section is on one line with a button beside it.

## 1.0.0-beta.1 — 2027-01-01

This is the first beta of Materia 1.0. It follows 0.105.0-beta.4, and 1.0 replaces 0.105.

### Breaking changes

`materia-climate-panel` has a new design, with a slider in place of the dial:

- The options `dial_size`, `steppers` and `wave` are gone. The card ignores them, so remove them.
- `mode_size` is `s` by default. Before, it was `m`, and `s` only with a small dial.
- With `xs` or `s`, the mode buttons always show their names. Before, more than three buttons showed only icons. Modes that do not fit are now in a menu that the last button opens.
- Without a `name`, the card shows the name of the entity. Before, it showed no name.

### Added

- `materia-climate-panel`:
  - `icon`: an icon before the name.
  - `slider`: `dots` or `icon` in the slider. `slider_icon` sets the icon.
  - Thermostats with a lowest and a highest temperature: a slider with two handles.
  - The modes `dry` and `fan_only`.
  - The slider works with the keyboard.

### Changed

- `materia-climate-panel`: the line below the name shows what the device does and the current value. The card has the same height in every state.
- `materia-button-group`: a pressed button changes only its corners, also on a touch screen. It no longer becomes smaller.

## 0.105.0-beta.4 — 2027-01-01

### Breaking changes

None.

### Changed

- `materia-room`: the opened cards are as wide as the room.

### Fixed

- `materia-glance-tile`: the `spark` and `sparkline` variants with `precision` keep the line of the past hours while the sensor is unavailable.

## 0.105.0-beta.3 — 2027-01-01

### Breaking changes

None.

### Changed

- `materia-glance-tile` with `variant: forecast`: the scale beside the bars shows by default. Hide it with `show_y_axis: false`.
- Pop-ups with more than one card: each card keeps its background, so it is easy to see where a card starts. A pop-up with one card has no second background, as before.
- `materia-climate-panel`:
  - The large number is always the target, and the current value is below it. Before, they changed places while the device was off.
  - On a wide card, the dial and its buttons keep the size that they have on a phone. Before, the buttons were as wide as the card, and the dial was larger. For a wall panel, `dial_size: large` still gives a large dial.
- `materia-room`: the opened cards are separate cards again, as in 0.104.0. They no longer attach to the row.
- `materia-weekly-scheduler`: these parts each have a background. In a full-screen pop-up, the background has the color of the cards on the page.
  - the week
  - the day
  - the periods
- An icon has the color of the text beside it. Only a whole card, row or button gets a color. These icons were different:
  - the icons of the rooms and the periods in `materia-weekly-scheduler`
  - the icon of a hold in `materia-climate-panel`
  - the icon of `materia-level`
  - the icon at the bottom of an `energy` tile in `materia-glance-tile`
  - the icon of a closed zone in `materia-alarm`

### Fixed

- `materia-glance-tile` with `variant: spark` or `sparkline`: the line of the past hours stays while the sensor is unavailable. An example is a sensor of solar panels at night.
- `materia-climate-panel`: the mark of the current value stays at its place while you change the target. Before, the target pushed it away.
- `materia-climate-panel`: the texts in the dial do not move while you change the target. The number always shows the decimals of the step, for example `18.0` and `18.5`.
- `materia-climate-panel`: the wave on the dial runs without work for the page, so it stays smooth on a slow device. The wave is a little lower. With reduced motion, the line is flat.

## 0.105.0-beta.2 — 2027-01-01

### Breaking changes

None.

### Added

- `materia-glance-tile` with `variant: forecast`:
  - `entity` can be a weather entity. The tile shows a bar for each of the coming `hours`.
  - `forecast_key` is a field of the forecast, for example `dew_point`.
  - `compare_entity` shows the value of a sensor minus the forecast, and names the best hour.
- `materia-climate-panel`: `mode_layout` shows the modes as buttons or in a menu.
- `materia-card` and `materia-room`: `icon_color` sets the color of the icon.
- `materia-stack`: `columns` also makes a grid without `joined`. Before, the card ignored `columns` without `joined`.

### Changed

- `materia-climate-panel`:
  - The selected mode has the strong color of the mode, so it is easy to see on the card. A selected "Off" has the color `secondary`.
  - With more than four modes, there is a button for the power. A second button opens a menu with the modes.
  - The water tank has a row of its own below the modes. When the tank is full, the row is red and keeps its height.
  - The button "Emptied" is in the row of the tank. A tap on the level no longer does anything.
- Editor of `materia-stack`:
  - The list of cards is at the top.
  - "Arrangement" is one choice: column, row or grid.
  - "Connect the cards" makes one group of them.
  - The card that fills the height has a name in the list, not a number. After a move in the list, it is still the same card.
- The list is above the settings in the editors of:
  - `materia-tabs`
  - `materia-switcher`
  - `materia-carousel`
  - `materia-tile-grid`
  - `materia-weekly-scheduler`
- Editor fields with a duplicate or unclear name have a new name. Examples are "Text on the second button" in `materia-attention` and "Find bypassed zones automatically" in `materia-alarm`.
- `materia-expander` looks as it did before the last beta. The arrow is in the row, and the opened cards are on the same card.
- `materia-switch` and `materia-expander`: the row has its earlier:
  - height
  - corners
  - icon size
- The name of a row is 14 px and its second line is 12 px, on a narrow and on a wide card. Before, both were larger on a wide card. The weather cards and the value of `materia-time-input` have the same sizes.

### Fixed

- `materia-weekly-scheduler`: in a full-screen pop-up, the texts and the buttons touched the edge of the card. In a pop-up, the card no longer has a background of its own.
- `materia-weekly-scheduler`: after the last period of today, the card shows "Nothing more today". Before, it showed "Nothing scheduled today".
- Editor of `materia-weekly-scheduler`: for a preset without a name, the choice "This card" gave an error.
- `materia-climate-panel`: the selected time below "Holding" has the same color as the selected mode. The other times also have the color of the other modes.

## 0.105.0-beta.1 — 2027-01-01

### Breaking changes

- `materia-switch`: only the switch turns the entity on or off. A tap on the rest of the row does nothing. To keep the old behavior, add `tap_action: { action: toggle }`.
- `materia-switch` with a `tap_action`: a tap on the rest of the row runs the action. A tap on the switch still turns the entity on or off.
- `materia-lock`: the button of `open_action` changes:
  - It needs a hold. A tap does not open the door.
  - It also works while the lock is locked.
  - Its default text is "Hold to open".
  - `hold_ms` also sets its hold time.
- `materia-stack`: a card with `visibility` shows only while its conditions are true. Before, it always showed.

### Added

- `materia-climate-panel`:
  - `name` shows the name of the device above the dial.
  - `dial_size: small` shows two thermostats on one phone screen. On a wide card, the dial is slightly larger.
  - `modes` selects the modes of a humidifier that get a button.
  - A word such as "Heating" or "Idle" below the name, when the device reports what it does. While the device is idle, the line of the dial is paler.
- `materia-card`: a rule in `rules` can also have a `subtitle`.
- `materia-stack`:
  - `joined: true` draws the cards of a column or a row as one group.
  - `columns` puts the cards of a joined column beside each other.
- `materia-glance-tile`: `neutral: true` keeps the color of a `binary` tile while the entity is active.
- `materia-glance-tile`, for a `scale`:
  - `active_band: true` colors only the step of `ramp` that holds the value.
  - `label` of a step of `ramp` says what the value means. The tile shows that text first. `label` of the tile is then the name of the value.
- `materia-panel` action: `size: fullscreen` fills the screen of a phone, with a close button at the top. A panel that opens from it is on top of it, and closes back to it.
- Full screen of a `materia-panel` action: the back button or gesture closes the top layer, and does not leave the page.
- `materia-weekly-scheduler`:
  - `show_title: false` hides the title of the overview, for a pop-up that has its own title.
  - The overview shows the target below each period.

### Changed

- `materia-lock`: an unavailable lock has its own look. The card shows the word "Unavailable" and no position of the lock.
- `materia-heading`: the title and the subtitle are less bold.
- `materia-forecast-daily`: the selected day has the color `primary`.
- `materia-glance-tile`:
  - A `percent` tile shows its level in a tube beside the number. The line of the water no longer crosses the text.
  - A plant that is too dry or too wet has the warning color and a warning icon. A healthy plant has the color of a card.
  - A `percent` tile with a humidity sensor has the blue of cooling.
  - An `energy` tile uses `precision`.
  - An almost empty battery has a warning icon.
  - In a narrow tile, the name has two lines. A line that does not fit ends in an ellipsis.
  - A narrow tile hides a text that does not fit.
  - A `spark` chart of a percentage runs from 0 to 100. A small drop no longer looks empty.
  - The labels of `markers` have their own line above a `scale`, so they do not overlap the texts at the ends.
  - With a number of `rows` in `grid_options`, the tile fills that height.
  - A `binary` tile has a smaller star, and its name and its state have the same text sizes on each tile.
- `materia-room`: the arrow is a segment of its own, as in an M3 split button. The opened cards attach to the row as one list.
- Pop-ups: the Tab key stays in the pop-up. When it closes, the focus goes back to the button that opened it.
- `materia-media` with `variant: player`: in a `materia-art-scope` with a header for the same player, the name of the app is only in the header. The title is then in the middle below the cover art.
- `materia-button-group` and `materia-select-hero`: the group stays on one line. Options that do not fit are in a menu behind the last button. The selected option is always in the row.
- `materia-button-group`: the arrow keys move between the buttons.
- `materia-bars`: the track is a tint of `primary`, so it is visible on a card.
- `materia-select-hero`:
  - The buttons are a connected group, and the selected button is round.
  - Without `secondary`, the card has no empty line.
- `materia-button`: the focus ring has the color `secondary`.
- `materia-climate-panel`:
  - All controls of the device are on one surface, with the same corners as other cards.
  - Each mode shows its name, and no two modes have the same icon. Four or more modes show the name below the icon.
  - The large number in the dial is the target, with the word "Target" above it. The current value is below it.
  - While the device is off, the large number is the current value. Its name is above it, and the target is below it.
  - The selected mode has a container color, so the number in the dial gets the most attention.
  - Four or more mode buttons have the same width, and so do two.
  - All parts of the card have 16 px of space at the sides.
  - The plus and minus buttons start below the name.
  - The marks of the target and the current value no longer overlap.
  - The line between two marks that are close has no wave.
  - With `dial_size: small`, two or three mode buttons are size `s`. On a wide card, they are size `m`.
  - The dial names the mode only when the mode buttons do not.
  - The plus and minus buttons are 56 px wide, and have the same corners as the mode buttons.
  - The level of the water tank is beside the name of the device. A full tank has a red row with the button "Emptied".
  - A tap on the level marks the tank as emptied only with your own `tank_emptied_action`, or with a button entity in `tank_full_entity`.
  - A row with only switches shows which ones are on, unless it has its own `info`.
- Modes of a humidifier have shorter names, so they fit in five buttons beside each other:
  - "Continuous" is now "Nonstop".
  - In Dutch, "Automatisch" is now "Auto".
  - In Dutch, "Was drogen" is now "Was".
- `materia-menu`: the corners are 28 px, as on other cards. The default `substate_separator` is `·`, as on other cards.
- `materia-card`, `materia-room`, `materia-menu`, `materia-switch`, `materia-expander`, `materia-level` and `materia-time-input`: the name has the same text size on each card.
- `materia-room`: the icon is at the same place as on `materia-card`.
- `materia-level`: with `slider_color` and without `slider_track_color`, the rest of the slider has a tint of the same color.
- `materia-weekly-scheduler`:
  - The room temperature has the word "Now" below it.
  - The rooms of the overview are one group.
  - The days that are not selected have a neutral color.
- `materia-climate-panel` and `materia-stack` with `joined: true`: the inner corners are 4 px, as in an M3 segmented list.
- `materia-card` and `materia-menu`: the icon is 16 px from the edge.
- `materia-card`, `materia-switch` and `materia-expander`: the second line has the color of the second line in other rows, unless the card has its own color.
- The file `materia.js` is 8% smaller, because it has no comments of style sheets.
- `materia-time-input`: the value looks like a button, and a time has a clock icon.
- `materia-card`: with `rows: 1` in `grid_options`, the card is 56 px high.

### Fixed

- Pop-ups: the Escape key in a dialog of `materia-weekly-scheduler` also closed the pop-up around it.
- The second line of a tile is readable on every color, in a light and a dark theme. This applies to:
  - `materia-card` and `materia-room`
  - `materia-switch` and `materia-expander`
  - `materia-weather` and `materia-weather-glance`
  - `materia-pill` and `materia-badge`
- `materia-forecast-daily` and `materia-forecast-hourly`: the chance of rain and the low temperature are readable.
- `materia-room`:
  - The arrow has a touch target of 48 px.
  - Screen readers get the name and the state of the arrow.
  - The cards of a closed room no longer get the keyboard focus.
- `materia-switch`: the switch works with the keyboard, and screen readers get its name and its state.
- `materia-lock`, `materia-doorbell` and `materia-confirm`: the text on the slider is readable in a light and a dark theme. A slider without room for the text shows only the arrow.
- `materia-lock`: a narrow card shows the full text of the open button.
- `materia-split-button`:
  - `wide` fills the width outside a row too.
  - A short text stays complete beside other buttons on a phone.
- `materia-button`:
  - With `confirm`, the text is readable while the user holds the button.
  - `disabled` with a template that gives `False` no longer disables the button.
  - Screen readers no longer read the code of the icon for a button without a text.
- `materia-split-button`: screen readers no longer read a template as the name of the button.
- Unavailable entities: the name and the word "Unavailable" stay readable. This applies to:
  - `materia-climate-panel`
  - `materia-card`
  - `materia-menu`
  - `materia-glance-tile`
- `materia-climate-panel`: an unavailable humidifier does not show "Off", and the modes of an unavailable thermostat keep their place.
- `materia-climate-panel`: `show_modes: false` does not leave an empty strip.
- `materia-menu`: an unavailable entity does not show its last `substate` and does not open.
- `materia-glance-tile`: an unavailable tile keeps the width of its variant. A `scale` does not show texts of marks without the marks.
- `materia-card`, `materia-switch` and the rows of `materia-climate-panel`: an unavailable entity does not show its own second line.
- `materia-card`: a card that opens a page or a pop-up still opens it while its entity is unavailable.

## 0.104.0 — 2026-12-31

### Breaking changes

- `materia-schedule`: `presentation: summary` is removed. Use `presentation: manager`, which finds the schedules by itself.
- These options are removed. Each one replaced a fixed text of a card. The cards use the language of Home Assistant.
  - `materia-schedule`: `time_tab_label`, `trigger_tab_label`, `clear_label`, `pending_label`, `pending_sub`, `repeat_label`, `repeat_sub_on`, `repeat_sub_off`, `close_label`, `save_label`
  - `materia-vacuum-hero`: `error_label`, `dock_error_label`, `progress_caption`, `battery_caption`
  - `materia-weather-glance`: `pollen_label`, `no_pollen_label`
  - `materia-weather-hero`: `feels_like_label`
  - `materia-climate-panel`: `current_label`
  - `materia-confirm`: `deactivate_aria`
  - `materia-split-button`: `menu_aria_label`
- `materia-split-button`: `selected` and `disabled` of a menu option are removed. The state of the entity selects an option.
- `materia-switcher`: `aria_label` is removed. Use `name`.
- `materia-weather-tile`: the options that move or resize parts of the tile are removed. The tile uses its default layout. The removed options are:
  - `icon_size`
  - `text_size`
  - `minmax_size`
  - `temp_x`
  - `temp_y`
  - `icon_x`
  - `icon_y`
  - `width`
  - `height`
  - `pill_scale`

### Added

Cards:

- `materia-card`: `variant: energy` shows what powers your home, and how much power comes from the grid or goes to it. Choose your power sensors, and the card makes its own content.
- `rules` changes the color and the icon of a card by state. The card uses the first rule that matches. These cards have `rules`:
  - `materia-card`
  - `materia-room`
  - `materia-switch`
  - `materia-hero`
  - `materia-level`
  - `materia-expander`
  - `materia-glance-tile`
  - `materia-pill`
- `materia-climate-panel`: a section with `style: buttons` shows at most three options of a select or a water heater as buttons in the row. With `compact: true` they are icons beside the text.
- `materia-bars`: a row with only a `heading` starts a new group. With `ramp_unit: value`, the limits of `ramp` are readings, for example 5 kWh.
- `materia-button-group`: `bar: true` puts separate buttons on a bar with its own background. `align: start` puts them on the left.
- Set the options of a vacuum in one place. `materia-card`, `materia-glance-tile` and `materia-attention` use the options of the `materia-vacuum-hero` for the same vacuum on the same dashboard. `use_vacuum_card: false` turns this off.
- A vacuum without its own brand profile works on these cards. The editor has fields for its entities and states.
- Templates work for these options:
  - `accent` of `materia-glance-tile`
  - `icon` of `materia-weather-tile`
  - the colors and menu icons of `materia-split-button`

Editors:

- Every option has a field in the visual editor.
- `materia-weather-glance`: you can add your own sensor to the values.

### Changed

Editors:

- All editors have the same order:
  - the entity and the name
  - "Content"
  - the sections of the card
  - "Appearance"
  - "Interactions"
  - "More"
- All lists work in the same way. A row opens on its own page. Its menu can duplicate, move or remove it, and you can undo a removal.
- An editor shows only the fields that have an effect. The config keeps the value of a hidden field.
- Short choices are visible as buttons. You choose a state from a list of the states of the entity.
- The texts are shorter and use plain words, in English and in Dutch.
- "Open a panel" is a choice in the list of actions.
- The preview scrolls to the card that you edit, and stays there. What you open in the preview stays open.
- The color picker works with the keyboard and has a name for screen readers.
- `materia-glance-tile`: you choose a look from pictures.
- `materia-button-group`: each button has the full editor of `materia-button` or `materia-split-button`.

Cards:

- A card updates only when an entity that it uses changes. Before, each card updated for every state change in the home.
- A card appears when it is complete and has its full height while it loads. The cards below it do not move.
- Numbers and times follow the number format and the time format of your Home Assistant profile.
- Tap a row of `materia-bars`, or an extra value of `materia-glance-tile`, to see its entity and its history.
- `materia-glance-tile`: an active tile of the looks `binary` and `vacuum` has a clear color.
- `materia-button`, `materia-split-button`, `materia-button-group` and `materia-badge`: with only an entity, they show the icon of the entity.
- `materia-hero`: a state that is a number shows once, with the decimals of Home Assistant.
- `materia-attention`: a rule with an entity and without conditions shows while that entity is on.
- `materia-climate`: `name` is optional. The card shows both targets of the mode "heat/cool".
- `materia-media`: a tap works on the whole player, except on its buttons.
- `materia-climate`, `materia-weekly-scheduler` and `materia-art-scope` ask for the width that they need.

### Fixed

Actions:

- After a refused action, many cards showed the new state for some seconds. They now show the real state at once.
- A row, tile, alert or rule with its own entity used the entity of the card for "Toggle" and "More info". For example, an alert of `materia-vacuum-hero` could start the vacuum.
- A pop-up that opened from another pop-up closed by itself. In `materia-panel-host` with `mode: sheet`, a button in a panel did not open another panel.

`materia-alarm`:

- A carbon monoxide detector was a normal zone. It is now always active, like a smoke detector.
- A smoke, gas or water detector that is bypassed counted as OK. With `show_unavailable: false`, the card did not show an unavailable one.
- A lock that is jammed and a cover that closes counted as ready.
- There was no button to disarm when `modes` did not include the mode of the panel.
- `zone_filter: sensor.zone` also found entities such as `binary_sensor.zone_1`.
- The keyboard did not open the code dialog.
- After you changed the kind of a zone in the editor, the card could not recognize its detector by itself again.

Other cards:

- `materia-tabs`:
  - The first tab opened again when Home Assistant reconnected.
  - Two tabs with the same text were both open.
  - `disabled_when` had no effect.
- `materia-doorbell`: the slide worked while the lock was unavailable.
- `materia-doorbell` and `materia-lock`: an action "Nothing" still showed a button.
- `materia-climate`: steps of half a degree were not visible.
- `materia-climate-panel`: `mode_size` and `show_current` had no effect.
- `materia-volume`: the look "arc" did not show its arc. In a narrow card, the buttons did not fit.
- `materia-panel-host`: a high panel hid its last card. It now scrolls.
- `materia-media-progress`: the total time was wrong after the next track started. A tap moved the position of a live stream.
- `materia-weather-metric`: the card ignored the unit of your own sensor. The scale of the pressure was wrong for most units.
- Weather cards: the forecast did not load again after a restart. A sensor without a value showed "unavailable".
- `materia-glance-tile`: a failed history request emptied the chart.
- `materia-select-hero`: an option without a value sent `undefined` or an empty value.
- `materia-bar-select`: the card did not find the options of `fan_mode` and `preset_mode`.
- `materia-button` and `materia-split-button`: a screen reader did not read `aria_label` when there was a label.
- Cards with a color template showed their default color first.
- A `size` with a decimal gave a wrong size.
- An animation could continue after the dashboard removed its card.

Editors:

- The editor could lose a change of a card inside another card.
- Another choice could remove options, and the first choice did not bring them back.
- Some text fields and help texts were not visible.
- `materia-tabs`, `materia-cards` and `materia-chips`: a change of an item that is only a text broke that item.
- `materia-tabs`, `materia-cards` and `materia-switcher`: you could remove the last item. The card needs one.
- `materia-menu`: the editor lost `state_colors` in the form of a map.
- `materia-weekly-scheduler`: the editor lost the periods of a preset when you changed its kind.

## 0.103.0 — 2026-12-31

### Breaking changes

None.

### Added

- `materia-menu`, and a `style: menu` section of `materia-climate-panel`: an option takes `secondary`, a line below its label. It accepts a template.

### Fixed

- A pop-up opened from `materia-climate-panel`, `materia-switch`, `materia-heading` and many other cards kept showing the states it opened with. It now follows every change.

## 0.102.3 — 2026-12-30

### Breaking changes

None.

### Fixed

- `materia-expander` with `progress`: the ring glides from one report to the next instead of stepping and waiting, and the rest of the ring moves along with it.

## 0.102.2 — 2026-12-30

### Breaking changes

None.

### Changed

- `materia-expander` with `progress`: the icon keeps the colour of the text, and only the ring has the progress colour.

## 0.102.1 — 2026-12-30

### Breaking changes

None.

### Fixed

- `materia-expander` with `progress`: the icon sits in the middle of the ring, and the ring stays flat below 10 % instead of sticking out of the circle.

## 0.102.0 — 2026-12-30

### Breaking changes

None.

### Added

- `materia-expander`: `progress` draws a ring around the icon that fills up, with a moving wave while it runs. It takes a sensor, a number or a template with a percentage. `progress_color` sets its colour. At 100 % the ring is closed and still.

### Fixed

- `materia-expander` with `size: large`: switch rows without a background and subtitles inside it line up with the icon and the text of the header.

## 0.101.2 — 2026-12-30

### Breaking changes

None.

### Fixed

- `materia-glance-tile` with `variant: forecast`, an energy forecast and a power sensor as `actual_entity`: the running hour counts what was produced so far, instead of a full hour at the average power.

## 0.101.1 — 2026-12-30

### Breaking changes

None.

### Fixed

- A `size: large` pop-up stayed 640 px wide on a large screen. It now uses the width as well, up to 1200 px.
- `materia-tabs` with `fill`: the selected tab grows again, as it does without buttons.

### Changed

- `materia-tabs`: a pressed tab in a horizontal bar widens and its neighbours give way, as in a button group.

## 0.101.0 — 2026-12-30

### Breaking changes

None.

### Added

- `materia-tabs`: `fill` lets the tabs of a horizontal bar take the free space beside its `buttons`, instead of hugging their labels.
- The `materia-panel` action takes `size: large`: a pop-up that uses the height of the screen and gives it to the card inside, for a map or a 3D view. The card keeps the theme's own background there.
- `materia-hero`: `unit` accepts a template.

## 0.100.0 — 2026-12-30

### Breaking changes

None.

### Added

- **`auto_unit`** on `materia-bars` and on `materia-glance-tile` with `variant: energy`, `detail` or `forecast`: readings below 1 kWh are written in Wh and below 1 kW in W, larger ones in kWh and kW. Each bar row picks its own unit, and the bars stay on one scale. Off by default.

## 0.99.1 — 2026-12-30

### Breaking changes

None.

### Changed

- `materia-glance-tile` with `variant: forecast`: what an hour produced on top of its forecast has its own shade, instead of a gap in the bar. `show_y_axis` no longer draws lines behind the bars.

## 0.99.0 — 2026-12-30

### Breaking changes

None.

### Added

- `materia-glance-tile` with `variant: forecast`: `show_y_axis` shows round values at the side with a line at each, and `show_x_axis: false` hides the hours below.

### Fixed

- `materia-glance-tile` with `variant: forecast`: an hour that produced more than forecast hid the forecast. A thin gap in the bar now shows where the forecast was.

### Documentation

- A `build-materia-dashboard` skill for people who let an AI agent build their dashboard: what every card, colour and option is for, and when to send a feature request.
- Example dashboard: the two expanders use `name` instead of `title`, which was ignored.

## 0.98.1 — 2026-12-30

### Breaking changes

None.

### Fixed

- **Switch**: a row with `color: transparent` lines up with the subtitle headings in the same card, instead of keeping the padding of the background it no longer has.
- **Switch and climate panel**: the message for an entity that does not exist follows the language of Home Assistant.

### Documentation

- A `design-card` skill for AI tools: how to design a card, follow the Material 3 Expressive spec, translate text and check the result.

## 0.98.0 — 2026-12-30

### Breaking changes

None.

### Added

- **Expander: `size: large`** makes the row as tall as a `materia-card`, with the same corners and icon size. Its `icon` takes a template.
- **Climate panel: `dial_size: large`** lets the dial fill its width, for a wall panel.

### Fixed

- **Climate**: "Unavailable" is shown at the size of a word instead of a temperature, and "Off" is centred. Both follow the language of Home Assistant.
- **Expander, heading and card**: a `name`, `secondary` or `subtitle` with a template keeps its place while Home Assistant works out the text, so rows no longer jump while a page loads.

## 0.97.0 — 2026-12-30

### Breaking changes

- **Climate panel**: a section only takes cards for settings (switch, level, time input, button group, bar select, chips, menu, checkbox, button, split button, toggle chip, heading, spacer, schedule, weekly scheduler, also inside a `conditional` or `materia-stack`). A section with any other card, such as `materia-card` or `tile`, now shows an error. Use a button group or a section with `style: menu` for a choice, and put other cards beside the panel. Sections with only the cards above need no change.

### Added

- **Climate panel: `section_mode: link`** shows every section as a two-line row that opens its cards in a pop-up, with the section's `actions` in the head row. The default, `fold`, folds them out in the card as before.
- **Climate panel**: the `title` and `icon` of a section take templates, and `heading` names its pop-up.

### Changed

- **Climate panel editor**: the card list of a section offers only the cards it can hold.

## 0.96.1 — 2026-12-30

### Breaking changes

None.

### Fixed

- **Switch, expander, confirm and media**: a line with a template (`secondary`, `caption`, `eyebrow`, `subtitle`) keeps its height while Home Assistant works out the text, so a pop-up no longer jumps while it opens. A template that returns nothing still gives a card without that line.
- **Glance tile: `detail`** keeps its bars while the entity is unavailable, such as a solar inverter at night.

## 0.96.0 — 2026-12-29

### Breaking changes

None.

### Added

- **Glance tile: `forecast`** shows an hour's own numbers when you tap its bar.

### Fixed

- **Glance tile: `zones`** puts its last limit under the end of the bar instead of halfway, where it seemed to name the
  end of the fill. The fill has a rounded end.

## 0.95.0 — 2026-12-29

### Breaking changes

None.

### Added

- **Glance tile: `zones`**, a range cut into named stretches and filled to the value, such as a tank or a battery
  with a charge limit. Each limit is a number or another entity. A closed zone and an unknown reading are hatched.
- **Glance tile: `forecast`**, a bar per hour of an entity's forecast attribute, such as solar production or
  electricity prices. With `actual_entity` the bars fill with what was measured. Up to three extra readings below.
- **Bars: `ramp`**, a solid colour per bar by how full it is, set up in the visual editor as a list of colours with a
  limit. `max` can be a template, for a full bar that follows the season.

### Changed

- **Glance tile: `spark` and `sparkline`** can hide their number (`show_value: false`).
- **Colour picker:** choosing a background also sets the text colour that belongs on it, unless you chose your own.
  Colours have plain names in English and Dutch, the everyday ones come first, and text colours are only listed
  where a field colours text. Colours now also show on a theme that does not define Materia's own.

### Fixed

- **Chips:** the label of a chip that is not selected sat right of the middle.
- **Hero and panel host** no longer grow while a page opens. Lines that wait for a template keep their place, and
  Materia cards inside are there from the first frame.
- **Bars:** the track was invisible on a theme whose cards have the colour it used.
- **Glance tile: `detail`** in half a row draws its bars at full width under the number, and a day without readings
  keeps its place in the week.
- **Glance tile:** the `plain` variant stayed empty, and so did `vacuum` for a vacuum without a battery reading.

## 0.94.0 — 2026-12-29

### Breaking changes

None.

### Added

- **Tabs: `buttons` at the end of a horizontal bar**, round icon buttons for what belongs to the tabs but is
  not one of them, such as selecting everything or opening a map in a panel. Each has a name, icon, action,
  `active` and `disabled_when`. The tabs then hug their labels, so the bar can replace a heading above it.
- **Button: `active`**, a template that says when the button is on, instead of its entity's state.

## 0.93.0 — 2026-12-29

### Breaking changes

None.

### Added

- **Tabs open on the right tab.** `selected` takes a template, read each time the page opens or comes back
  after more than a minute away, such as the tab that has something selected.

### Changed

- **A row of tiles (`materia-cards` with `carousel: true`) opens on the selection**: it scrolls to the first
  selected tile when that one is out of view.

## 0.92.0 — 2026-12-29

### Breaking changes

None.

### Added

- **Panels in the visual editor.** The action of a card, button, tab, chip or list item has a switch "Open a
  panel", with the panel's id, heading, head row actions and cards below it. It was YAML only.
- **A panel action takes `cards`** (a list) next to `card`.
- **Tabs: `count` per tab**, a number or template shown after the label, such as how many rooms are selected.
  Nothing shows at 0.

### Changed

- **A card, pill or climate card that opens a panel shows a right chevron**, like one that navigates. The chevron follows the M3
  list trailing icon: 24 px, 16 px from the edge.

## 0.91.1 — 2026-12-28

### Breaking changes

None. The `run_by` values `auto`, `thermostat` and `automation` from 0.91.0 keep working; the last two
now mean `other`.

### Changed

- **Weekly scheduler: `run_by` is now `scheduler` or `other`.** The card only sets the schedule, and
  "other" is anything that reads it, such as RoomMind or your own automation. The visual editor shows
  the choice only when the Scheduler component is installed, with the detected one selected.
- **Weekly scheduler editor:** pick all entities of a group in one field, right under its name. Name, icon
  and default temperature per entity are in the list below it.
- **README:** an example of a light schedule.

## 0.91.0 — 2026-12-28

The weekly scheduler can be carried out by the Scheduler component, and its presets no longer need
schedule helpers of their own.

### Breaking changes

- **Weekly scheduler with your own automation:** when the Scheduler component is installed, a group
  is handed to it at the next save. Set `run_by: automation` on that group to keep your automation
  in charge, or remove the automation.

### Added

- **Weekly scheduler: `run_by`** per group, in the visual editor as "Carried out by". Automatic uses
  the Scheduler component when it is installed, so lights, switches and other devices need no
  automation. The week stays in the schedule helper.
- **Weekly scheduler: presets kept in the card**, so a group needs only its one schedule helper. The
  visual editor has a day bar to draw a preset's periods. Presets in helpers keep working, and
  "Stored in: This card" copies one over, plans included.
- **Weekly scheduler: any thermostat that reads a schedule helper**, not only RoomMind, with
  `run_by: thermostat`. RoomMind is still recognised by itself.

### Changed

- **Schedule card:** the manager no longer lists the entries a weekly scheduler made.

## 0.90.4 — 2026-12-26

### Breaking changes

None.

### Fixed

- **Blank default icons**: eighteen icons that cards use by default do not exist under that name in Material Symbols, so they stayed empty. They now use a name that exists. This affects the schedule, alarm, glance tile and expander cards, for example the plus and check marks, the trend arrows, the sensor icon and the walking figure.

## 0.90.3 — 2026-12-25

### Breaking changes

None.

### Fixed

- **Art scope**: a player's page opens in the colours of the current cover. It used to start in the previous cover's colours and change a moment later. A `materia-card` for a media player that shows its cover now analyses it in the background, so the page it opens has the colours on its first frame.

## 0.90.2 — 2026-12-25

### Breaking changes

None.

### Fixed

- **Back from a subview**: a subview opened from a Materia card goes back to the page it was opened from again, instead of to the dashboard's first page. Recent Home Assistant versions only go back when the page they came from is recorded, which Materia's navigate action did not do.

## 0.90.1 — 2026-12-25

### Breaking changes

None.

### Fixed

- **Vacuum hero**: the card keeps one height in every state. The sub-line, percentage and alert strip used to come and go with the robot's state, and long texts wrapped, so every card below it moved. Title and sub-line are now one line each, and the hero fills the strip's space while there is no strip. The card is therefore usually a little taller than before.

## 0.90.0 — 2026-12-25

### Breaking changes

None.

### Added

- **Room and expander cards stay in view when they open**: a card that opens at the bottom of the screen now scrolls the page along with it, just far enough to show the whole card above the navigation bar. A card taller than the screen stops with its title row below the header, and touching or scrolling the page stops the movement.

## 0.89.2 — 2026-12-24

### Breaking changes

None.

### Changed

- **No more bounce when something opens**: drawers, dialogs, dropdown menus, fold-outs (schedule, climate, daily forecast), the expanding badge, new alerts and the schedule's snackbar now slide or fold straight to their final position. Button presses keep their spring.

## 0.89.1 — 2026-12-22

### Breaking changes

None.

### Fixed

- **Spacer card**: above the badges, the space could come out a few pixels too small after a fresh page load, because the card measured before the header's own spacing had settled. It now follows the header whenever that changes.

## 0.89.0 — 2026-12-22

### Breaking changes

None.

### Added

- **Spacer card** (`materia-spacer`): empty space of an exact height, with one slider in the visual editor. In a section it is a plain empty block. In the header of a sections view, above the badges, a small card normally changes nothing because Home Assistant keeps a minimum height there. The spacer lifts that minimum, so `height` is the whole empty space above the badges. It shows a dashed outline while you edit the dashboard.

## 0.88.4 — 2026-12-20

### Breaking changes

None.

### Fixed

- **Vacuum hero**: "Last cleaned" now also shows for robots whose integration offers no usable timestamp. The core Ecovacs integration has a "last job" event that never fires on some models, so the line stayed empty. The card now falls back to the robot's own recorded states and shows when it last stopped cleaning. A clean that ends while the card is open is picked up right away. Installs with a working sensor or event keep using that.

## 0.88.3 — 2026-12-20

### Fixed

- **Climate panel dial**: the "Currently 19.5°C" line under the big number no longer runs into the ring or its handle. It shrinks just enough to fit the circle at its own height.

## 0.88.2 — 2026-12-19

### Fixed

- **Climate panel dial**: the big number no longer runs into the ring's handle when it has a decimal ("19.5°C"). It now shrinks just enough to stay inside the handle, and returns to full size for whole numbers.

## 0.88.1 — 2026-12-19

Climate card: several sensors here too.

### Breaking changes

None.

### Added

- **Climate card: several temperature or humidity sensors.** The compact climate card takes a list, as the climate panel does since 0.88.0, and shows the average.

### Fixed

- **Climate card: a sensor's reading is rounded to one decimal**, and a sensor that is unavailable is left out instead of being printed as text.

## 0.88.0 — 2026-12-19

Climate panel: the current temperature can be the average of several sensors.

### Breaking changes

None. A panel with one sensor configured works as before.

### Added

- **Climate panel: several current-temperature sensors.** A home with one thermostat has no single room that speaks for it. "Current temperature sensors" is now a list: with several, the dial shows their average, to one decimal. A sensor without a reading is left out of the average; when none has one, the dial shows the device's own temperature.
- **The same for humidity**, on a dehumidifier or humidifier panel.

## 0.87.3 — 2026-12-19

Needs attention: a borrowed list follows the dashboard.

### Breaking changes

None.

### Fixed

- **Needs attention: alerts taken from another card stay up to date.** A card that uses the alerts of a card on another view read them once, when the page loaded. An alert that was removed or changed kept showing until a full reload, which a wall tablet never does. The list is now read again whenever the dashboard is saved.

## 0.87.2 — 2026-12-19

Needs attention: a clearer editor.

### Breaking changes

None. A frame saved by 0.87.0 or 0.87.1 keeps working as it is.

### Changed

- **Needs attention: the editor is reorganised into three sections.**
  - **How it shows.** One "Show as" choice: a carousel, a list, a strip above another card, or only what was put off. The heading sits below it, and for the strip the card to hold and "Close the list after".
  - **Alerts.** "Use the alerts of another card (empty = this card's own)", the list of alerts, and the name of this card.
  - **Later.** The default number of hours.
- **"Rules" are called "Alerts"**, and the kinds read "One alert, with a condition", "Robot vacuum" and "Batteries".
- **Batteries:** the optional own names come last, after the settings every item needs.
- **The put-off copy can edit its heading.**
- The strip is stored as `layout: frame`. Switching "Show as" away from it keeps the held card, so switching back brings it back.

## 0.87.1 — 2026-12-19

Frame: the held card keeps its full width.

### Breaking changes

None.

### Fixed

- **Needs attention, Frame: full width while scaled.** With an alert showing, the held card was scaled evenly, so it also became narrower and its edges no longer lined up with the strip above it. It is now laid out wider first, and after scaling it is exactly as wide as the cell.

## 0.87.0 — 2026-12-19

Needs attention can hold another card, and battery items take your own texts.

### Breaking changes

None.

### Added

- **Needs attention: Frame.** Give the card one card to hold, such as the swipe card on a wall tablet. It then never hides.
  - While something needs attention, a one-line strip with the most urgent item sits above the held card, with "+N" for the rest. When all is clear there is no strip and the held card has its full size.
  - In a cell with a fixed number of rows the held card is scaled down to make room, so nothing in it is cut off or reflows.
  - A tap anywhere on the strip swaps the held card for the full list on a sheet. A tap on an item there opens its details. The list closes by itself after "Close the list after" seconds (10 by default, 0 = never).
  - The frame draws no surface of its own; only the open list sits on a sheet.
- **Batteries: own name or text per battery (optional).** Pick a battery and give it your own name, your own detail line, or both. "{value}" in the detail line stands for the percentage.

### Changed

- **Batteries: cleaner names.** A battery sensor without a device drops everything from "battery" onwards ("Venetian Blind Battery latest value" reads "Venetian Blind").
- **Batteries: a new item starts with a list you pick.** "Watch every battery device" is off for a new Batteries item. Existing items keep their setting.

## 0.86.1 — 2026-12-19

Needs attention, Batteries: no phones or tablets, and a device's own "critical" counts.

### Breaking changes

- **Needs attention, Batteries: a device's low flag now makes it urgent.** In 0.86.0 a device that reports both a percentage and a low flag was judged by its percentage alone. Its flag now counts as well: while it is on, the device shows as urgent, whatever the percentage and the item's own level.

### Changed

- **Batteries: phones, tablets and wall panels are left out of "every battery".** Devices from the companion app, Browser Mod and Fully Kiosk, and Kiosk Satellite tablets, are skipped: they run low every day or sit on a charger. Picked by hand (with "Watch every battery device" off), they are still watched.
- **Batteries: critical.** A device with a percentage and a low flag of its own, such as a door lock's "battery critical", shows as urgent with "Battery almost empty · 8 %" while that flag is on. Critical batteries come first.

## 0.86.0 — 2026-12-19

Needs attention: one item that watches every battery.

### Breaking changes

None.

### Added

- **Needs attention: Batteries.** A third kind of item, next to a rule and a robot vacuum. One item watches many batteries and shows a card for each low one, emptiest first: the device's name with "Battery 12 %", or "Battery low" for a device that only reports a low flag.
  - **Watch every battery device** is on by default, with a list to leave some out (phones, tablets and robots run low all the time). Switched off, you pick the batteries yourself.
  - **Low below (%)**, 20 by default. A device that reports both a percentage and a low flag is judged by its percentage alone. Hidden entities are skipped.
  - The settings a rule has apply here too: for at least N minutes, level, icon, and Later with its hours. Later is remembered per battery.

## 0.85.6 — 2026-12-15

Robot vacuum: Ecovacs error codes say what to do.

### Breaking changes

None.

### Added

- **Robot vacuum: Ecovacs error codes.** An Ecovacs robot reports its error as a number, which the hero, the rows that follow it and the attention card showed as "Vacuum error: 111". 83 codes now read as the chore, in English and Dutch: 111 is "The bumper is stuck: tap it loose and check for debris". A code that is not in the list shows the integration's own description of it instead of the bare number.

### Fixed

- **Robot vacuum: progress codes are not errors.** Ecovacs codes that only report progress (cleaning complete, returning to charge, position updated, drying the mop) no longer raise an alert.

## 0.85.5 — 2026-12-15

Climate panel: tap the water level to mark the tank as emptied.

### Breaking changes

None.

### Added

- **Climate panel: empty the tank at any level.** On a dehumidifier with a tank and something to do when it is emptied (`tank_emptied_action`, or a Tank full boolean or button), tapping the water level asks "Mark the water tank as emptied?" and runs that action on confirm. A full tank keeps its one-tap "Emptied" button. An action that carries its own confirmation text uses that text.

## 0.85.4 — 2026-12-13

Detail tile: tap a bar to see that day.

### Breaking changes

None.

### Added

- **Glance tile, detail variant: tap a day.** Tapping one of the day bars shows that day's amount and date in the headline (`72 kWh · Fri 11 Dec`) and highlights the bar. Tap it again to go back; it also returns by itself after 10 seconds. Each bar's tap area is the full column, and the bars work with the keyboard.

## 0.85.3 — 2026-12-13

Detail tile: a counter's headline is today's amount.

### Breaking changes

- **Glance tile, detail variant: a growing counter shows today's amount.** For a sensor that only ever grows (lifetime energy, a water meter) charted as a daily difference, the headline is now today's amount, the last bar, instead of the meter reading. To keep the meter reading visible, add it as one of the figures below the chart.

### Fixed

- **Glance tile, detail variant.** "Charged per day" no longer shows the lifetime total as its headline.

## 0.85.2 — 2026-12-13

Time picker: short date and a tidy narrow layout. Ecovacs: "last cleaned" from the last-job event.

### Breaking changes

None.

### Added

- **Time picker: Short date.** A new option shows a date and time as `18/12 20:30` (the year is added only when it is not the current year), so label, value and clear button fit on one row on a phone. A tap still opens the browser's own picker.

### Fixed

- **Time picker: the clear button no longer drops to a line of its own.** On a narrow card the value and its clear button now wrap under the label together.
- **Robot vacuum: "Last cleaned" with the built-in Ecovacs integration.** The last job is an event entity there; the hero and the rows that follow it now read it.

## 0.85.1 — 2026-12-12

Sub-buttons take the tile's own colours.

### Breaking changes

None.

### Fixed

- **Card and room: sub-button colours on a coloured tile.** The joined group used the theme's
  tonal colour, which clashed with an active tile (grey-purple buttons on a teal shutter).
  The buttons are now a tint of the tile's own text colour, and a filled button on an active
  tile inverts the tile's colours. On a neutral tile a filled button keeps the theme's primary.
- **Button: host colours.** `--materia-button-accent`, `-on-accent`, `-container`,
  `-on-container` and `-label` let whatever hosts a button recolour it.

## 0.85.0 — 2026-12-12

Cover cards get the new sub-buttons by default.

### Breaking changes

None in configuration. Cover cards without their own sub-buttons look different: see Changed.

### Changed

- **Card: default sub-buttons of a cover.** A cover card that lists no sub-buttons of its own
  now shows up, stop and down as one joined button group. A cover that can set its tilt also
  gets a slat button before it, which steps through closed, half and open and sends the
  choice once it has settled. `show_stop: false` still drops the stop button, and
  `show_sub_buttons: false` still hides them all. A card with its own `sub_buttons` is
  unchanged.
- **Room: the same sub-buttons as the card.** A room card on a cover group shows the joined
  up, stop, down group in its header too, and `sub_buttons` there accept the new kinds
  (toggle, cycle, group).

## 0.84.0 — 2026-12-12

Sub-buttons can be a toggle button, a cycle button or a button group.

### Breaking changes

None.

### Added

- **Card: sub-button kinds.** Each sub-button has a "Kind" in the editor. A **button** can now
  carry text and a look (text, tonal, filled, outlined). A **toggle button** is filled while
  its entity is on. A **cycle button** steps through a list of options, each with its own
  text, icon and action; the action is sent once, after the choice has stayed put for the
  wait (1.5 s by default), so tapping past an option never sends it. A **button group** joins
  several buttons into one pill. Existing sub-buttons are unchanged.
- **Button: cycle.** The same cycle behaviour on the standalone button (`cycle`,
  `cycle_attribute`, `cycle_delay`).

- **Icons: `materia:` set.** Slat icons no icon font has: `materia:slats-closed`,
  `materia:slats-half`, `materia:slats-half-reversed` and `materia:slats-open`. They show up
  in every icon picker.

### Fixed

- **Card: custom styles now win.** A custom rule lost to the card's own rule of the same
  specificity, so `.sub-btn { ... }` did nothing. Custom styles are now applied last.

## 0.83.0 — 2026-12-12

Custom styles on the card, and readable Christmas colours.

### Breaking changes

None.

### Added

- **Card: custom styles.** A new "Custom styles" section in the editor takes CSS for that one
  card, in which anything in `${ }` is JavaScript: `state`, `entity`, `stateObj`, `active`,
  `hass` and `card` are in scope. It is re-evaluated on every update, so a decoration can
  follow the entity, for example Christmas string lights along the top of a tile only while
  the tree is on. This is code from the dashboard config and runs with the viewer's session.

### Changed

- **Christmas colours** are brighter and readable: the red, green and orange are the same
  vivid string-light colours in light and dark mode, each with dark text at 4.5:1 or more.
  Before, the text on them was as low as 1.7:1 in dark mode.

## 0.82.3 — 2026-12-12

The time input no longer overlaps its label on Android.

### Breaking changes
None.

### Fixed
- **Time input on Android: the date was drawn over the label.** Android shows a date input as
  its own outlined box with an arrow and a wide fixed width, which squeezed the label onto two
  lines underneath it. The input now has no native box, is as wide as its value, and the label
  stays on one line; when both don't fit side by side, the value moves under the label.

## 0.82.2 — 2026-12-11

Live radio keeps its single play button, and buttons show a press on a quick tap.

### Breaking changes
None.

### Fixed
- **Previous and next stayed on live radio after a pause.** The transport keeps the skip
  buttons for a moment through a track change. That hold also kept them when an art scope's
  `live` template said the stream is live, because the answer arrives just after the first
  render. A live stream now drops the hold and shows play/pause alone.
- **Buttons barely showed a quick tap.** The transport's play/pause pressed shape was almost the
  same as its playing shape; it is now clearly squarer. Buttons no longer shrink to 96 % when
  pressed (M3 Expressive morphs the shape instead), and in a standard button group the pressed
  wide button widens while its neighbours give way, held briefly so a quick tap shows it.

## 0.82.1 — 2026-12-11

Sheets open as a dialog on a tablet.

### Breaking changes
None.

### Changed
- **Sheets are a centred dialog on large screens.** On a screen 840 px and wider (M3's expanded
  window class), the stations, volume and other sheets open as a dialog in the middle of the
  screen instead of a drawer from the bottom edge. Phones keep the bottom sheet. The dialog has
  no drag handle; a tap outside it or Escape closes it.

## 0.82.0 — 2026-12-11

The station grid is gone: radio stations are a tile grid like any other image tiles.

### Breaking changes
- **`materia-station-grid` is removed.** Use `materia-tile-grid` instead:
  - `type: custom:materia-station-grid` becomes `type: custom:materia-tile-grid`;
  - `stations:` becomes `items:` (same entries: `name`, `image`, `match`, `tap_action`);
  - `logo_fill: true` becomes `tile: cover`.
  A dashboard that still has the old card shows a configuration error in its place.
- **`materia-tile-grid` only reads `items:`** and `tile:`; `stations:` and `logo_fill` are no
  longer read.

### Added
- **Tile grid: `flat`.** Leaves out the card's own background and padding, so the grid sits
  directly on a popup or sheet instead of showing a second surface inside it. A switch in the
  editor.

- **Art scope: `live`.** `true`, `false` or a template that says whether the player plays a
  live stream, for players that don't report it themselves. A receiver fed over AirPlay
  reports radio as a track with a length and switches previous/next on after a pause. With
  `live` on, every card inside follows it: the transport shows no previous or next, the
  progress bar shows LIVE and the header says Radio. A field in the editor.
- **Player: a title that doesn't fit scrolls.** It slides to its end, rests and slides back;
  with reduced motion it keeps the ellipsis. On by default, `scroll_title: false` (a switch in
  the editor) turns it off.
- **Transport: no previous or next on a live stream**, whatever the player advertises.

### Changed
- The media header's stations sheet opens a tile grid. Its own `stations:` and `logo_fill`
  options are unchanged.

## 0.81.1 — 2026-12-11

A stray touch on the climate dial no longer changes the temperature.

### Breaking changes
None.

### Fixed
- **Climate panel dial: only a drag from the handle sets the target.** A tap on the ring, or a
  touch anywhere on it that slid a little, set the temperature under the finger. A phone left
  on the climate page could set a bedroom to 29 or 31.5 degrees in the night. The target now
  only follows a drag that starts on the handle; a touch elsewhere on the ring does nothing.
  Use the + and - buttons for small steps.

## 0.81.0 — 2026-12-03

Rows and heroes show what a vacuum or charger is really doing, and a hero can hold cards.

### Breaking changes
None.

### Added
- **Hero: cards inside the hero.** A hero takes a list of cards, shown under its text on the
  hero's own colour. Taps on those cards never trigger the hero's own tap action. Set them in
  the editor under Inside the card.
- **Row card: Active state.** A new field in the editor sets which states count as active, as a
  comma-separated list. A charger's state sensor can now light up on "charging, error" instead
  of only on "on".
- **Vacuum hero: Ecovacs consumables.** Chore texts and reset buttons for unit care, dust bag,
  washing tray, round mops and cleaning solution.

### Fixed
- **Vacuum rows follow the hero.** A row card for a vacuum lights up whenever the robot is
  working (returning, emptying, washing), not only while it is cleaning.
- **Vacuum hero: Ecovacs status.** The hero no longer reads the dock's station state as the
  robot's status. On the T90 that sensor said Idle during a clean, so the hero and its rows did too.
- **Vacuum hero: Ecovacs returning** counts as work, as returning home does on Roborock.
- **Hero popups** from cards inside a hero (a split button menu) are no longer cut off.
- **Button group:** a templated button changes shape once on tap instead of bouncing twice.

## 0.80.1 — 2026-11-22

Clear on a schedule card now really clears the schedule.

### Breaking changes
None.

### Fixed
- **Schedule card: Clear turns a Scheduler schedule off.** On a card with a fixed schedule entity,
  Clear only reset what the card showed, so the time slot came back with the next update and the
  schedule kept running. Clear now asks for a second tap and turns the schedule off; the card
  shows its "not scheduled" text and the schedule's actions stay as they are. Saving a new time
  slot turns the schedule on again.

## 0.80.0 — 2026-11-21

The attention card as a page in a swipe card, appearing only when something needs attention.

### Breaking changes
None.

### Added
- **Attention card: up-and-down layout.** Set **Layout** to "Scroll up and down" in the visual
  editor to use the card as a page in a swipe card (such as simple-swipe-card):
  - The card fills the height of the page. Items stack and snap into place as you scroll up and
    down, so it does not fight the sideways swipe between pages. The dots run down the side.
  - While nothing needs attention, the swipe card leaves the page out, and it comes back by
    itself when something comes up.
- **Attention card: use the rules of another attention card, also on another view.**
  **Use the rules of** now also works for a normal card. Give the main card a **Card name** and
  pick it here; this card then shows the same rules, so you keep them in one place. This works
  even when the main card is on a view that has not been opened, for example on a wall tablet
  that opens straight on its own view.

## 0.79.0 — 2026-11-17

A dehumidifier's water tank on the climate panel, and a dial that no longer jumps when you swipe the app away.

### Breaking changes
None.

### Added
- **Climate panel: water tank** for a dehumidifier (a `humidifier` entity). Optional, set in the
  visual editor under "Water tank":
  - **Tank level**: a 0–100 % sensor. A pill between + and − fills with water.
  - **Tank full**: a binary sensor, boolean or switch that is on while the tank is full.
    Without it, a level of 100 % counts as full.
  - Full, the pill turns red and becomes the **Emptied** button. By default it turns off a
    Tank full boolean or presses a Tank full button; **When the tank is emptied** can run any
    other action instead.
  - The tank shows when + and − sit beside the dial (the default). Without a tank entity the
    panel is unchanged.

### Fixed
- **Climate dial: the target no longer changes when a touch is taken over.** The ring used to set
  the target the moment a finger touched it, so swiping the app away or starting to scroll on the
  ring moved the setpoint. A tap now sets it when you lift your finger, a drag starts after 6 px of
  movement, and a touch that starts on the bottom edge of the screen is ignored.

## 0.78.0 — 2026-11-16

No more lights switched by accident when you swipe the app away, and a wave for any fill level.

### Breaking changes
None.

### Added
- **Glance tile, percent variant: surface** (Auto, Wave, Still). Auto keeps today's behaviour:
  a wave for humidity and moisture, a still surface for everything else. Wave gives any
  level a moving surface, such as a dehumidifier's water tank. Set it in the visual editor.

### Fixed
- **Tiles with a slider no longer switch when the touch is taken over.** Swiping up to close
  or switch the app, the back gesture or the page starting to scroll used to count as a
  tap on the light under your finger, on iOS and on Android. Now only lifting your finger
  is a tap, nothing fires when the app goes away under it, and a touch that starts on the
  bottom edge of the screen (the home bar) is ignored.

## 0.77.0 — 2026-11-15

A weekly scheduler card, a hold duration for RoomMind rooms, and motion that answers your touch.

### Breaking changes
None.

### Added
- **Weekly scheduler card** (`custom:materia-weekly-scheduler`): an M3 card over Home Assistant
  schedule helpers, with a full visual editor.
  - An overview of every group, then a day bar per group: switch days with the day buttons,
    the arrows or a swipe.
  - Tap a period to edit it in a sheet; ±15 min buttons, "repeat on" for the days that share
    it, and a line that says what will happen. Every change can be undone.
  - Hold a period on the day bar to drag its start, its end or the whole period, in
    15-minute steps. Hold on empty time to draw a new one.
  - Presets per group and whole-home plans that apply one pattern to every room at once.
  - A RoomMind thermostat (`climate.roommind_<area>`) is recognised by itself: its periods
    store a temperature, and outside them RoomMind's eco temperature applies.
  - Lights, switches and other things you switch on go off again at the end of a period by
    default.
- **Climate panel: how long a manual change holds** on a RoomMind room. While a change holds,
  the panel shows what is held and until when, with "Until <next change>", 1 h, 2 h and 4 h,
  and **Back to schedule**. The editor sets the default hold and can hide the choices.
- **Tabs:** a selected tab, a primary preset and a secondary variant; each tab's card has the
  shared nested card editor.
- **Button group:** springs back on touch and can give every button the same width.
- **Weather glance:** shows a warning that starts within 24 hours, with its start time.

### Changed
- **Pressed states you can see on touch** across list rows, hero, weather, headings, time
  input, pills and more, held briefly so a quick tap still shows.
- **Motion follows the M3 tokens everywhere:** menus, expanders, tabs, checkboxes, switches,
  tile-grid selection and arriving alerts. Sheets enter quickly and leave faster, without
  overshoot.
- **Card picker:** every card has an example; the media source card describes itself instead
  of showing an empty preview, and the carousel alias no longer appears twice.

### Fixed
- **Button group:** a tapped button no longer keeps its hover tint on a touch screen; the
  pressed layer is 10 % and the focus ring is M3's (3 dp, outside the shape).
- **Humidifier:** better contrast on the on-state control.
- **Reduced motion** is respected in the hero shell and the lock.

## 0.76.17 — 2026-11-11

A Needs-attention editor that shows what you're editing, and no flash on load.

### Breaking changes
None.

### Added
- **The editor preview shows the open rule,** whether or not it holds right now, and follows
  your edits. A robot-vacuum item without alerts shows a sample item.

### Fixed
- **No flash on page load:** a card that uses "Later" waits for the put-off list before it
  shows anything, so put-off items no longer appear for a moment on every load.

## 0.76.16 — 2026-11-11

Clearer Needs-attention details.

### Breaking changes
None.

### Fixed
- **A rule on several entities always says which one matched,** also when only one does
  ("iPad Battery Level 8 %" instead of just "8 %").

### Changed
- **"Put off until" names the day** when it isn't today: "tomorrow 15:18", "Thu 15:18".

## 0.76.15 — 2026-11-11

A second button per Needs-attention item.

### Breaking changes
None.

### Added
- **Needs attention: an optional second button per rule** (for example "Disarm" plus
  "Cameras" on an alarm), shown as an outlined button next to the first.

## 0.76.14 — 2026-11-11

Needs attention explains itself without templates.

### Breaking changes
None.

### Changed
- **An empty detail line says what triggered the rule:** for a rule on several entities, the
  ones that match now, with their value ("Spots remote 18 % · Lamps remote 12 %"); for one
  entity, its value ("12 %"). Templates still work, now in Home Assistant's multi-line
  template editor.

## 0.76.13 — 2026-11-11

Card editors open reliably again.

### Breaking changes
None.

### Fixed
- **Editors no longer break when another add-on carries Materia editor parts.** A bundle that
  registered its own copy of, for example, the colour picker made Materia's whole editors file
  fail, so no Materia card could be edited visually. Parts that are already registered are now
  skipped.
- **An outdated page after an update says so:** when the editors file of an older version is
  gone, the card editor asks you to reload the page instead of showing a module-loading error.

## 0.76.12 — 2026-11-11

Clearer robot-vacuum items, and an optional heading for Needs attention.

### Breaking changes
None.

### Added
- **Needs attention: optional heading** above the items ("{n}" is the count). It lives inside
  the card, so it appears and disappears with it.
- **Robot vacuum item: "Only errors".** Shows just the red alerts (vacuum error, dock error,
  water shortage); worn parts and water tanks stay on the vacuum's own page.

### Changed
- **Vacuum maintenance texts say more:** "Clean the robot's sensors (cliff and wall sensors)"
  instead of "Clean the sensors", and worn parts tell how pressing they are ("due now",
  "3 h left", "4 % left"). In Needs attention the item also names the machine.

## 0.76.11 — 2026-11-11

Needs attention becomes a carousel with "Later", and is much easier to set up.

### Breaking changes
- **materia-attention is always a carousel now.** The one-line summary that opened a sheet is
  gone, and with it the `title` option (ignored if still set). Existing rules keep working
  unchanged.

### Added
- **Carousel:** one roomy card per item, swiped (or dragged with a mouse) sideways, the next
  one peeking in; the dots underneath carry each item's level.
- **Later, per rule:** an optional "Later" button hides an item for you only (on all your
  devices), by default for a day; each rule can set its own duration. Kept in Home
  Assistant's own per-user store, so no helpers. While something still needs attention,
  put-off items stay at the end of the carousel in a greyed-out look with "Show now"; their
  fix button stays available.
- **A put-off copy:** give the card a name and add a second copy lower on the page set to
  "Only put-off items". When everything has been put off, the main card hides and that copy
  takes over; both switch live.
- **Simpler rules in the editor:** pick what to watch, then "Shows when it is on / off /
  below … / above … / (state) … / unavailable", with Home Assistant's own state picker. HA's
  full condition editor stays available as "Custom conditions". An item without text or icon
  uses the entity's name and icon.
- **"For at least N minutes":** a rule can wait until its entity has been in that state that
  long ("the fridge door has been open for 3 minutes"), using the entity's own last change,
  so no helper.

### Changed
- **One drag helper:** the carousel card, the hourly forecast and the attention carousel share
  the same mouse dragging (with momentum or snapping).

## 0.76.10 — 2026-11-11

The needs-attention card gets its designed look, and single-zone players get simpler header buttons.

### Breaking changes
None.

### Changed
- **Needs attention uses Materia's colour roles:** soft tinted rows, full-strength badges and
  quick-action buttons (error for urgent, the warning role for soon, neutral for info) and
  normal-coloured text, so it reads well in light and dark. Urgent rows are tinted more
  strongly than "soon".
- **A power menu with one player is a plain on/off button:** no dropdown with a single switch
  in it (single-zone players such as a Cambridge streamer).

### Added
- **Media header: inputs as a menu.** New option "Inputs as a menu" opens the player's inputs as
  a dropdown (like the power menu) instead of stepping through them on each tap.

## 0.76.9 — 2026-11-11

A new "needs attention" card, and every vacuum card now reads the vacuum the way the hero does.

### Breaking changes
None. A materia-card or glance tile showing a vacuum now shows the hero's status line
(e.g. "Docked · Last cleaned 3 hours ago") instead of the bare state.

### Added
- **materia-attention (Needs attention):** a list of rules, each shown only while its
  conditions hold (HA's own condition editor), most urgent first. One item shows in full
  with an optional quick action; several collapse into one summary row (overlapping icons,
  a count, the names) that opens every item in a bottom sheet. Items clear themselves when
  their conditions stop holding, and the card hides itself when nothing needs attention.
  A "Robot vacuum" item brings in that vacuum's own alerts from the vacuum hero (errors,
  water tanks, worn parts with their reset button). Fully editable in the visual editor.

### Changed
- **One reading of a vacuum, shared:** materia-card rows and the glance tile's vacuum
  variant use the vacuum hero's logic (working state, status, room, last clean, errors)
  instead of their own.
- **Weather warnings are sorted:** current before upcoming, then the most severe, so a red
  warning is never listed under an orange one.

## 0.76.8 — 2026-11-11

Arrival times can be set from a computer again, and switchless expanders match their neighbours.

### Breaking changes
None.

### Fixed
- **A "Not set" date-and-time works on desktop browsers:** the picker now starts on today at
  the next full hour. Desktop Chrome filled in only the date of an empty field, so a pick
  never became a value and nothing was saved.
- **An expander without a switch uses the plain card colour** instead of the lighter "on"
  tint, so it matches the navigation rows next to it. Expanders with a switch keep their
  on/off tones.

## 0.76.7 — 2026-11-11

The time input's picker is easier to hit and no longer starts in the year 2000.

### Breaking changes
None.

### Fixed
- **A click anywhere on a time-input row opens the picker,** on computers as well as phones.
- **A "Not set" date-and-time opens the picker on today** instead of on the cleared value
  (1 January 2000), and moments in the past can no longer be picked.

## 0.76.6 — 2026-11-11

A quarter smaller: the visual editors now load only when you open one.

### Breaking changes
None for dashboards. Manual installs (without the Marketplace) must copy every `.js` file in
`dist/` next to `materia.js`, not only `materia.js`.

### Changed
- **Editors load on demand:** the card editors and their translations moved to a separate
  file next to `materia.js` (`materia-editors-<hash>.js`), fetched the first time someone
  opens a card editor. The main file went from 340 KB to 261 KB gzipped.
- **Clearing a date-and-time** (time input and the schedule card's date & time mode) writes
  2000-01-01 00:00 instead of now: an `input_datetime` can't be empty, and this way no
  automation on the helper can fire from a cleared value, whatever its offset.

### Fixed
- **A "Not set" date-and-time row opens the picker on every browser,** Safari included; the
  tap now lands on the date field itself.
- **The expander stays open in the card editor's preview,** instead of folding shut after
  every change.

## 0.76.5 — 2026-11-11

### Breaking changes
None.

### Added
- **`materia-time-input` clear button:** a date-and-time row that holds a moment gets a ×
  that clears it (sets the helper to now). `clearable: false` hides it.

### Fixed
- **Nested card editors stuck on "Loading card editor…"** (expander, panel host, stack,
  switcher, tabs, climate panel): Home Assistant can hand back its stack card before its code
  has loaded; Materia now waits for it and retries instead of hanging.
- **`materia-time-input`:** a date-and-time in the past shows "Not set" instead of the old
  moment.

## 0.76.4 — 2026-11-11

### Breaking changes
None.

### Added
- **Expander `collapsible: false`:** a grouped card whose cards always show, with no
  chevron and no fold; the header keeps its live subtitle (e.g. a mode and an arrival
  moment above a button group and a time row).

### Fixed
- **Expander hairline:** it has room on both sides now, instead of touching the switch.

## 0.76.3 — 2026-11-11

Expandable switch rows that look expandable, and no colour flash on the media card.

### Breaking changes
None.

### Fixed
- **Expander chevron:** it used an icon the Material Symbols set doesn't have, so it drew
  nothing. It is a standard chevron now, with a hairline before the switch when the row
  has both, so a switch row that holds settings reads as expandable.
- **Expander switch alignment:** the switch sits 14 px from the edge, like a
  `materia-switch` row, so stacked rows line their switches up.
- **Media card colours on load:** `materia-art-scope` applies the colours a player had last
  time straight away and replaces them once the cover is analysed, instead of showing the
  dashboard's default colours for a moment.

## 0.76.2 — 2026-11-11

The compact time row can now hold a date and a date-time as well.

### Breaking changes
None.

### Added
- **`materia-time-input` follows its helper:** an `input_datetime` with date and time gets a
  date-time picker, a date-only helper a date picker, and a time-only helper the time picker
  as before. A compact way to set, for example, an arrival moment in a row.

## 0.76.1 — 2026-11-11

A schedule card you can set up without YAML, a climate panel that shows only the modes you
use, and the weather warning moved to the glance's second line.

### Breaking changes
None. Existing schedule, climate and weather cards keep working as they are.

### Added
- **Schedule card: "What is this card for?"** The editor starts by asking, then shows only
  the fields for that choice:
  - **Set a date & time** (`presentation: datetime`, `datetime_entity`): stores the chosen
    moment in an `input_datetime` helper and runs nothing. Automations can trigger on the
    helper, also hours before it. The card shows the moment while it is ahead and
    "Not set" once it has passed; Clear sets the helper to now.
  - **One moment** (`presentation: moment`, `steps`): pick a date and time, and the steps
    run then (each optionally before or after it); it clears itself after the last one.
  - **Manager** and **picker for your own action**: as before.
- **Schedule card: visual editors for everything** that used to be YAML: steps, plans,
  quick picks, triggers, devices and their actions, and window start/end actions.
- **Climate panel: `hvac_modes`** limits the mode bar to the modes you choose (none
  chosen: every mode the thermostat offers); `show_modes: false` hides the bar.

### Changed
- **Weather glance:** an active weather warning (`alerts_entity`) now leads the second
  line as a coloured pill ("Oranje · Wind"); the condition keeps the first line.
- **Schedule card:**
  - The idle card shows its title and icon (`icon`, default a calendar clock).
  - Steps show the service's and entity's names, and when they run ("3 h before").
  - Quick picks and triggers only appear when configured on the new purposes.

### Fixed
- **Schedule card:** a one-time Scheduler entry left behind because Home Assistant was down
  at its moment no longer reads as "scheduled".

### Known issue
- In a schedule step's action editor, Home Assistant's service field can look empty even
  though the service is set; the row above it shows the chosen service, and saving works.

## 0.76.0 — 2026-11-11

Weather warnings on the dashboard, and a weather glance that leaves out values with
nothing to say.

### Breaking changes
None.

### Added
- **`materia-alerts`:** weather warnings from an entity's `warnings` attribute, such as the
  IRM KMI warning sensor.
  - One row per warning, coloured by level (yellow, orange, red), with when it applies.
  - A tap shows the full text; `expanded: true` shows it right away.
  - `show: active` hides upcoming warnings; `max` caps the number of rows.
  - With nothing to show the card hides itself and leaves no gap, so it can sit on a home
    screen.
- **Weather glance `alerts_entity`:** while a warning is active, its first line shows it
  ("Code oranje · Wind") with the warning icon in its level colour.

### Changed
- **The weather glance hides values that say nothing:** no pollen, no rain (0 mm) and
  UV 0. Turn `hide_quiet` off to show them again.

## 0.75.0 — 2026-11-09

The power menu becomes a regular menu: `materia-menu` gets a list mode, a button whose
menu holds a switch per entity, so a power menu can also carry other switches, such as a
zone link.

### Breaking changes
- **`materia-power-menu` is removed.** Use `materia-menu` in list mode (`mode: list`, or
  just `items:`) with `icon: mdi:power` and `color: error`.
- **`materia-media-header` `power_entities` is replaced by `power_menu`,** a
  `materia-menu` list config: `power_menu: { items: [...] }`.
  - Before: `power_entities: [media_player.a, media_player.b]`.
  - Now: `power_menu: { items: [media_player.a, media_player.b, { type: divider }, { type: all }] }`.
  - "All off / All on" is no longer added on its own: add a `{ type: all }` row.

### Added
- **`materia-menu` list mode:** an icon button (`icon`, `color`, `variant: kiosk`) whose
  menu has rows:
  - a switch per entity: players, switches, input booleans, lights, fans;
  - `{ type: divider }`;
  - `{ type: all }`: "All off" while a row is on, else "All on". Rows with
    `in_all: false` are left out.
- **Visual editor:** a choice between the two menu kinds, and a row list for list mode and
  for the media header's power menu, in English and Dutch.

### Fixed
- **Editor rows** in the power list show the entity's name instead of its id.

## 0.74.1 — 2026-11-08

Every card and option can now be set up in the visual editor, nested cards included,
and the editors speak your Home Assistant language (English or Dutch).

### Breaking changes
None.

### Added
- **Visual editors for nested cards:**
  - `materia-panel-host`: layout, the cards, and each panel (heading, head row,
    head-row actions, content cards), all without YAML.
  - `materia-stack`, `materia-switcher` (name, value and card per tab), and the kiosk
    panels of `materia-art-scope`.
  - The power list of `materia-media-header`, with a name per player.
  - Card lists let you add, edit, reorder and remove cards with Home Assistant's own
    card picker, and show each card by name.
- **Fields for options that were YAML-only**, such as the tile grid's `active` matching
  (entity and attributes).
- **Translations:** every editor label, hint and choice in English and Dutch, following
  the user's Home Assistant language (English when it is another language).

### Fixed
- **The time input editor opens again;** it showed an error instead of its fields.

## 0.74.0 — 2026-11-08

The media family becomes composable: small generic cards that build today's Arcam
volume panels, kiosk and phone drawer without device-specific code, and work for any
media player.

### Breaking changes
- **`materia-volume-knob` is removed.** Compose the same panel instead:
  - **One player:** `materia-volume` (styles `knob | arc | tap`, `column`).
  - **Zones:** `materia-switcher` (`bar: tabs | connected`, one card per tab), or a
    `materia-stack` row of `materia-volume` columns.
  - **Link control:** `materia-toggle-chip` (chip or `variant: switch`) in the panel's
    `actions:`.
- **`materia-art-scope` `volume:` block is removed.**
  - Define a `volume` panel on the panel host instead.
  - Give `materia-media-header` its `power_entities` list for the power menu, which no
    longer comes from the volume zones.
- **`materia-art-scope` `panel_mode: inline` is removed.** Wrap the cards in
  `materia-panel-host` (`mode: inline | sheet`).
- **Panel entries are full card definitions.** A `panels:` entry is now a card,
  `{ heading, actions, card }` or `{ heading, actions, cards }`. It is no longer a set of
  options merged into the card a button asks for.
  - Before: `panels: { volume: { style: tap } }`.
  - Now: `panels: { volume: { heading: Volume, cards: [...] } }`.
- **Panel content no longer draws its own panel heading or close/back buttons;** the host
  draws them. The `in_panel`, `in_sheet` and `panel_back` flags are gone.
- **The scope context event is renamed** from `materia-volume-context` to
  `materia-scope-context`. This only matters for custom code that listened for it.

### Added
- **Panels:**
  - `materia-panel-host` hosts named panels inline or as a bottom sheet, with a timeout
    and a second tap to close.
  - The `materia-panel` tap action works on any button, chip or tile:
    `{ action: materia-panel, panel: id }`.
  - A panel's head row takes `actions:` cards; `head: false` hides the row.
- **`materia-volume`:** one player's volume (knob, arc, tap) with the old card's
  physics, haptics, limit and hold-to-repeat.
- **`materia-switcher`:** a tab bar over one card slot. Each tab has a name, a live
  value (template) and a card.
- **`materia-toggle-chip`:** a chip or labelled switch for any on/off entity, with
  templated labels.
- **`materia-stack`:** cards in a row or column that fill the available space (mixers,
  panels).
- **`materia-power-menu`:** a power button with a menu holding a switch per player and
  all off/on; it also fits in a toolbar or a panel header.
- **`materia-media-source`:** a source button that cycles through the sources (or picks
  one from a menu, `mode: menu`). `materia-media-header` is now built from these two
  parts and looks the same.
- **`materia-tile-grid`:** a generic image or icon grid with actions.
  - Options: `tile: logo | cover`, `tile_background`, and `active` matching on chosen
    attributes.
  - `materia-station-grid` stays as an alias.
- **`attributes:`** maps the non-standard player attributes (`volume_steps`, `limit`,
  `controls`, `live`, `transition`, `input`, `steps`) per card or per art scope.
  Defaults are unchanged.
- **Schedule:** in window mode, an existing Scheduler window shows on the strip right
  away.

### Fixed
- **The auto-sized media cover no longer resizes on page load.** It starts at the size it
  last had for that player on that page, and its first fit doesn't animate.
- **Panel content fills the panel height,** so slider columns no longer collapse.
- **A kiosk that is too narrow for its side column** opens its own panels as bottom
  sheets.

## 0.73.0 — 2026-11-08

The expressive media family: a phone player, a kiosk with side panels, volume per zone, and
a set of fixes from living with it on a wall tablet.

### Breaking changes
None. Every option from 0.71.7 still works the same way:
- `materia-media` without `variant` keeps its tap → more-info and its numeric `art_size`.
- `materia-button-group` keeps `group: connected | standard`.
- `materia-tabs` keeps its markup.

Only new options and new card types were added.

### Added
- **Media cards**:
  - `materia-media` (player variant, auto-fitting cover art);
  - `materia-media-header` (title, zone and power menu);
  - `materia-media-progress` (M3 wavy progress bar with track, handle and stop indicator);
  - `materia-art-scope` (stack and kiosk layouts).
- **Kiosk side panels** for volume and stations:
  - `panel_mode: inline` swaps the cards in place for the volume or stations view, with a
    back arrow;
  - the panel timeout is configurable, including for inline panels.
- **Volume `tap` style**: an M3 Expressive slider with active track, handle, inactive track
  and stop dot.
  - The slider can be dragged.
  - `zones_view: side` gives one slider column per zone under a single header.
- **Power menu** in the media header: a switch per zone plus all on/off (`show_power`).
  - It opens in the top layer, so swipe cards and scopes can't clip it.
- **Power transition** while a player turns on or off ("Opstarten…" / "Uitschakelen…").
  - While off, the title shows the device name instead of the last source.
- **Resting animation**: a continuous shape morph in the cover area while the player is off.
- **Optimistic controls**: play/pause, shuffle, repeat and seek respond at once, without
  waiting for the player.
- **`materia-tabs`**: `max_height` per tab narrows taller content (maps, cameras) until it
  fits.
  - Accepts px, `NNvh`, or a list (the smallest wins).
- **`station-grid`**: `logo_fill` fills the tile with the station logo.
- **Colours**: alarm (home / armed away / armed home) and Christmas colours in the packaged
  `custom_colors.json`.
- **Docs**: the M3 Expressive guide and agent instructions.

### Changed
- **Volume range**: volume controls span 0 … limit; the excluded range above the limit is no
  longer drawn.
- **Volume numbers removed**:
  - the "/ 99" and percentages are gone;
  - the toolbar's volume button reads "Volume" and is disabled while the player is off.
- **Zone names**: the header names the zone only when the zones differ.
- **Kiosk side panels**: all share one height (80 %, centred); stations scroll when short.
- **Progress track**: the remaining part of the progress bar uses the secondary container
  colour, per spec.

### Fixed
- **Progress track missing**: the track, handle and stop dot were built as HTML inside an
  SVG and never drew.
  - They are SVG now and redraw when the bar's width changes.
- **Progress after reload**: the position no longer starts over on every page load.
  - The player's own `live` attribute now wins over the rolling-end latch.
- **Cover pulsing**: auto cover art no longer pulses or resizes between tracks; covers swap
  once the new image has loaded.
- **Swipe-card dots**: auto art keeps space free below the player, so the dots don't
  overlap it.
- **Transport buttons**: previous/next stay through a track change instead of collapsing to
  one button.
- **Shape morph**: runs on the page clock, so it no longer hitches or snaps back on
  re-attach.
- **Solo volume ring**: on the kiosk it no longer stretches to the full row width.
