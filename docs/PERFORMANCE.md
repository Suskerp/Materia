# Performance

A card must do almost no work while the entities it uses do not change. Home
Assistant gives every card a new `hass` object for each state change in the
home, often several times a second. A dashboard has tens of cards, and a wall
tablet is slow.

In a test with 34 cards and a processor slowed down four times, one state
change took 36 ms of work before these rules and about 5 ms after them. A frame
at 60 Hz has 16 ms.

## Run the checks

```
npm run build
npm run check:performance
```

The checks load the cards of `dist/` in a browser without a window. They take
about half a minute. The browser is one of these:

- Chrome
- Edge
- Chromium

The checks run on these systems:

- Windows
- macOS
- Linux

`npm run check` includes the checks, so they run before each release and in
GitHub Actions.

Options:

- Set `MATERIA_BROWSER` to the path of a browser that the script does not find.
- `node scripts/check-performance.mjs glance` checks only the cases with
  "glance" in their name.
- `node scripts/check-performance.mjs --dist <folder>` checks another build.

The checks do not measure time, so the speed of the computer does not change the
result. They count:

- updates
- writes
- requests

| Check | Finds |
|---|---|
| `own-entities` | A card that updates when another entity changes |
| `follows` | A card that does not update when its own entity changes |
| `same-dom` | New ids or other changes in the page in each update |
| `no-rework` | History that each update sorts or filters again |
| `no-layout-read` | An update that measures the page |
| `off-screen` | An animation loop that runs while the card is off screen |
| `hidden-page` | Requests while the browser hides the page |
| `failed-request` | A chart that is lost when a request fails |
| `recovers` | A forecast that does not start again after failed requests |
| `clean-up` | A timer, subscription or listener that remains after removal |
| `first-load` | An animation, or a text that the card replaces, while its first data arrives |
| `same-height` | A card that changes its height when its first data arrives |
| `editor` | An editor that gives an error, shows a field without its text, or changes the config when it opens |
| `lists` | A list in an editor whose menu, "Undo" or page of a row does not work |
| `nested` | An editor that loses a change of a card inside another card, because it updates at the same time |
| `preview` | A preview that does not show the open card of the editor. Also a preview that moves after a change, or closes what the user opened |
| `new-config` | A card that shows an old value after a change in the editor |
| `grid-size` | A card that asks for another size in the grid before its cards or data arrive |
| `broken-values` | A text such as `undefined` or `NaN`, for example when an entity is unavailable |
| `fits` | A button or an icon that sticks out of the card at a small width |
| `refused` | A card that keeps the new state after Home Assistant refused the action |
| `options-work` | A field in the editor that does nothing, or a value that the card does not accept |
| `keeps-config` | A choice in the editor that permanently removes other options |
| `browser` | A unit test that fails in a browser. See `scripts/performance/browser-tests.js` |
| `example` | A card that gives an error for its own example in the card picker |
| `errors` | An error in one of the checks above |

The checks include each card of the card picker with its picker example. Add a case
to `scripts/performance/cases.js` when the example does not show the parts that
take time:

- history or a forecast
- a template
- an animation
- cards inside the card

When you find a new cause of slow cards, add a check for it. Run the new check
on a build with the cause too, to prove that it fails there.

These checks are for patterns that can occur in every card. Test a fault of one
card in a unit test in `test/`, except when the test is about sizes, places or
focus: such a test goes to `scripts/performance/browser-tests.js`. Prove in the
same way that the test fails without the repair.

The check `options-work` cannot see some fields, such as a waiting time. Add such
a field to `scripts/performance/no-visible-effect.js` with the reason, or add a
config to `OPTION_CASES` that makes it visible.

## Updates

- Extend `ActionMixin(LitElement)`, or `HassGateMixin(LitElement)` for an
  element without actions. `HassGateMixin` (`src/utils/hass-gate.js`) skips the
  update of a card when the entities that the card read did not change.
- Read entities from `this.hass.states` during the update. The mixin records
  these reads. It does not record an entity that you keep from an earlier
  update.
- Return `true` from `_needsEveryHass` only for a card that gives `hass` to
  cards outside its own DOM, or that must watch every entity.
- A card with its own `set hass` needs `noAccessor: true` on the property.
  Without it, Lit updates the card for each new `hass`.
- Do not depend on state changes to update a time. A card without changes
  updates once in 30 to 60 seconds. For a countdown, use a timer and stop it in
  `disconnectedCallback`.

## Work in an update

- Keep the result of a slow calculation, such as history grouped by day.
  Calculate it again only when its input changes. The current hour or day is
  part of the input if the result depends on it. Example: `_dayBuckets` in
  `src/cards/glance-tile/index.js`.
- Give a generated id, such as the id of an SVG gradient, the same value in
  each update. With a new id, the browser draws the image again. Use the Lit
  directive `guard` for a large SVG that seldom changes. Example:
  `src/cards/weather-tile/icons.js`.
- Measure the page only when the text or the size changed. Example:
  `_fitChangedTarget` in `src/cards/climate-panel/dial.js`.
- Do not set `textContent` on an element with a text from a Lit template. That
  removes the markers of Lit, and the next update gives an error. Bind
  `.textContent` in the template.

## The first load

While a card loads, do not animate it and do not draw a value that changes
later. A page that opens has much work at the same time. So an animation stops
halfway, and a corrected value is visible as a jump.

- `ActionMixin` switches off all transitions until the templates of the card
  have an answer, for at most two seconds.
- When the card also waits for history or a forecast, return `true` from
  `_dataPending` until the first answer arrives. Example:
  `src/cards/glance-tile/index.js`.
- Do not draw a replacement while a value is pending, such as the name of the
  entity for a label. Draw `BLANK`, or hide the chart and keep its space.
- Use `_templatePending` and `_valuePending` to know if a template has no answer
  yet. `_firstLoad.late` is true after two seconds. Then draw what is known.

## Animations

- Stop a `requestAnimationFrame` loop while the card is off screen. Use
  `OnScreenController` (`src/utils/on-screen.js`).
- Write to the page only when the value changes. The text of a clock changes
  once a second, not in each frame.

## Requests

- Keep the last data when a request fails, and try again later. An error is not
  an empty result: `fetchNumericHistory` returns `null` for an error and `[]`
  for no data.
- Do not send requests while `document.hidden` is true. Send them when the page
  is visible again.
- Do not stop permanently after some failed requests. Start again when the entity
  gets a new state. Example: `_fcGaveUp` in the weather cards.

## Numbers and times

The profile of the user, not only the language, decides the format of numbers
and times:

| Text | Use |
|---|---|
| State of an entity | `hass.formatEntityState()` |
| Other number | `formatNumber()` |
| Clock time | `clockOptions()` in the options of the formatter |
| "5 minutes ago" | `timeAgo()` |

The last three are in `src/utils/locale.js`.
