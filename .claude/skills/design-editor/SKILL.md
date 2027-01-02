---
name: design-editor
description: Guides the design, build and review of the visual editor of a Materia card or element - which options get a field, the order of the sections, the control for each type of setting, defaults, and labels in English and Dutch. Use before any change to an `editor.js` or its shared parts, before adding, renaming or removing a card option, when an editor is hard to follow, when a field is missing, does nothing or shows the wrong value, when adding a list of items or a nested card, and when reviewing an editor before a release.
---

# Designing Materia editors

The editor is how people use the library: nobody should need YAML. Translation
rules are in section 6 of the `design-card` skill.

The checks of section 8 find many mistakes, but not a confusing editor. Read it
as a user does.

## Steps

```
- [ ] 1. Take a picture of the editor as it is now
- [ ] 2. Each option of the card has a field (section 1)
- [ ] 3. Sort the fields (section 2), pick each control (section 3)
- [ ] 4. Show the value in use, save only what the user chose (section 4)
- [ ] 5. Names in English and Dutch (section 5)
- [ ] 6. Hide what does not apply (section 6)
- [ ] 7. Adding an option? Section 7, each point
- [ ] 8. Open it in a browser, take the second picture, go through section 9
- [ ] 9. README, changelog, `references/` of build-materia-dashboard,
         `npm run check`
```

## 1. What gets a field

**What can be configured has a field.** There is no "YAML only". This also
counts for a key that a parent reads from the cards inside it, such as
`visibility` in a stack: the field belongs in the list of cards of that parent.
Before you finish, search the card for every key it reads, also from nested
configs, and open each one in the editor. Never put a key in a dashboard that
the editor does not show.

| The option is | Do |
|---|---|
| Meant for a user, also inside an item of a list | A field |
| Used by nobody, and nobody can explain it | Remove the option, with a line under "Breaking changes" |
| Seldom needed | A field in More |
| Set by a card around it, or an old name that the card still reads | No field. Add it to `NO_FIELD` in `scripts/check-options.mjs` with the reason. Show an old value under the new name |

- Before you add an option: does an existing one do it, or can the card find it out itself?
- A template is possible in the editor only when the card resolves it
  (`_resolveField`), and the other way round.

## 2. The order

`arrangeSections` (`src/utils/editor-sections.js`) gives every editor this order.
An editor only says in which section a field is.

| Place | English / Dutch | `title` in code | Holds |
|---|---|---|---|
| Top, no heading | | first section, `entity` and `name`, or `top: true` | The entity, the name, the choice that decides which other fields there are |
| 1 | Content / Inhoud | `e_content` | What the card shows, and its list |
| 2 | The name of the part on the card ("Zones", "Open button") | own key | Fields of one part, and Behavior / Gedrag |
| 3 | Appearance / Uiterlijk | `e_appearance` | Colors, size, shape, arrangement |
| 4 | Interactions / Interacties | `e_actions` | Tap, hold, gestures. A `tap_action` goes here by itself |
| 5 | More / Meer | `e_advanced`, `e_disabled`, `e_custom_styles` | Seldom needed, "Does nothing while" |

- **A card that is about its list starts with that list.** Above it: only the
  entity, a title and a `top: true` choice. Settings of the list stand below it.
  Put them in another section than `e_content`, because Content stands above
  `_renderExtra()`. With only one section, use `belowList: true`.
- `top: true` is for a choice that decides the other fields. It is not a way
  around the rule above.
- Two levels: section, then field. Deeper is the page of an item. Never a panel in
  a panel.
- One section shows without a heading. Sections are closed, but the first one is
  open when there is nothing above it.

## 3. The control

