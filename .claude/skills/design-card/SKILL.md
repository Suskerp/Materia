---
name: design-card
description: Guides the design, build and review of Materia cards, card options, pop-ups and visual editors, following the Material 3 Expressive spec. Use before any visual change in this library, when making mock-ups or alternatives, when a card looks off (alignment, margins, size, colour, animation, jumping), when adding text that needs translation, and when deciding between a new card, a new option or plain configuration.
---

# Designing Materia cards

These rules come from real reviews of real screens. Most were learned by
shipping the opposite first.

Values (colour roles, type, shape, motion, component sizes) are in
[docs/M3_EXPRESSIVE.md](../../../docs/M3_EXPRESSIVE.md). What exists is in
[cards.md](../../../skills/build-materia-dashboard/references/cards.md), every
card with its role. This skill does not repeat them.

Before you start, read §10 to §12 of M3_EXPRESSIVE. The repository is public:
examples, mock-ups and tests use made-up homes, never a real one.

## Steps

Copy this list and tick it off.

```
- [ ] 1. Find the smallest change (section 1)
- [ ] 2. GATE A, before drawing: the three lists
- [ ] 3. Draw it, with the M3 source of each option (sections 2 and 3)
- [ ] 4. GATE B, before building: an answer on each point
- [ ] 5. Build it, with its editor and both languages (sections 4 to 9)
- [ ] 6. GATE C, before you show or release it: the pictures (and section 10)
- [ ] 7. Fix what you found, then repeat step 6 until nothing is left
- [ ] 8. Update the README, the changelog and the `references/` of
         build-materia-dashboard. Run `npm run check`
```

How much of it you need:

| Change | Steps |
|---|---|
| Configuration only | 1, then the `build-materia-dashboard` skill |
| Repair: it should already work or look like this | 1, 5 to 8. Look up the M3 value first |
| Small option or state, one obvious look | All. In step 3, describe it in a few lines |
| New look, layout or card | All, with mock-ups |

### The three gates

Most corrections of the owner were about a rule that was already in this file. So a gate asks
for something that you can show, not for a promise. Do not pass a gate with an open item.

**Gate A, before drawing.** Write down:

1. **What is there now:** each value, control, icon and link of the present card or page. Mark what
   the new design moves or removes, and say so beside the drawing. Nothing disappears without a word.
2. **The hard cases:** many rooms, many modes, long names, several events, a device that is
   unavailable, and a device that is planned but not there yet. Draw the hardest one too.
3. **The M3 source:** the component, and the page or token that you read for it. Read it before you
   advise, not when the owner asks.

**Gate B, before building.** Make a list of the points with the answer of the owner on each.

- An advice without an answer is not a yes. Build only the points that have one. "Go ahead" counts
  for the point that it was said about.
- Open the approved drawing again and build from it, not from memory or from notes. A detail that
  was never drawn is a new question: show it first.

**Gate C, before you show or release it.** Put the live result beside the approved drawing. Look at:

- at rest, below the mouse, and pressed
- light and dark
- a phone with the bars of the system counted, and a wide screen
- inside a pop-up, when it can be in one
- the theme of another home, or a second theme with other colors

Name each picture that you could not make.

### After a correction

1. Ask what class of fault it is. Search the other cards and pages for the same fault, and repair
   all of them in the same change.
2. Repair it without the opposite fault. "Too busy" does not ask for a flat card, and "a little
   space" does not ask for a large gap.
3. One good example is not a law. When it is not clear if a remark counts here or everywhere, ask
   that in one line.

**Examples** of step 1:

| Request | Wrong | Right |
|---|---|---|
| "Make these three cards for a mode smaller" | A compact card size | A button group: it is a choice |
| "This row should not have a background" | card-mod | The `color` option, and fix its padding for everyone |
| "A card for this brand of charger" | A card named after the brand | A generic card with configurable entities |

## 1. Find the smallest change

Stop at the first step that works:

1. **Configuration.** An existing card and option already do it. A trick, such
   as an empty template to hide a line, does not count.
