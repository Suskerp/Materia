---
name: build-materia-dashboard
description: Builds, extends, restyles and reviews Home Assistant dashboards made with Materia cards (custom:materia-*). Explains what each card, colour role and option is for, how to lay out a page, and what to do instead of card-mod. Use when adding a page or card, choosing between Materia cards, fixing spacing, alignment, colours or jumping cards, replacing card-mod, or moving a dashboard from other custom cards to Materia.
---

# Building a dashboard with Materia

Materia is a Material 3 Expressive card library for Home Assistant. You put its
cards together. You do not restyle them.

## Three rules

1. **Look options up, never guess them.** An invented option is ignored or
   gives an error.
2. **No card-mod on a Materia card.** Missing something? Send a feature request
   first (see below).
3. **Change only what was asked**, and keep a way back.

## Where to look

| Question | Read |
|---|---|
| Which card, and what is it for? | [references/cards.md](references/cards.md), before you choose one |
| Which colour, option, size or action? | [references/roles.md](references/roles.md), before you set one |
| The exact options of a card | `README.md` in the repository |
| A card without a table there | [references/options.md](references/options.md) |
| How cards are combined | `docs/examples/dashboard.yaml`, a complete dashboard |
| Is an option in the installed version? | `CHANGELOG.md` |

Repository: https://github.com/Suskerp/Materia. Raw files:
`https://raw.githubusercontent.com/Suskerp/Materia/main/<path>`.

## Steps

Copy this list and tick it off:

```
- [ ] 1. Read the live dashboard and save a copy
- [ ] 2. Check the entities, the Materia version and the theme
- [ ] 3. Choose a card for each job
- [ ] 4. Show the plan, if it is a new page or a large change
- [ ] 5. Build
- [ ] 6. Check, fix, check again
- [ ] 7. Report
```

**1. Read.** Take the dashboard as it is now, not a copy from earlier. Follow
its order, names and style.

**2. Check.** Every entity must exist: look at its real state and attributes.
Colours need the theme from the README, and `m3o:` and `m3of:` icons need
Material Symbols.

Choose an `m3o:` or `m3of:` icon first. Use `mdi:` only when Material Symbols
has no icon for it, or is not installed. A name that does not exist draws
nothing and gives no error, so look at each new icon.

No access to Home Assistant? Say which entities and versions you assumed, and
that nothing was checked on a screen.

**3. Choose** by the job, not by the look. Take the smallest card that does it.
Mistakes that happen often:

- Several `materia-card`s stacked to choose one value. That is a
  `materia-button-group`.
- A pop-up for three choices. Put a button group or menu on the page.
- A gauge that answers no question. Use a `plain` tile.

**4. Plan.** First list what the page shows now: each value, control and link. Then show the plan
with the real names and values, at phone width. Say what moves and what goes away. Include the
hard cases: many rooms or modes, long names, and a device that is planned. Wait for a yes on each
point. A point without an answer is not approved.

**5. Build** what was approved, with the approved plan open. Use the rules under "Layout".

**6. Check** with the list at the end, and beside the approved plan. Is something wrong? Look for
the same fault on the other pages too. Fix what you find and check again. Stop
only when nothing is left, or when you can say what is.

**7. Report** what changed, what you could not check, and which wish has no
option yet.

## No card-mod: send a feature request first

Never add `card_mod` to a `custom:materia-*` card. The `styles` option of
`materia-card` is not a way around this rule. Such CSS depends on the inside of
the card, so an update breaks it. It also works after the card is drawn, so the
page jumps while it loads.

When something does not look right:

1. Is it the right card? See [references/cards.md](references/cards.md).
2. Is there an option? See the README.
3. Neither? **Stop and tell the user.** Leave the card as it is, and offer a
   text for https://github.com/Suskerp/Materia/issues. The user sends it.

A good request says what the user wants to do, not which CSS would do it.
Something that is broken is a bug report, separate from a request.

**Example.** The user says: "Make these three cards for Off, Eco and
Performance smaller."

- Wrong: `card_mod` with `height: 56px`.
- Right: one `materia-button-group` with three options. It is a choice.

**Example.** The user says: "I want the title of this card on two lines."
There is no option for it.

- Wrong: a workaround, without saying so.
- Right: "Materia has no option for this. A shorter name or a wider card does
  work. Shall I write a feature request?"

> **Feature request: a long name on two lines**
> I want to read the full name of a device in a narrow column. Now it is cut
> off. Card: `materia-card`, version: (the installed one).

card-mod is only for cards of others that have no option for it.

## A page asks for little thinking

Judge a page first by how much a person must hold in the head. Then by how much it shows.

- **Answer first.** Write down the one or two questions that people open the page for. The top of
  the page answers them without a tap.
- **The control that is used most is on the page**, visible without scrolling on a phone.
  Settings and controls that are used now and then are in a pop-up.
- **Details are behind the thing they are about.** A tap on the battery opens all about the
  battery: limits, history and totals. Do not put them below it on the page.
- **About three to five blocks on a page.** With more blocks, combine or move some. A block is
  what the eye sees as one thing: a card, a joined stack or a loose row of buttons. Count them.
