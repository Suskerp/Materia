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
Material Symbols. `mdi:` always works. No access to Home Assistant? Say which
entities and versions you assumed, and that nothing was checked on a screen.

**3. Choose** by the job, not by the look. Take the smallest card that does it.
Mistakes that happen often:

- Several `materia-card`s stacked to choose one value. That is a
  `materia-button-group`.
- A pop-up for three choices. Put a button group or menu on the page.
- A gauge that answers no question. Use a `plain` tile.

**4. Plan.** Show it with the real names and values, at phone width. Wait for a
yes.

**5. Build**, with the rules under "Layout".

**6. Check** with the list at the end. Fix what you find and check again. Stop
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
- **About three to five blocks on a page.** With more blocks, combine or move some.
- **Each fact is there one time.** The same number in two cards is one card too many.
- **No tabs on a page that can be one short page.** A tab hides the other half.
- **Show only what is true and known.** Leave a value out while no meter measures it.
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
- A wall tablet can show complete devices on its first page, because it stays on that page. Ask the
  user which form the page has when it is not clear.

## Layout

- Use `type: sections` with one `type: grid` section per subject.
- Put **separate cards** in the section, not one large stack. The user can then
  move and edit each card.
- Order: what needs attention, status, controls, then history and settings.
- A page behind a card is `subview: true`, so the back button works.
- Rarely needed detail goes behind a fold or a pop-up. Tall content, such as a
  map, goes in a pop-up.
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
        icon: mdi:light-recessed
        show_slider: true
        grid_options: { columns: 6, rows: 1.5 }
      - type: custom:materia-card
        entity: light.reading_lamp
        name: Reading lamp
        icon: mdi:floor-lamp-outline
        grid_options: { columns: 6, rows: 1.5 }
```

A pop-up needs no other integration:

```yaml
type: custom:materia-card
name: Zones
icon: mdi:heating-coil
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

The sections of a `materia-climate-panel` fold open or open a pop-up. That is
one `section_mode` for the whole card, `fold` or `link`. They take settings
only, such as switches, menus and button groups.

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
- [ ] Edges line up, and nothing moves while the page loads
- [ ] Page reloaded after a Materia update (close the app fully)
```