2. **A different existing card.** Three tall cards to pick one value is a
   button group. A choice from a long list is a menu, not a pop-up.
3. **Better behaviour** of an existing card, when everyone would want it. No
   option needed.
4. **A new option** on an existing card, named for what it does and not for
   the device it was needed for. Use the name other cards already have.
5. **A new card**, only when all of these fail. It is generic, driven by
   configuration, and built from the shared elements.

Never solve it with card-mod or styles from outside on a Materia card. It
breaks when the inside of the card changes, and it restyles after the first
paint, so the page jumps. If someone needs it, an option is missing. card-mod
is for cards we do not control.

Ask what the card means without this one device or integration. If the answer
is "nothing", make the entity, attribute and labels configurable. Build only
what is used today.

## 2. Draw before you build

**Stop here and ask.** Build only after a yes.

- For a new look: a working page with mock-ups, two to four options that really
  differ, not one idea in four colours. Recommend one. Keep the page outside
  the repository.
- **Question the form itself.** Better details do not save the wrong form. One option starts from
  another form, or from the familiar control with a name.
- **Recommend the familiar, visible and generic option**, unless there is a strong reason. New,
  clever or hidden is rarely what the owner chooses.
- **Each option names** the M3 source, and the cards that it uses, changes or adds.
- **A choice or a setting?** When two options are both useful, make it a setting with a free value,
  not a fixed list. A variant of a card is a dropdown.
- **Design questions go on the page**, not in the chat. The page shows only what is still open:
  remove a point when it is decided.
- Show them **in the page they will live in**, at phone width and at tablet
  width, with real-looking values. A card alone on a white page hides problems.
- **Use the real cards.** Load `dist/materia.js` in the page with a made-up `hass`, as
  `scripts/performance/home.js` does. A card drawn by hand gets other sizes, corners and
  spacing, and hides what the card cannot do. Draw by hand only what does not exist yet.
- **Open on the design.** The recommended option is first and complete, with the new screen
  visible without a tap, in a state in which the device works. Light and dark stand side by
  side. Other options and the other states follow.
- Make the mock-up work: tap, drag, open. Include off, unavailable, loading,
  the longest text and the largest number.
- Leave out captions that explain the design. They end up in the product.
- Build what was approved. Put the result next to the mock-up and compare
  before you call it done. "Far from the design" is the most expensive review
  comment there is.
- Try it on mock entities, never on a device that does something.

## 3. Follow the M3 Expressive spec

The spec decides, not taste and not memory. Look it up **before** you draw, and
again when you review.

1. **Name the component.** Which M3 component is this? Find it in §11 of
   M3_EXPRESSIVE, then read its part of §8 if it has one. If M3 has no such
   component, say so and build from the closest one.
2. **Take every value from a token:** colour role, type style, corner, spring,
   size, state layer. If no token fits, say that and give the reason in a
   comment. Never improvise a number.
3. **Do not trust the existing code as the spec.** §12 lists where Materia
   differs. Do not copy those differences.
4. **Not in our guide?** Check the androidx tokens or another source listed in
   §13, and add what you found to the guide. The pages of m3.material.io can be read,
   but only with a browser that runs the page: a plain fetch gives a title. Still not
   found? Report the value as not checked. Do not guess.

What goes wrong most often:

- **Colour:** text on a filled surface uses the matching pair (`*-container`
  with `on-*-container`). An accent colour at low opacity is not a container.
- **Icons:** an icon always has the color of the text beside it. Color is for a
  whole surface: a card, row or button, such as a light that is on. Never color
  only the icon, or a circle behind it. `test/icon-color.test.js` checks it.
- **Icon set:** use Material Symbols (`m3o:`, filled `m3of:`). Use `mdi:` only when they have no
  icon for it. A name that does not exist draws nothing and gives no error, so look at it.
- **Buttons:** tonal for a second action. Use an outlined button only when the owner asks for it.
- **One state, one color**, on every card of the page.
- **Shape:** corners come from the scale. Pressed and selected change the
  shape as the component says, not with a scale effect.
