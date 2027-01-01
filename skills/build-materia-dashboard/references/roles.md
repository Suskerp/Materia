# Colours, options and actions

**Contents:** [Colour roles](#colour-roles) · [Shared options](#shared-options) ·
[Sizes in a section](#sizes-in-a-section) · [Actions](#actions)

## Colour roles

A colour in Materia is a job, not a paint. The theme decides how it looks, in
light and in dark. Leave colours out first: a card knows the colour of a lamp,
lock or thermostat, and shows by itself when it is active.

| Job | Background (`color`) | Text and icon (`color_on`) |
|---|---|---|
| Main accent | `--md-sys-color-primary-container` | `--md-sys-color-on-primary-container` |
| Calm accent, selected | `--md-sys-color-secondary-container` | `--md-sys-color-on-secondary-container` |
| Second accent | `--md-sys-color-tertiary-container` | `--md-sys-color-on-tertiary-container` |
| Error, danger | `--md-sys-color-error-container` | `--md-sys-color-on-error-container` |
| Warning | `--md-sys-cust-color-warning-container` | `--md-sys-cust-color-on-warning-container` |
| Lamp on | `--md-sys-cust-color-light` | `--md-sys-cust-color-on-light` |
| Device on | `--md-sys-cust-color-device` | `--md-sys-cust-color-on-device` |
| Heating | `--md-sys-cust-color-climate-heat` | `--md-sys-cust-color-on-climate-heat` |
| Cooling | `--md-sys-cust-color-climate-cool` | `--md-sys-cust-color-on-climate-cool` |

- Always set the pair from one row, so the text stays readable.
- Lines and bars without text use the accent itself: `--md-sys-color-primary`.
- For bars that mean good or bad:
  `var(--md-sys-cust-color-scale-green, #5E9E50)`, also `yellow` (`#C9A227`).
  Keep the hex value after the comma as a fallback. That is the only place for
  a hex value.
- The user asks for a colour, such as "green"? Take the role that means it. If
  none does, use the `scale` colours above. Say so when the colour already
  means something else on that dashboard.
- `materia-glance-tile` and some others also have `accent`: the colour of the
  bar or line only. `color` and `color_on` change the whole tile.
- `color: transparent` on a `materia-switch` gives a row without a background
  that lines up with subtitle headings.

## Shared options

Not every card has every option. Check the option table.

| Option | Role |
|---|---|
| `entity` | What the card shows and controls |
| `name`, `subtitle` or `secondary` | Text. The state is shown when it is left out |
| `icon` | `mdi:…`, or `m3o:…` and `m3of:…` with Material Symbols |
| `color`, `color_on` | The colour pair, see above |
| `rules` | A color and an icon by state, see below |
| `active_state` | The state that counts as "on", when it is not the usual one |
| `variant` | How it is drawn: kind of tile, or button style |
| `size` | Height step from the design system. Take the smallest that works |
| `flat` | No background, for a row inside another card |
| `tap_action` | What a tap does |
| `grid_options` | Space in the section |

`rules` is a list. The card uses the first rule that fits. Each rule has a test, and a
`color`, an `icon` or both. On `materia-card`, a rule can also have a `subtitle`. The text color follows the color. Use `rules`
instead of a template in `color` and `icon`.

```yaml
rules:
  - below: 18
    color: var(--md-sys-cust-color-climate-cool, #D3E8FF)
    icon: mdi:snowflake
  - above: 18
    below: 24
    icon: mdi:thermometer
  - state: unavailable
    icon: mdi:thermometer-off
  - template: "{{ is_state('sun.sun', 'below_horizon') }}"
    icon: mdi:bed
```

With `above` and `below` in one rule, the two limits also fit.

These cards have `rules`:

- `materia-card`
- `materia-room`
- `materia-switch`
- `materia-hero`
- `materia-level`
- `materia-expander`
- `materia-glance-tile`
- `materia-pill`

Heights of `size` for buttons and button groups: `xs` 32, `s` 40, `m` 56, `l` 96
and `xl` 136 px. Use `s` or `m`. The larger ones are for one important action.

Button styles, from strong to quiet: `filled`, `tonal`, `outlined`, `text`. At
most one `filled` button per card.

## Sizes in a section

A section is 12 columns wide.

| Wanted | `grid_options` |
|---|---|
| Two beside each other | `{ columns: 6, rows: 1.5 }` for `materia-card`, else `rows: auto` |
| Full width | `{ columns: 12, rows: auto }` |
| Full width of a wide section | `{ columns: full, rows: auto }` |

Cards beside each other get the same `rows`.

## Actions

| `action` | Role |
|---|---|
| `toggle` | Switch the entity |
| `more-info` | Home Assistant's own details window |
| `navigate` | Another page: `navigation_path` |
| `perform-action` | Run an action: `perform_action`, `target`, `data` |
| `materia-panel` | A pop-up: `cards` (or `card`) and a `heading`. Or `panel`, the name of one in a surrounding `materia-panel-host`. `size: fullscreen` fills a phone, for long content such as a schedule |
| `none` | Nothing, for a card that only shows |

Add `confirmation: { text: "…" }` to an action that needs a question first.