- **Each fact is there one time.** The same number in two cards is one card too many.
- **No tabs on a page that can be one short page.** A tab hides the other half.
- **Show only what is true.** Never fill in a value that no meter measures. Is the meter planned?
  Design the page for the home as it will be, and ask if the value waits or stands there with
  "example" in its name.
- Not sure what is used most? Ask the user. Do not guess from what the device offers.

## A main page is for navigation

There are two kinds of pages. Decide which kind a page is before you choose its cards.

**A main page** takes a person to the right place. Examples are the first page of a phone, and a
page with rooms or devices. It can have:

- the state of a device in one line, in a card that opens the page of that device
- what needs attention now
- a few controls that are one simple tap, such as a light or a scene

A main page does not have:

- a complex device with all its controls, such as a thermostat with modes, a vacuum with rooms or
  a charger with limits
- settings, schedules and limits
- buttons for the details of a device
- history and long lists

**A subview** has all of that, for one device or one subject (`subview: true`).

- Does a device on a main page need a second control? Then give it a subview.
- **Do not open a complete device in a pop-up on a main page.** It is the same crowded page in
  a smaller space. It covers the page below, its own menus open as a second layer, and the
  back button and a link cannot reach it. Do not offer it as an alternative either.
- A wall tablet can show complete devices on its first page, because it stays on that page. Ask the
  user which form the page has when it is not clear.

## The page of one device

A person opens this page to see the state, to do one thing, or to change a setting. Give each of
these one block, in this order:

1. **State and main action, in one card.** A `materia-hero` with the state in words, and one
   `materia-button` in its `cards`. That button is always the next step: turn on, start, stop. It
   changes with the state and keeps its place. Never put the main action below the settings.
   One button is the normal case. Add a second, small tonal button only when the device has another
   action that people really use beside the main one. An oven is an example: it can be ready, and
   then both starting it and turning it off make sense. Many devices do not need it.
   Do not let the card fill up with buttons: one or two is normal, three is the limit. An
   action that does not work in the current mode stays in its place, dimmed (`disabled_when`).
   Put actions that people rarely use in a menu or a pop-up.
   Power is an action, so do not put it between the settings. Leave it out when nobody needs it.
   **Starting something that heats, moves or opens from a distance needs a hold** (`confirm: hold`,
   label "Hold to start"). Turning on and stopping are one tap.
2. **The choice that decides the rest**, if there is one: a connected `materia-button-group`
   when the options fit in one row. With more options or long names, a `materia-menu` at the top of
   the settings. Keep choices in sight when there is space: a menu costs an extra tap.
3. **All settings in one block**: a `materia-stack` with `joined: true`. Show the settings
   that people use, about two to six rows. A setting that belongs to another choice stays visible and
   dimmed (`disabled_when`), so the page never changes its form. Rare settings are in a pop-up. Look up every
   option that the device accepts. An oven has a run time too, not only a temperature.
4. **One related extra**, such as a kitchen timer or a schedule, if people use it here. Its form is
   free: a row below the settings, or a small tonal button beside the title of the page.

**Not everything has to be on the page.** More detail, or an action that is needed for a moment, can
always open in a pop-up (a drawer on a phone) or on another page. Examples are setting a timer,
history, and settings that people change now and then. Use this before you add a block.

More than four blocks is a sign that settings are loose. This is what makes a page look cluttered:

- **Loose rows.** Three settings as three cards are three things to look at. Joined, they are one.
- **Rows of buttons below each other.** One button group on the page, for the choice in step 2.
  Inside the settings block, use rows: a `materia-menu` for a long list, a `materia-level` for a number,
  a `materia-switch` for on and off.
- **A button for each combination**, such as a start button for each time. Choose the value, then
  use the one main button.
- **A second strong button.** One filled button on the page. Another action is tonal, and small.

Other decisions:

- **One device with two functions** is one device: one card on the main page, one page, one state.
  The function is the choice in step 2. Two cards would block each other.
- **Settings that cannot change now**: dim them, and keep their place. The state card says why, in
  words. Do not add a line that explains it. Dim the complete block when nothing in it can change.
- **Settings that can change while the device works** stay active, such as the time of a microwave
  or the temperature of an oven. Look up in the integration or the API what a running program
  accepts, and do not lock everything because it runs. The control must change the running program,
  not only the value for the next start.
- **Page or pop-up?** A device with its own state, a main action and settings always gets a
  page, never a pop-up. A pop-up (`materia-panel`) opens from that page, for one setting or a few
  that belong to one thing, such as a timer or the rare settings.
- **Color:** only the state card gets the color of the state. `climate-heat` for something that
  heats, `climate-cool` for something that cools, `device` for other work, `error-container` for a
  fault. Settings stay neutral.
- **An action that uses a chosen value** needs a script. The data of an action takes no template, so
  save the value in a helper (`input_number`, `input_select`) and let the script read it.

Example, a car charger:

```yaml
- type: custom:materia-hero
  entity: sensor.charger_state
  name: Charger
  title: "{{ states('sensor.charger_text') }}"
  secondary: "{{ states('sensor.charger_session') }}"
  active_state: charging
  active_color: var(--md-sys-cust-color-device)
  active_color_on: var(--md-sys-cust-color-on-device)
  cards:
    - type: custom:materia-button
      entity: switch.charger
      label: "{{ 'Pause' if is_state('switch.charger', 'on') else 'Charge' }}"
      icon: "{{ 'm3of:pause' if is_state('switch.charger', 'on') else 'm3of:play-arrow' }}"
      size: m
      wide: true
      tap_action: { action: toggle }
- type: custom:materia-stack
  joined: true
  cards:
    - { type: custom:materia-menu, entity: select.charger_mode, name: Mode }
    - type: custom:materia-level
      entity: number.charger_current
      label: Limit
      disabled_when:     # the solar mode sets the limit itself
        - { condition: state, entity: select.charger_mode, state: solar }
    - { type: custom:materia-switch, entity: switch.charger_solar_only, name: Solar only }
```

## Layout

- Use `type: sections` with one `type: grid` section per subject.
- Put **separate cards** in the section, not one large stack. The user can then
  move and edit each card. The rows of one settings block are the exception: join them.
- Order: what needs attention, status, controls, then history and settings.
- A page behind a card is `subview: true`, so the back button works.
- Rarely needed detail goes behind a fold or a pop-up. Tall content goes in a
  pop-up. A map goes in a pop-up with `size: fullscreen`, where it does not scroll.
- The same kind of thing gets the same card, size and icon style everywhere.
  Does that mean changing a card the user did not mention? Ask first.
- On a page behind another page, prefer not to use a large `materia-card` with
  an arrow as navigation. Those cards are for going from page to page on the
  first page. Instead:
  - Belongs to the whole page or section: a tonal `materia-button`, `size: s`,
    beside the title (`materia-heading` and the button, 6 columns each).
  - Belongs to one device: a row below that device, in a `materia-stack` with
    `joined: true`. A row that also tells something stays a row with text.
- Cards of the same kind look the same. Can two on a page be confused, such as
  a thermostat and a dehumidifier? Give one of them one small difference with
  an option, such as `icon`, or `slider: icon` of `materia-climate-panel`.
- Do not color only an icon. Leave `icon_color` empty, and color the whole card
  when a state needs it, such as a light that is on.
- No card in a card: use `flat: true` for rows inside another card.
- Short names, in the user's language. In the kitchen the lamp is "Island". No
  explaining sentences, emoji, codes or entity names.

```yaml
type: sections
title: Living room
path: living-room
max_columns: 1        # phone page; 2 when it is also used on a wide screen
subview: true         # only when another page links to it
sections:
  - type: grid
    cards:
      - type: custom:materia-heading
        heading: Lights
        heading_style: title
      - type: custom:materia-card
        entity: light.living_room_spots
        name: Spots
        icon: m3o:lightbulb
        show_slider: true
        grid_options: { columns: 6, rows: 1.5 }
      - type: custom:materia-card
        entity: light.reading_lamp
        name: Reading lamp
        icon: m3o:floor-lamp
        grid_options: { columns: 6, rows: 1.5 }
```

A pop-up needs no other integration:

```yaml
type: custom:materia-card
name: Zones
icon: m3o:heat
tap_action:
  action: materia-panel
  heading: Zones
  cards:
    - type: custom:materia-switch
      entity: switch.living_room_zone
      name: Living room
```

A choice takes its options from an `input_select` or `select`:

```yaml
type: custom:materia-button-group
entity: input_select.house_mode
size: m
```

Any other entity, such as a `water_heater`, needs `options`, each with a
`label`, a `value` (the state that makes it selected) and a `tap_action` that
sets it. Without `tap_action`, a tap only opens the details window.

## Templates

- Many text, icon and colour options accept Jinja. The option table says which.
- Handle a missing value. Write "No reading", not "unknown" and not a false 0.
- Keep the text to one line in every state, so the card keeps its height.
- Is a long template on several cards? Make one template sensor.
- Logic belongs in automations and scripts. A card shows state and starts an
  action.

## Safety

- Never put a code, password or token in a dashboard.
- Never test with a real lock, gate, alarm, oven or heater. Use a helper, or
  let the user do it.
- Opening, unlocking and disarming need a hold, a slide or a confirmation.
- Everything stays editable in the visual editor. Every Materia card has one.

## Checklist

```
- [ ] Read back: only the intended cards changed
- [ ] No error cards, and every entity exists
- [ ] Every option is in the README or in references/options.md
- [ ] No card_mod on a custom:materia-* card
- [ ] Phone and wide screen, light and dark
- [ ] Devices on, off and unavailable
- [ ] No card on a main page opens a complete device in a pop-up: it goes to a subview
- [ ] The page of a device: at most four blocks, one filled button, and it is in the state card
- [ ] Changing the mode hides or moves nothing: what does not apply is dimmed
- [ ] Pressed looks right too, and the page is compared with the approved plan
- [ ] The state card has one or two buttons, never more than three
- [ ] Edges line up, and nothing moves while the page loads
- [ ] Page reloaded after a Materia update (close the app fully)
```