- **Type:** every text is a style from the type scale. 18 px is not one.
- **Motion:** spatial springs for shape and position, effects springs for
  colour and opacity. No hand-written curves.
- **Touch and focus:** targets of at least 48 by 48, also when the visual is
  smaller, and a visible keyboard focus.
- **Outdated parts:** no segmented button. Use a connected button group.

When the owner's request and the spec disagree, say what the spec says and
recommend one. Their choice wins. Record it as a divergence in §12.

## 4. Layout

- **One left edge, one right edge.** Inside a card, icons share a column, texts
  share a column, and controls end on the same line. A row that loses its
  background also loses the padding that belonged to that background.
- **A pop-up has the same surfaces as a page.** With more than one card in it,
  each card keeps its background. One card alone has the surface of the pop-up.
- **A control has a maximum width.** On a wide card, a dial, a button group and
  their buttons keep the size that they have on a phone. A slider may fill it.
- **Same by default, one small difference by option.** Cards that share a design
  look the same. When two can be confused on a page (a thermostat and a
  dehumidifier), an option gives one subtle difference, such as an icon. It is
  off by default. Never another layout for it.
- **Judge motion by a recording, not by its start and end.** Record the corners, the
  color and the width of a control in each frame of a tap, with an answer of the device
  after 300 ms. One tap gives one movement: shape and color start in the same frame, no
  color in between, and the answer changes nothing that the user sees. Record each kind
  of device.
- **A corner moves in one direction.** The pressed value is between rest and selected:
  8, 12, 24 is one movement, and 8, 4, 24 is two.
- **A button inside a card answers its own press.** The card around it keeps its color and
  its corners. Put `data-own-press` on the part with the controls, when the card uses
  `pressable` or a `PressController`.
- **A temporary message (Saved, Undo) stands above the buttons at the bottom**, and
  never covers them.
- **Measure a button also below the mouse and while it is pressed**, against the card
  around it. A state layer can give it the color of the card.
- **A role that is one step away in one theme can be black in another.** Look up the
  value of a role in the theme of the user, in light and dark, before you choose it.
  `surface` and `surface-container-lowest` are for the page, not for a part on a card.
- **Judge a sheet on a phone with touch**: swipe on the scrim, on a part that does not
  scroll, and at both ends of the content. The page behind it stays still. Large
  surfaces move with the standard tokens, without overshoot. Never add a
  `linear()` token: Safari stops it while the page is busy.
- **A large card with an arrow is navigation, for the first page.** Prefer not to
  use it on a subview: a tonal button S beside the title opens what belongs to
  the page, and a joined row opens what belongs to one device.
- **A main page navigates, a subview operates.** On a main page (phone home, a page with
  rooms or devices) draw a card with one line of state that opens the page of the device,
  or one simple tap such as a light. Modes, settings, schedules and a second control belong
  on the subview, not in a pop-up on the main page. Do not draw that pop-up as an alternative
  either. So each card for a complex device needs a small form for a main page, or
  `materia-card` does that job. Wall tablets are judged apart.
- **Calm comes from few blocks, not from few functions.** Calm is also a page that stays the same:
  nothing appears, disappears or moves when a mode changes. Calm is not hidden, empty or flat.
  Look at the page from a distance and
  count what you see as one thing. Put the main action in the card with the state, and join
  settings into one block. Loose row below loose row looks cluttered, also when each row is
  correct. The order and the limits are in `build-materia-dashboard`, "The page of one device".
- **The card's outer edge is its own.** Neighbours in a section have the same
  width, corners and inset. No wider, narrower or shifted card.
- **No surface on the same surface.** A nested row is transparent or one step
  up. Never a card in a card, never a stray white border.
- **Separate cards for separate subjects.** Each can then be moved, edited and resized. The
  settings of one device are one subject: join them in one block. Two rooms are two subjects,
  also when their cards are of the same kind. Give a card its own pop-up instead of wrapping a page in
  a host.
- **Fixed height.** A card does not grow or shrink with its state, between
  tracks, or when a tab changes. If a state needs a word, put it in a place
  that is always there. A long list goes in a
  drawer. Something that you look at or drag, such as a map, fills the screen and does not scroll.