| Setting | Use |
|---|---|
| Main entity | First field, "Entity", limited to the domains that the card supports. `required: true` only when `setConfig` refuses a config without it |
| Other entity | Named for what it is: "Temperature sensor" |
| Name, text | `text`, with the text that the card uses as `placeholder` |
| Icon | The `icon` selector with its search, always. Never a short fixed list. `context: { icon_entity: "entity" }` only when the card uses the icon of the entity |
| Color | `color: true`. In an item: `itemFields` or `colorControl`. A surface and its text are two fields, `x` and `x_on` |
| Text, color or icon from a template | `template: true` on the field |
| Color or icon by state | `RulesMixin` in the card, `rulesField` after the colors in the editor |
| Color by number | `rampField` |
| State | `stateSelector`, or `activeStates` (`src/elements/button/fields.js`) for "Counts as on". Never text with commas |
| Action | The `ui_action` selector. **One list for everything a tap can do:** "Open a panel" is a choice in it, never a second field. The name of the option contains `tap`, `hold` or a similar word, see `offersPanel` |
| Number | `number` with `min`, `max`, `step` and a unit |
| Time | `secondsField`: the user sees seconds, the config keeps ms |
| Choice of 2 to 4 | `choiceField` or `choices`: all in sight. An icon for each when it shows a shape or a direction. `toneField` when each has a color |
| Choice of 5 or more, or a list that grows | `select` with `mode: "dropdown"`. The variants of a card are such a list, also when there are only 3 |
| On or off | `boolean`, named for what happens when it is on |
| List of items | `itemListField` or `materia-item-list-editor`. Never rows of its own |
| Cards | `materia-card-list-editor`, or `materia-card-slot-editor` for one card |
| One card or item of a list | A dropdown with the **names** (`cardNames`). Never its number. Make the choice follow the card when the list changes |
| Condition | `conditions: true`. `DISABLED_FIELD` for the whole card |
| Show or hide the card, its size on the dashboard | Nothing: Home Assistant has tabs for it |

Lists and nested cards:

- A click on a row opens the page of the item, in the place of the editor. The
  row shows a name and one line, and its menu copies, moves and removes.
- **A button inside a card opens the normal button editor** (`src/elements/button/fields.js`),
  with all options.
- "Add" adds one normal item. No ready-made types in that menu, such as "media
  buttons".
- `min: 1` when the card refuses an empty list.
- Offer only some cards when the slot has one purpose. A stack may hold anything.

**Follow Home Assistant where it has an example**: the same control, the same
word, the same place. Look at the editor of its tile, button or heading card first.

## 4. Values and defaults

- The field shows the value in use, also when the config does not have it: in
  `_formData()` for a choice, a switch and a number, as `placeholder` for a text.
  Never in the label or the help: it becomes wrong.
- **The editor never writes a default by itself.** To open an editor, or to open
  and save, changes nothing.
- **A value that the user chose stays in the config, also when it is equal to the
  default.** Do not remove it on save.
- An empty field removes the option. **It then stays empty until the user leaves
  it**, with the value in use as `placeholder`. `SmartEditorBase` does this for its
  own fields. A control of its own (`render`, `ha-form`, `toForm` of a list) must do
  it too: never fill in a default, hide the field, or change another option while the
  user types. What happened: a user removed "12" from the hours of the forecast to
  type a new number, and the editor put "24" back.
- "The card works it out" is a value too. Say what it works out: "Empty: the unit
  of the entity."
- `getStubConfig` gives an entity and no defaults, and `setConfig` accepts it.

## 5. Names

- One to four words, for what the user sees on the card. Sentence case.
- Not in a label: parentheses, "default", "optional", a config option, a service.
  A unit goes in the control.
- Do not repeat the title of the section. In Dutch too.
- To name another field or option in a label, put it between quotes:
  `Included in "All off / All on"`.
- Help: one sentence of at most 15 words that helps to choose. Most fields need none.
- No em dashes. Dutch as people say it, not word for word.

One word for one idea. A field without a `label` uses `f_<name>`. Search
`src/utils/i18n-editor.js` before you add a key.

| Idea | English | Dutch |
|---|---|---|
| Main text, second line | Name, Extra text | Naam, Extra tekst |
| Title of a list or group | Title | Titel |
| Surface, what stands on it | Background, Text color | Achtergrond, Tekstkleur |
| States that count as on | Counts as on | Geldt als aan |
| Tap, hold | Tap action, Hold action | Tikactie, Vasthoudactie |
| Blocked while | Does nothing while | Doet niets zolang |
| How cards or items are placed | Arrangement: Column, Row, Grid | Indeling: Kolom, Rij, Raster |
| For assistive technology | Name for a screen reader | Naam voor een schermlezer |
| Rows of a list | Add …, Duplicate, Move up, Move down, Remove, Undo | … toevoegen, Dupliceren, Omhoog, Omlaag, Verwijderen, Ongedaan maken |