- **Compact on a phone.** The main controls are visible without scrolling, and
  a drawer never fills the screen so far that it cannot be closed.
- When a fold opens at the bottom of the screen, scroll it into view.

## 5. What a control promises

| It does this | It looks like this |
|---|---|
| Opens in place | Chevron down, turns when open |
| Opens a pop-up or page | Chevron right. Never down |
| Picks one of a few, and they fit in one row | Connected button group, or bars for a level |
| Picks one of more than fit, or with long names | Menu |
| One option only | A button that acts at once, no menu |
| On or off | Switch |
| Steps with no known level | Minus and plus as icons |

- **A value opens its own entity.** In a card with values of several entities, a tap on a
  name or a value opens the entity of that value. The rest of the card opens the main
  entity. A `tap_action` of the card wins.
- **Keep choices in sight when there is space.** A menu saves space and costs a tap. Use it because
  the options do not fit, never only to make a page look calmer. Joining settings in one block does
  not mean that they become menus.
- One way per card: rows fold **or** open pop-ups, never a mix.
- Something tappable must look tappable. Something not tappable must not react.
- Dim and block what is not available now, also a setting or action that belongs to another mode.
  Keep its place, so nothing shifts. Never hide it. What the device accepts while it runs stays
  active. If all settings are
  unavailable together, dim the complete block one time.
- Prefer an icon when it is universal (play, volume, power). Use one or the
  other, not both, when space is short. Give an icon-only button an
  accessible name.
- Prevent accidental touches: a swipe or a scroll that starts on a card must
  never change a light or a temperature.
- React at once (optimistic), then follow the device. If the command fails, go
  back. Slow devices get a visible "turning on" state.

## 6. Words

- Labels, values and state words only. No helper sentences, no captions.
- Say what it is. "Low battery: hall sensor", not "Battery" or a raw code.
- No raw entity names, error codes or backend terms. Map them to words.
- No em dashes. Short lines.
- An unavailable or unknown value is a word at the size of a word, never at
  the size of a number, and never shown as 0. The exception is a device that is simply off, such as
  a solar inverter at night: there 0 is the true value.
- Drop a value that is cut off or says nothing ("none", a lone digit).

### Translation (i18n)

Every word Materia itself shows exists in English and Dutch, in the same
change. That includes accessible names, error texts and "unavailable".

- **What to translate:** state words and short labels the card needs when
  nothing is configured. Test: would this text differ between two homes? Then
  it is configuration, not a translation.
- **The user's text wins and is never translated:**
  `this.config.label ?? t("key", this.hass)`.
- **Where:** text a card renders goes in `src/utils/i18n.js`, text only an
  editor shows in `src/utils/i18n-editor.js`. A card that uses an editor key
  shows the bare key on the dashboard.
- **Language:** always the one from Home Assistant, by passing `this.hass`.
  Never the browser's. Anything but Dutch falls back to English.
- **Whole sentences with placeholders**, `t("starts_at", this.hass, { time })`.
  Never glue translated pieces together: the word order differs. Both languages
  have the same placeholders.
- **Entity states:** `hass.formatEntityState()` first. Add our own words only
  where Home Assistant has none, or where they are too long or too technical.
- **Numbers, dates and times:** the user's profile decides, not only the
  language. Use `formatNumber`, `clockOptions` and `timeAgo` from
  `src/utils/locale.js`. No hand-made day names or decimal points.
- **Dutch is Belgian Dutch**, written as people say it, not word for word from
  English. Reuse the word another card already uses for the same thing.
- **Room:** Dutch is often longer. Check the longest label in a narrow column.
- **Search before you add a key.** Shared words such as "Cancel" and "Reset"
  already exist, and a duplicate key silently replaces the first one.

`npm run check` finds missing copies, unequal placeholders, unknown keys and
fixed text in editors. It does not find fixed text in a card: search the
template for loose words yourself, and look at the card in both languages.

## 7. Colour and motion

- Colour carries meaning: active, warning, more or less of something. An active
  device must be visibly active. A page without any colour is dull; one with
  colour everywhere is noise.
- Use theme roles and container pairs. Never a hex value in an option. Prefer
  solid colours to gradients. Check light **and** dark, and a harmonized theme.
- Motion belongs to the finger: a press, a choice, a drag. Pop-ups open
  quickly and do not bounce. Data that refreshes does not animate.
- A loop has no visible seam and does not start again on every update. One
  moving thing per card.
- Values on a dial or slider follow the finger without lag, and a flick never
  jumps to an extreme.

## 8. Loading and waiting

- Never show a wrong state first: no flash of "off", of default colours, or of
  an alert that is about to be hidden.
- A templated text keeps its line while the template loads: use
  `_templatePending` and `BLANK`.
- An image keeps its box while the next one loads. No blur or morph to hide it.
- Hold short gaps in the data for a moment instead of flickering.
- A device that is busy (buffering, starting, moving) says so in a place that
  already exists, and only when it lasts. A quick change needs no word.

### Performance

Read [docs/PERFORMANCE.md](../../../docs/PERFORMANCE.md) before you write or
change the code of a card. It has the helper and an example for each rule:

- **A card updates only for its own entities.** Extend `ActionMixin` and read
  entities from `this.hass.states` during the update.
- **An update without a change does nothing:** no new ids, no history sorted
  again, no measuring of the page.
- **Loops stop off screen**, and requests stop while the page is hidden.
- **A failed request keeps the last data** and tries again.
- **Nothing animates and nothing is corrected while a card loads.** A value
  without an answer is blank and keeps its space.

`npm run check:performance` proves all of this. Every card of the picker is in
it. For history, a forecast, an animation or cards inside, add a case to
`scripts/performance/cases.js`. Never add a card to `HOSTS` or `ALLOWED` to
make a check pass: fix the card, or show the owner the reason first. A new
cause of slow cards gets a new check.

## 9. The visual editor is part of the card

**Before any change to an editor, and before any new option, use the
`design-editor` skill** ([SKILL.md](../design-editor/SKILL.md)). It has the order
of the fields, the control for each setting, the words, and a list for adding one
option. The rules that always hold:

- What can be configured has a field, in English and Dutch. An option that
  nobody uses and nobody can explain is removed.
- A card that is about a list starts with that list.
- No two labels with nearly the same words. Options that depend on each other are
  one choice, and impossible combinations cannot be chosen.
- Choices of two to four options are all in sight.
- Cards and items have a name in the editor, never a number.
- The editor shows the value in use and never writes a default by itself. What
  the user chose stays.
- The preview shows the part that is being edited.
- Use the shared parts. Look at the whole editor in the browser, before and after.

An empty card says how to start.

## 10. Check it like a critic

Look at real pictures of the result, not at the code:

- [ ] Phone, tablet and a narrow column (about 236 px).
- [ ] Light and dark.
- [ ] English and Dutch.
- [ ] On, off, unavailable, loading, longest text, decimals.
- [ ] Next to the cards it will sit beside: edges, height, corners, colour.
- [ ] Icon column, text column and right edge measured, not guessed.
- [ ] First load: record the height before and after the templates arrive.
- [ ] Tap, hold, quick double tap, swipe over it, keyboard focus.
- [ ] The editor: section 9 of the `design-editor` skill.
- [ ] The checklist in §10 of M3_EXPRESSIVE.
- [ ] `npm run check:performance` is green, with a case for the new part.
- [ ] Gate C: every picture is made, or named as missing.
- [ ] Each repaired fault has a unit test in `test/` that failed before the repair. A pattern that other cards can have is a general check (`docs/PERFORMANCE.md`).
- [ ] A card that holds cards uses `updateCards` and `EditedCard`, and has a case in `PREVIEWS` (`scripts/performance/cases.js`).

- [ ] Blocks counted on a page of one device: at most four, and one filled button.

Then ask: what would someone notice in the first two seconds? Fix that before
you show it. If it could not be checked on a real screen, say so.