## 6. What does not apply

- A field without an effect is not there. Build `_sections` from the config.
- A field that belongs to another one stands directly below it, with `sub: true`.
- A choice removes the options that only the old choice used. Keep them in the
  editor, so that they return when the user goes back (`keeps-config` checks it).
- **Impossible combinations cannot be chosen.** No helper text that says "only with".

## 7. Adding one option to an existing editor

This is where good editors become bad. What happened: `materia-stack` had "Place
of the cards: Below each other | Beside each other". A new option added a switch,
"Join the cards into one group", and below it a number, "Cards beside each other".
Each field was correct. Together they had the same words for two settings that
excluded each other, they stood above the list that the card is about, and a third
field asked for the number of a card. It is now one choice: Column, Row or Grid.

1. **Read the whole editor after the change, from top to bottom, as a user who
   does not know the config.** Not only the new field. Do it for each value of
   each choice.
2. **No two labels with the same or nearly the same words.** Compare with the
   options of the choices too. If you cannot give it a clear other name, it is
   probably the same setting.
3. **Options that depend on each other become one choice.** The config can keep
   two options: the editor translates, with `_formData()` and a function that
   writes both. Ask: how many real results are there? Show those.
4. **Impossible combinations cannot be chosen** (section 6).
5. **The field stands where its subject is**, next to the fields about the same
   part. Not at the end, and not in a new section for one field.
6. **Refer to cards, tabs and items by name, never by number.**
7. Does the new option make an old one unnecessary? Remove or merge it now.
8. Old configs keep working and open with the right choice.
9. **Open it in the browser. Make a picture before and after**, in English and
   Dutch, at 400 and 560 px, for each value of the choice. Look at them next to
   each other. Is the new one harder to read? Then the option is not ready.

## 8. What the checks find

`npm run check` fails for these. Never add an exception for one card: repair the editor.

| Check | Finds |
|---|---|
| `scripts/check-options.mjs` | An option without a field or README text, a field that the card does not read, a template on one side only |
| `test/editor-rules.test.js` | For each editor with each choice, in both languages: the same name twice, a field with the words of an option that is not chosen, a label with "(", "default", "optional" or a config option, a label that repeats its section, a number instead of a name, settings above the list |
| `test/editor-typing.test.js` | For each text and number field of each editor and each page of an item: the user empties it and types a new value, key by key. Fails when the field shows something else than the user typed, is gone, or when another option changed |
| `test/i18n-editors.test.js` | A missing translation, fixed text |
| `check:performance` | `editor`, `lists`, `nested`, `preview`, `options-work`, `keeps-config`: see `docs/PERFORMANCE.md` |

`test/editor-rules.test.js` uses the configs of `scripts/performance/cases.js` and the
picker examples. Add a case there when a part of an editor shows only with another config.

## 9. Look at it

- [ ] New card from the picker: something useful shows.
- [ ] Every field changes the preview. **The preview shows the part that is
      being edited:** the open tab, panel, room or card (`EditedCard`).
- [ ] Each choice there and back: nothing lost, nothing left over.
- [ ] Lists: add, copy, move, remove the last one, undo, go back, open again.
- [ ] Typing does not close a section, a row or a list.
- [ ] English and Dutch, 400 and 560 px, light and dark, keyboard only.
- [ ] An old config opens, shows its values and still works after a change.

`scripts/testing/lab.mjs` opens an editor without Home Assistant, with
replacements for its fields. Say so when you did not see the real dialog.

## Shared parts

Use these. Do not build a second one.

| Part | Where in `src/utils` |
|---|---|
| Sections, fields, template button, color picker | `smart-editor.js` (`SmartEditorBase`) |
| Order of the sections | `editor-sections.js` |
| Choice in sight, choice of colors | `choice-field.js`, `tone-field.js` |
| List, page of an item, fields of an item | `item-list.js`, `item-fields.js` |
| Cards, one card, names of cards | `card-list-editor.js` |
| Actions, actions by state | `action-editor.js`, `action-map-editor.js` |
| Rules by state, colors by number | `rules-editor.js`, `ramp-editor.js` |
| Seconds, slide distance, states | `seconds-field.js`, `slide-field.js`, `editor-helpers.js` |
