# Material 3 Expressive for Materia

A reference for everyone who builds or reviews Materia cards. It takes Material 3
Expressive (M3E) from Jetpack Compose, and shows how to make it with web components and CSS
in Home Assistant. §12
lists where Materia differs from the spec.

**Contents**

1. [How to read this guide](#1-how-to-read-this-guide)
2. [Principles: expressive or standard](#2-principles-expressive-or-standard)
3. [Color](#3-color)
4. [Typography](#4-typography)
5. [Shape](#5-shape)
6. [Motion](#6-motion)
7. [Interaction states, focus and targets](#7-interaction-states-focus-and-targets)
8. [Components](#8-components)
9. [Accessibility](#9-accessibility)
10. [Review checklist](#10-review-checklist)
11. [Materia mapping](#11-materia-mapping)
12. [Known divergences in Materia today](#12-known-divergences-in-materia-today)
13. [Sources](#13-sources)

---

## 1. How to read this guide

Every number has a tag that shows its source:

| Tag | Meaning |
|---|---|
| **[T]** | Read from a Google-published token source: the androidx `compose/material3/.../tokens/*.kt` files, the token and doc files in material-components-android (MCA), or `@material/web`. These files are generated from the same token set that m3.material.io documents. |
| **[P]** | Read on the page on m3.material.io, in January 2027. The page is the one of the component or the subject. |
| **[G]** | Taken from the community guide (see §13) and not checked against a token file. |
| **[U]** | Not checked. It comes from general M3 knowledge or the spec images. Check it on m3.material.io before you build on it. |

m3.material.io is a JavaScript app. A plain request returns only the page title, but a real
browser, also a headless one, shows the text after some seconds. Most token tables and the
sizes inside images are not in that text. For those values this guide uses the token files.

A value marked **open** has two official sources that differ. Nobody has decided yet which one
Materia follows.

**dp → CSS px.** Treat 1dp as 1 CSS px. Home Assistant runs at the device pixel
ratio, so the two are the same in practice.

**The most important rule:** *spec first, then calm.* Look up a value before you invent one. If
the spec gives a range, take the calmer end, unless the card has a reason to stand out (§2).

---

## 2. Principles: expressive or standard

M3 Expressive is not a different design system. It is M3 with more range:

- more shapes and sizes
- spring motion
- emphasized type
- stronger use of tonal containers

Google's research (design.google, §13) says that expression must help the user. A component
stands out because it is important, not for decoration.

On a dashboard, that means:

- **One hero per surface.** Use one expressive gesture per card, such as a
  shape morph, an emphasized numeral or a large button. If everything has emphasis,
  nothing stands out.
- **Expressive where the user touches.** Feedback to a touch must feel physical: a press
  makes a button more square, and a selection makes it round. Changes that the user did not
  start, such as new data, must stay calm.
- **Size follows importance, not available space.** A 136px XL button is right
  for a single front-door action. It is wrong for a row of light toggles. When
  in doubt, take the next size down. (See AGENTS.md: calm, not bombastic.)
- **Prose is not decoration.** Expressive typography is for state and value.
  Do not put small explanatory text in a card.

### Choosing a motion scheme

Choose the scheme by what moves. M3 has two motion schemes with the same token names, so a
switch renames nothing (§6).

| Use **expressive** spatial springs for | Use **standard** spatial springs for |
|---|---|
| Shape morphs on press and selection (buttons, button groups, toggles) | Layout changes such as expanding a row or revealing a section |
| A single hero moment per card (lock morph, alarm arm) | Anything that moves many elements at once |
| Small components that the user touches | Repeated or ambient motion (refreshes, live values) |

**Never use a spatial (overshooting) spring for a value-bearing position.** A
slider handle, a progress head or a gauge needle that overshoots shows a value
the entity does not have. Use the effects springs there. Materia's slider
already does this (`src/primitives/slider.js`, `.slot`).

M3 recommends the expressive scheme for most products, and the standard scheme for utilitarian
ones **[P]**. Materia is a dense, always-on household dashboard, so it uses the standard scheme
for everything that moves by itself.

---

## 3. Color

Every color in M3E is a color role. This section lists the roles for Materia and the rules
that cause most mistakes.

### 3.1 Roles Materia may use

| Family | CSS variables | Job |
|---|---|---|
| Accent | `--md-sys-color-{primary,secondary,tertiary,error}` with `--md-sys-color-on-*` | Text, lines and fills with no text on them, or a filled button's container paired with its `on-*`. |
| Container | `--md-sys-color-*-container` with `--md-sys-color-on-*-container` | Any filled surface with text or icons on it. The pair has at least 3:1 contrast **[P]**. Small text needs 4.5:1, so check it. |
| Fixed **[P]** | `--md-sys-color-{primary,secondary,tertiary}-fixed`, `*-fixed-dim`, `on-*-fixed`, `on-*-fixed-variant` | Colors that keep the **same tone in light and dark** modes. |
| Surface levels | `--md-sys-color-surface-container`, `-lowest`, `-low`, `-high`, `-highest` | Areas and emphasis *inside* a card. They are not tied to an elevation level **[P]**. |
| Surface ends | `--md-sys-color-surface`, `surface-dim`, `surface-bright` **[P]** | Backgrounds. Rarely needed in a card. |
| Inverse | `--md-sys-color-inverse-surface`, `inverse-on-surface`, `inverse-primary` | Plain tooltips, the slider value indicator **[T]**, snackbars. A rich tooltip is `surface-container` **[P]**. |
| Outline | `--md-sys-color-outline`, `outline-variant` | Borders. Expressive outlined buttons use `outline-variant`. That needs content with 4.5:1 contrast inside the border **[P]**. Draw unknown values in `outline-variant`. |

**Containers or fixed?** Use a container pair by default. It changes with light and dark
mode, so the contrast with the surface around it stays good in both.

Use a fixed role only when the color must *mean the same thing* in both modes and has its
own background. An example is a chip in a brand color, in a hero that also appears inside a
media card that is always dark. Do not use a fixed role for
something that must contrast with `surface-*`. In one of the two modes, the tones are too
close to each other.

The theme that Materia uses (material-you-utilities-custom-harmonization) may not have the
fixed roles. Check a real theme before you use one, and always add a fallback. Without a
fallback, a missing role shows nothing:

```css
background: var(--md-sys-color-primary-fixed, var(--md-sys-color-primary-container));
color: var(--md-sys-color-on-primary-fixed, var(--md-sys-color-on-primary-container));
```

**Tonal surfaces.** M3E has "stronger tonal containers". Something that is selected, active
or important gets a *container fill*, not an outline or a shadow:

- Unselected toggle or button-group item: `surface-container` with
  `on-surface-variant`. This is FilledButtonTokens for the unselected toggle,
  and Materia's button group already uses it.
- Selected: `secondary-container` with `on-secondary-container` (calm), or
  `primary` with `on-primary` (only one per card).
- M3 has one color pair per button style **[P]**. Materia mixes them (§12):

  | Toggle style | Unselected | Selected |
  |---|---|---|
  | Filled | `surface-container` | `primary` |
  | Tonal | `secondary-container` | `secondary` |
  | Outlined | no fill, `outline-variant` border | `inverse-surface` |
  | Elevated | `surface-container-low` | `primary` |

  Other roles are allowed when the container and its text have 3:1 contrast. A selected menu
  item is `tertiary-container`, or `tertiary` in a vibrant menu **[P]**.
- The fills of buttons in a group need 3:1 contrast with the background. A button that stands
  alone does not **[P]**.
- Tonal emphasis inside a card: go **one** surface level up. A card on `surface-container-low`
  with an inner part on `surface-container-high` is the normal pattern. With more levels
  between them, the inner part looks like another component.

**Component color defaults [T].** Use these before choosing your own:

| Component | Container / active | Content / track |
|---|---|---|
| Slider | handle + active track `primary` | inactive track `secondary-container` |
| Progress (linear / circular / wavy) | active `primary`, stop `primary` | track `secondary-container` |
| Loading indicator, uncontained | indicator `primary` | — |
| Loading indicator, contained | container `primary-container` | indicator `on-primary-container` |
| Floating toolbar, standard | `surface-container` | tonal toggle `secondary-container` / `on-secondary-container` **[P]** |
| Floating toolbar, vibrant | `primary-container` | items `on-primary-container`; selected item `surface-container` / `on-surface` |
| FAB menu item | `primary-container` | `on-primary-container` |
| Slider value indicator | `inverse-surface` | `inverse-on-surface`, label-large |

### 3.2 Color rules that recur in review

- Text and the fill beneath it never come from the same accent role at partial
  alpha.
- A card background is `var(--ha-card-background, …)`, never only a surface
  level.
- A Materia custom role (`--md-sys-cust-color-*`) never replaces a spec role
  when the spec names one. For example, the slider handle is `primary`, not the
  device tint.
- Warning and error colors are for actual problems. Missing data is
  `outline-variant`.

---

## 4. Typography

### 4.1 The baseline scale [T]

The scale has five roles and three sizes per role. Sizes and line heights are
in sp, which you should treat as px. M3 uses `rem` on the web: the size divided by 16 **[P]**.
Sizes in px do not follow the font size setting of the browser.

| Style | Size / line | Weight | Tracking |
|---|---|---|---|
| display-large / medium / small | 57/64 · 45/52 · 36/44 | 400 | −0.2 · 0 · 0 |
| headline-large / medium / small | 32/40 · 28/36 · 24/32 | 400 | 0 |
| title-large / medium / small | 22/28 · 16/24 · 14/20 | 400 · 500 · 500 | 0 · 0.2 · 0.1 |
| body-large / medium / small | 16/24 · 14/20 · 12/16 | 400 | 0.5 · 0.2 · 0.4 |
| label-large / medium / small | 14/20 · 12/16 · 11/16 | 500 | 0.1 · 0.5 · 0.5 |

title-large is 22px. 22px is not on the scale for *body* text.

Tracking is in px. The table follows the current androidx token file. Older M3 documents
have other values, and much of Materia uses those:

- body-medium 0.25
- display-large −0.25
- title-medium 0.15

The difference is less than one pixel, so both
sets are fine. Do not invent a third value.

### 4.2 Emphasized styles (M3E) [T]

Each of the 15 styles also has an **emphasized** version. The size and line height are the
same, and the **weight is heavier**:

- 400 → 500 for display, headline, body and title-large
- 500 → 700 for title-medium, title-small and the three label styles

The tracking also changes a little for these styles:

- body-large 0.15
- body-medium 0.25
- display-large 0
- title-medium 0.15

On the web, the weight and the tracking change:

```css
/* title-medium-emphasized */
font-size: 16px; line-height: 24px; letter-spacing: 0.15px; font-weight: 700;
```

Use emphasized styles for **the one thing a card is about**, for example:

- the selected tab label
- a hero numeral
- the current value next to a slider

M3 also suggests them for headlines and actions **[P]**. Materia does not use them for
headings in general. With two emphasized styles in
one card, neither stands out.

### 4.3 Materia specifics

- The text of a row has one size on all cards, at each width. Use `rowName` and `rowSecond`
  from `src/styles/card-styles.js`:
  - name: title-small (14/20, 500)
  - second line: body-small (12/16)
- There are three fonts:
  - body: **Figtree** (`hostStyles`)
  - display: `--materia-font-display` (Outfit). Use it only for large numbers and titles,
    once per card. M3 advises caution with an expressive font in title styles **[P]**.
  - accent: `--materia-font-accent` (Fraunces)
- Figtree is a variable font (300–900), so emphasized weights need no extra
  download.
  Weights outside the scale (600, 800) are not tokens.
- Add `font-variant-numeric: tabular-nums` anywhere digits change in place.
  Outfit has proportional figures, so measure the text and reserve the
  width.
- The spec's variable-font axes (width, roundness on Google Sans Flex) are not
  available in Figtree. Do not fake them with `transform: scaleX`.

---

## 5. Shape

### 5.1 Corner scale [T]

| Token | Radius | CSS |
|---|---|---|
| none | 0 | `0` |
| extra-small | 4 | `4px` |
| small | 8 | `8px` |
| medium | 12 | `12px` |
| large | 16 | `16px` |
| **large-increased** (M3E) | 20 | `20px` |
| extra-large | 28 | `28px` |
| **extra-large-increased** (M3E) | 32 | `32px` |
| **extra-extra-large** (M3E) | 48 | `48px` |
| full | fully round. M3 no longer defines it as 50 % **[P]** | `calc(height / 2)`, see below |

Materia has no `--md-sys-shape-*` variables. It writes a radius as a number or as a custom
property of the component. Every number must be one of the values above, or come from one of
them with a reason in a comment.

**Nested corners.** Inside a container with padding, the inner radius is the outer radius minus
the padding **[P]**. With 48 outside and 14 padding, it is 34. The result may be off the scale.

**Full rounding on the web.** `border-radius: 999px` is only safe when all four
corners are equal. When some corners are full and others small (connected
buttons, slider track ends), the overlapping-curves rule in CSS Backgrounds
§5.5 scales **every** corner by one factor and the small corners disappear.
`slider.js` explains it in its comments. Write
the full radius as `calc(var(--h) / 2)` instead.

Some shapes are **asymmetric**, such as a leading or trailing connected button, or the halves
of a split button. They use the four-value form
`border-radius: TL TR BR BL`. If a card can appear in a
right-to-left (RTL) language, mirror the shape with logical properties
(`border-start-start-radius` …).

### 5.2 Shape morphing

M3E components change shape with state. The consistent pattern **[T]** across
buttons is:

| State | Shape |
|---|---|
| Resting, round variant | full |
| Resting, square variant | per size: M → large 16, L/XL → extra-large 28, XS/S → medium 12 |
| **Pressed** | a *smaller* radius that is the same for round and square (XS/S 8, M 12, L/XL 16) |
| Selected (toggle) | round becomes square **[T]**; square becomes round **[P]** (in Compose, the default selected shape is the square) |

On the web, a corner morph between rounded rectangles is a `border-radius` transition:

```css
.btn {
  border-radius: calc(var(--h) / 2);
  transition: border-radius var(--md-sys-motion-expressive-fast-spatial),
              background-color var(--md-sys-motion-fast-effects);
}
.btn:active { border-radius: var(--r-pressed); }
.btn[aria-pressed="true"] { border-radius: var(--r-square); }
```

Common mistakes:

- `:active` lasts one frame on a touch release. Materia's button group replays the morph
  with the Web Animations API (WAAPI) on click (`_playSelectionMotion`). Use that pattern.
  `:active` alone is not enough.
- `border-radius` does not interpolate cleanly between `999px` and `12px`,
  because the overlap scaling makes the corner jump. Transition between real
  values.
- Morph the **shape**, not the box. Use `transform: scale()` only for the
  brief press squash. Never use it to change layout size, because `transform`
  does not affect layout.

### 5.3 The 35-shape library

M3E adds 35 decorative shapes, `MaterialShapes` **[T]**: Circle, Square,
Slanted, Arch, Fan, Arrow, SemiCircle, Oval, Pill, Triangle, Diamond, ClamShell,
Pentagon, Gem, Sunny, VerySunny, Cookie4/6/7/9/12Sided, Ghostish, Clover4Leaf,
Clover8Leaf, Burst, SoftBurst, Boom, SoftBoom, Flower, Puffy, PuffyDiamond,
PixelCircle, PixelTriangle, Bun and Heart. Each is a `RoundedPolygon`, and `Morph`
can change any of them into another.

**When to use them on the web:**

- **Yes:** the background of an avatar or a large icon, the loading indicator, the shape for
  the state of a lock or alarm. These are large, and there is one per card. M3 gives no shape
  a fixed meaning **[P]**, so the icon or the text must name the state.
- **No:** controls. Buttons, chips, sliders and cards stay rounded rectangles.
  A
  user does not see that a cookie shape is a button.
- **No:** many times on one page, such as a grid of 12 clover tiles.

**How Materia draws them.** `src/utils/shapes.js` ports the androidx
`RoundedPolygon` fillet geometry to SVG path strings. Its functions include:

- `roundedPolygonPath`
- `materialCookiePath`
- `softBurstPath` and `boomPath`
- `gemPath`, `pillPath` and `arrowPath`

Draw shapes with those functions, not icon fonts or hand-drawn paths.
Use `segmentsBounds()` when you need the true outline, because the tangent points give a size
that is too small.

**Morphing between two shapes on the web.** CSS can interpolate `clip-path:
path()` and the SVG `d` property only when both paths have **identical command
structure**. Two `MaterialShapes` with different vertex counts do not. You have
three options:

1. Resample both outlines to the same number of cubic segments in JS, as
   `androidx.graphics.shapes.Morph` does. Then animate `d` frame by frame with
   `requestAnimationFrame` and `springAt()` from `motion.js`.
2. Crossfade two shapes and rotate them together. This needs little work, and the
   rotation hides the change.
3. Choose shapes built by the same `roundedPolygonPath` call with the same
   `vertices`. They have the same structure, so CSS can transition them directly.

Safari was later than other browsers with animation of the CSS `d` property **[U]**.
Test on the Home Assistant iOS app, or use option 1.

---

## 6. Motion

### 6.1 Springs, not durations

M3E motion tokens are **springs** (stiffness and damping ratio) in two
families:

- **Spatial**: position, size, rotation, shape. The expressive springs overshoot: they go past
  the end value and come back.
- **Effects**: color and opacity. These are critically damped and never overshoot.

Each family comes in three speeds:

- fast: small components, such as switches and buttons
- default: movement on a part of the screen, such as sheets and rails
- slow: movement on the full screen **[P]**

M3 uses *default* for most motion, and the *fast* springs inside its components **[P]**. In a
dashboard card, *fast* is almost always correct and *slow* almost never is.

### 6.2 The official values [T]

| Token | Expressive (stiffness / damping) | Standard |
|---|---|---|
| fast spatial | 800 / 0.6 | 1400 / 0.9 |
| default spatial | 380 / 0.8 | 700 / 0.9 |
| slow spatial | 200 / 0.8 | 300 / 0.9 |
| fast effects | 3800 / 1.0 | same |
| default effects | 1600 / 1.0 | same |
| slow effects | 800 / 1.0 | same |

Both schemes have the same effects springs. Only the spatial springs differ.

### 6.3 Translating to CSS

CSS has no spring easing. The best approximation is a **`linear()` easing with points from
the spring**. The duration is the settle time of the spring: the time that it needs to stop.
With mass 1, settling to within 0.2% gives the following (computed from the values in §6.2,
rounded):

| Token | Settle | Peak overshoot |
|---|---|---|
| expressive fast spatial | ≈ 350 ms | 9.5 % |
| expressive default spatial | ≈ 410 ms | 1.5 % |
| expressive slow spatial | ≈ 570 ms | 1.5 % |
| standard fast / default / slow spatial | ≈ 155 / 220 / 335 ms | 0.15 % |
| fast / default / slow effects | ≈ 140 / 210 / 300 ms (0.5 % settle; motion.js uses 150 / 233 / 329 ms at a tighter threshold, keep those) | 0 |

**Open: the M3 web page has other times.** The page on the motion physics system converts the
springs to `cubic-bezier` curves for the web **[P]**:

| Token | Curve on the page | Time on the page | Settle time above |
|---|---|---|---|
| expressive fast spatial | 0.42, 1.67, 0.21, 0.90 | 350 ms | ≈ 350 ms |
| expressive default spatial | 0.38, 1.21, 0.22, 1.00 | 500 ms | ≈ 410 ms |
| expressive slow spatial | 0.39, 1.29, 0.35, 0.98 | 650 ms | ≈ 570 ms |
| standard fast / default / slow spatial | 0.27, 1.06, 0.18, 1.00 | 350 / 500 / 750 ms | ≈ 155 / 220 / 335 ms |
| fast effects | 0.31, 0.94, 0.34, 1.00 | 150 ms | ≈ 140 ms |
| default effects | 0.34, 0.80, 0.34, 1.00 | 200 ms | ≈ 210 ms |
| slow effects | 0.34, 0.88, 0.34, 1.00 | 300 ms | ≈ 300 ms |

- The overshoot of both sources is almost equal. The expressive curves of the page peak at 9.2,
  1.4 and 1.9 %.
- The large difference is in the standard spatial springs: the times on the
  page are more than twice as long.
- M3 prefers a real spring. The page gives the curves only for motion without interruption or
  gesture.

Only **expressive fast spatial** visibly bounces. Default and slow have almost no
overshoot. They look softer.

**Use the tokens, never literals.** `src/utils/motion.js` exposes each token as
a shorthand (`<duration> <easing>`) and as separate `-duration` and `-easing`
properties:

```js
static styles = [motionTokens, css`
  .chip {
    transition: border-radius var(--md-sys-motion-expressive-fast-spatial),
                background-color var(--md-sys-motion-fast-effects);
  }
`];
```

For WAAPI, import `MOTION` and use `{ duration: MOTION[k].ms, easing:
MOTION[k].easing }`. For canvas or SVG frame loops, use `springAt(t, k, zeta)`.

Rules:

- Never pair a spring's `-easing` with a duration you chose yourself. A
  `linear()` curve stretched to a different duration is a different spring.
- `linear()` needs one of these browsers, or a newer version:
  - Chrome 113
  - Firefox 112
  - Safari 17.2

  The Home Assistant app on an older iOS ignores the whole declaration. A `cubic-bezier`
  declaration before it helps only for literal values. A declaration with `var()` always
  parses, so it replaces the first one. Then no easing applies. For tokens, put the fallback
  in motion.js, for example under `@supports not (transition-timing-function: linear(0,
  1))`.
- **Interruption.** A real spring continues with its current speed. A CSS transition starts
  again from the current *value*, with no speed. During a drag, set the position directly from
  the pointer. Use the spring only for the release.
- Duration-based tokens still exist for non-spring work [T]:
  - `short1–4` = 50–200 ms
  - `medium1–4` = 250–400 ms
  - `long1–4` = 450–600 ms
  - `extra-long1–4` = 700–1000 ms
- The easings for these tokens are:
  - standard `cubic-bezier(0.2, 0, 0, 1)`
  - standard-decelerate `(0, 0, 0, 1)`
  - standard-accelerate `(0.3, 0, 1, 1)`
  - emphasized-decelerate `(0.05, 0.7, 0.1, 1)`
  - emphasized-accelerate `(0.3, 0, 0.8, 0.15)`
- Use these durations and easings for keyframe loops such as the loading indicator's
  rotation, not for state changes.
- M3 no longer maintains this system, but its own transitions between views still use it **[P]**.
  A common transition, such as a sheet that enters, has no overshoot.

> **Divergence:** Materia's current `motion.js` curves do not match §6.2. Its
> expressive spatial springs overshoot 15 %, 12 % and 8 %, and its standard
> spatial springs settle in 250, 392 and 575 ms. That is longer than the computed times and
> shorter than those of the M3 page. Do not correct single cards (see §12). Generate the table
> again when the open point of §6.3 has an answer.

### 6.4 Reduced motion

`motionTokens` collapses every token to `1ms linear` under
`prefers-reduced-motion: reduce`, including the split `-duration` and `-easing`
properties. So:

- Everything that uses the tokens follows this automatically.
- Everything that does **not** use them must check
  `matchMedia("(prefers-reduced-motion: reduce)")` itself. Materia's button group does this.
  Examples are:
  - keyframe loops
  - WAAPI calls
  - `requestAnimationFrame` loops
- Reduced motion does not mean *no feedback*. Keep color and state-layer
  changes so the user still sees that the press worked. Stop continuous
  motion: wavy progress becomes flat, and the loading indicator becomes a
  static shape or a slow opacity pulse.
- M3 asks for soft fades in place of slides and scaling, and for no shape morph **[P]**.
  Materia's tokens also make the fades instant (§12).

---

## 7. Interaction states, focus and targets

### 7.1 State layers

A state layer is `currentColor` (the content color) drawn over the container
at a fixed opacity:

| State | Opacity |
|---|---|
| Hover | 8 % [T] |
| Focus | 10 % [T] [P] |
| Pressed | 10 % [T] [P] |
| Dragged | 16 % [T] |

Older M3 and `@material/web` 2.x have 12 % for focus and press. The pages and the current tokens
have 10 %. Use 10 % in new work. Materia's button and button group use it, and other parts
still have 12 % (§12). Show only one state layer at a time **[P]**.

```css
.surface { position: relative; overflow: hidden; }
.surface::before {
  content: ""; position: absolute; inset: 0; border-radius: inherit;
  background: currentColor; opacity: 0; pointer-events: none;
  transition: opacity var(--md-sys-motion-fast-effects);
}
.surface:hover::before { opacity: .08; }
.surface:active::before { opacity: .10; }
@media (hover: none) { .surface:hover::before { opacity: 0; } }
```

On a touch screen, the hover tint can stay after a tap. `hover: none` prevents that.

Disabled content is `on-surface` at 38 %, and the disabled container of a button is
`on-surface` at 10 % [T] [P]. Some other parts keep 12 %, such as the border of an outlined
card [T]. Materia also grays out unavailable entities
(`unavailableStyles`). This is a deliberate addition to the spec, and the code documents it.

### 7.2 Focus ring [T]

| Property | Value |
|---|---|
| Width | 3px |
| Offset | 2px outward, or an inner ring at −3px |
| Color | `secondary` |
| Shape | follows the element's own radius |

```css
.target:focus-visible {
  outline: 3px solid var(--md-sys-color-secondary, currentColor);
  outline-offset: 2px;
}
```

Use `:focus-visible`, never `:focus`, so a pointer press does not draw the
ring. Several Materia elements use `primary` for the ring. See §12.

### 7.3 Touch targets

- The **minimum interactive target is 48 × 48** [T], from MCA's slider "minimum
  touch target 48dp" and the M3 accessibility guidance. The *visual* size can be
  smaller. XS buttons are 32px tall, so the target is larger than
  the button you see. Materia's pattern is `min-height: max(48px, var(--h))` on the
  interactive wrapper, with the visual surface centered inside it.
- M3 recommends 8dp or more between targets in most cases **[P]**.
- Adjacent targets must not overlap. In a connected group with 2px gaps, each
  button's own box is the target, and the group's height is
  `max(48px, height)`.
- Drag targets (sliders) take the full row height. For an XS slider in Materia, that is the 44px
  handle height, 4 less than the minimum for touch. M3 accepts 44 only for a mouse or stylus
  **[P]**. In Materia, a native `<input type="range">` covers the
  whole row.

---

## 8. Components

Each entry gives the facts from the spec first. Then it gives the web translation and the
status in Materia. The table in §11 lists the status of every component.

### 8.1 Buttons (the size ladder everything else reuses) [T]

| Size | Height | Icon | Icon–label gap | Side padding | Square radius | Pressed radius | Outline width | Label |
|---|---|---|---|---|---|---|---|---|
| XS | 32 | 20 | 8 | 16 | 12 | 8 | 1 | label-large |
| S | 40 | 20 | 8 | 16 | 12 | 8 | 1 | label-large |
| M | 56 | 24 | 8 | 24 | 16 | 12 | 1 | title-medium |
| L | 96 | 32 | 12 | 48 | 28 | 16 | 2 | headline-small |
| XL | 136 | 40 | 16 | 64 | 28 | 16 | 3 | headline-large |

There are five color styles:

- filled
- tonal
- outlined
- elevated
- text

Toggle buttons swap the unselected and selected colors and morph shape (§5.2). S and M are
enough for almost every card. Use L or XL only for a single, primary action.

### 8.2 Button groups

M3E has **one component with two configurations** [T, MCA]:

**Standard button group.** Independent buttons laid out in a row.

- The gap between buttons is **12 dp at S** [T]. Other sizes **[P]**: XS 18,
  M/L/XL 8.
- **Width morph on press [T]:** the pressed button grows by
  `ExpandedRatio = 0.15` (15 % of its width), and its immediate neighbors give
  up that width, using the **fast spatial** spring. The total row width does
  not change.
- Every button in a group uses the same size. M3 allows mixed sizes only for a rare hero moment
  **[P]**. Shapes may be round or square,
  but the whole group uses one or the other.
- Overflow collapses into a trailing "more" icon button that opens a menu.

On the web, you can approximate the width morph with flex-grow, because flex
is animatable:

```css
.group { display: flex; gap: 12px; }
.group > * { flex: 1 1 0; transition: flex-grow var(--md-sys-motion-expressive-fast-spatial); }
.group > .pressed { flex-grow: 1.15; }
```

This is an approximation. With n equal items, `flex-grow: 1.15` widens the pressed button by
0.15/(n+0.15) (≈ 9.5 % for three). It also shrinks all other buttons. Compose widens the
pressed button by 15 % and takes the space only from the buttons next to it. For buttons
sized by their content, measure the widths and animate them with WAAPI. It is part of the
effect that the neighbors become slightly narrower.

**Connected button group.** This replaces the deprecated segmented button.

- **2 dp** between buttons [T].
- Outer corners are full. **Inner corners are 8 dp at S** [T].
  **Pressed inner corners are 4 dp** [T].
- The **selected** button's inner corners go to **50 %**. So the selected button becomes a
  fully rounded pill inside the row [T].
- Other sizes **[P]**: inner corners XS 4, M 8, L 16, XL 20. A square group has the same values
  on its outer corners.
- M3 uses this group only for buttons that can be selected, and with one color style per group
  **[P]**.
- **No width morph.** Only shape and color show the selection.
- ARIA: single-select groups use `role="radiogroup"` with `role="radio"`, or
  `aria-pressed` on buttons inside a `role="group"`. Multi-select groups use
  `aria-pressed`.

### 8.3 Split button [T]

A leading action and a trailing menu toggle, joined as a special case of a
connected group.

| Size | Height | Inner corner | Inner corner pressed/hovered | Trailing icon |
|---|---|---|---|---|
| XS | 32 | 4 | 8 | 22 |
| S | 40 | 4 | 12 | 22 |
| M | 56 | 4 | 12 | 26 |
| L | 96 | 8 | 20 | 38 |
| XL | 136 | 12 | 20 | 50 |

The gap is always 2 dp, and outer corners are full. When the menu is open, the
trailing half becomes a **circle** (inner corners 50 %) and its chevron rotates
180°. The colors do not change when it is open: there is only a state layer **[P]**. The chevron
uses the standard motion scheme, and the menu stands 4 dp from the button
**[P]**. Put `aria-expanded` and `aria-haspopup="menu"` on the trailing half.

The color styles are:

- filled
- tonal
- elevated
- outlined

### 8.4 FAB and FAB menu [T]

The FAB menu **replaces the speed dial and stacks of small FABs**. It opens
from any FAB size, but not from an extended FAB or another component **[P]**. On the web, the FAB
opens a normal menu, with a recommended gap of 4 dp **[P]**. When open, the FAB
becomes a 56 dp circular close button
with a 20 dp icon.

Menu items have:

- a pill shape, 56 dp tall
- 4 dp between items
- 24 dp side padding
- a 24 dp icon, with an 8 dp icon–label gap
- elevation level 0. The close button has level 3

A FAB is rarely right on a dashboard, because Home Assistant already has its own header and
navigation. A FAB menu fits only in a full-screen pop-up (browser_mod). M3 does not allow a FAB
or an extended FAB on a card **[P]**.

### 8.5 Toolbars [T]

- **Floating toolbar:** horizontal or vertical. It can stand next to a FAB.
  - 64 dp tall, full radius
  - at least 16 dp from the edge, or 24 dp for a vertical one
  - 8 dp leading and trailing space, 4 dp between items
  - *standard* style: `surface-container`
  - *vibrant* style: `primary-container`, with `on-primary-container` items and a
    `surface-container` selected item
- **Docked toolbar:** **replaces the bottom app bar**, which is deprecated but still
  available.
  - 64 dp tall, **square corners**. On the web and on large screens, it may be rounded **[P]**
  - at least 16 dp leading and trailing space
  - 32 dp between items by default, or 8 dp when they are centered **[P]**. Other spacing is allowed

In Materia, a toolbar is a `materia-button-group` with `group: standard`, `bar: true` and
icon-only buttons. Do not add a card.

### 8.6 Loading indicator [T]

This is for waits **between 200 ms and five seconds** **[P]**. A shorter wait gets no indicator.
The loading indicator replaces most indeterminate
circular spinners [T, MCA]. A wait with a known end
gets a determinate indicator instead.

- Container 48 × 48, full radius. Indicator 38 dp. The size may be 24 to 240 dp, in the same
  ratio **[P]**.
- Uncontained: `primary`. Contained: `on-primary-container` on
  `primary-container`.
- The indeterminate version morphs through **SoftBurst → Cookie9 → Pentagon →
  Pill → Sunny → Cookie4 → Oval**.
  - A new morph starts every **650 ms**, with a spring (stiffness 200, damping 0.6).
  - Each morph adds a quarter turn.
  - A continuous linear rotation of 360° takes **4666 ms**.
- The determinate version morphs Circle → SoftBurst and rotates −180° across
  0 → 100 %. It exists in Compose. The M3 pages describe only the indeterminate one. They advise
  against a change from a loading indicator to a determinate progress indicator **[P]**.

Web recipe: precompute the seven outlines with `shapes.js` at one vertex count,
then animate in a rAF loop. Under reduced motion, show a static SoftBurst. No
Materia element implements this yet.

### 8.7 Progress indicators [T]

| | Linear | Circular |
|---|---|---|
| Track / active thickness | 4 (thick: 8 [T, MCA]) | 4 |
| Active–track gap | 4 | 4 |
| Stop indicator (end dot) | 4 | — |
| Size | — | 40 (wavy: 48) |
| **Wave amplitude** | 3 | 1.6 |
| **Wavelength** | 40 determinate · 20 indeterminate | 15 |
| Wave container height | 10 | — |
| Colors | active `primary`, track `secondary-container` | same |

- In the determinate wavy version, **the amplitude is zero below 10 % and above
  95 %** progress. It changes over `long2` (500 ms). The line must be flat at the start and the
  end of a task.
- The wave travels continuously. Under reduced motion, stop it and draw a flat
  line.
- **Contained** progress (M3E) **[U]**: a thick track with a rounded active
  segment inset inside it, used for media and timers. It is the same tokens at
  the thick size. The M3 pages do not name this variant. They only allow another thickness.
- The size of 40 (wavy 48) is the default. A circular indicator may be 24 to 240 dp, and the wave
  scales with it **[P]**.
- The track of a linear, determinate indicator needs a stop indicator when it has less than 3:1
  contrast with its background **[P]**. A circular or indeterminate one has none.
- A linear indicator does not fit in an element under 40 dp. At a very low value, its active part
  is a dot **[P]**.

Web translation: draw the wave as an SVG path, sampling `sin` across the
width, and clip it to the progress. Animate the phase with a CSS `translateX`
of one wavelength (as `materia-media-progress` does). For rings, use
`pathLength="100"`.

### 8.8 Sliders [T]

This is the most detailed M3E redesign, and the one Materia is closest to.
`src/primitives/slider.js` carries the token citations.

**Anatomy:**

- active track, handle and inactive track
- stop indicators. The one at the end of the inactive track is there by default. It may go when
  the track has 3:1 contrast, or when icons or text mark the ends **[P]**
- value indicator (optional)
- inset icon (optional)

**Sizes** [T, from MCA `m3_comp_slider_*` tokens]:

| Size | Track height | Track outer corner | Handle height | Inset icon |
|---|---|---|---|---|
| XS (default) | 16 | 8 | 44 | — |
| S | 24 | 8 | 44 | — |
| M | 40 | 12 | **open**: 44 or 52 | 24 |
| L | 56 | 16 | 68 | 24 |
| XL | 96 | 28 | 108 | 32 |

**Open: the handle height of size M.** The sources give 44 or 52. For the other sizes, all
sources agree. Materia uses 44.

- 52: the measurements on the [slider specs page](https://m3.material.io/components/sliders/specs) **[P]**
- 44: the token `slider.medium.active.handle.height` **[T]**, in both
  [MCA](https://github.com/material-components/material-components-android/blob/master/lib/java/com/google/android/material/slider/res/values/tokens.xml)
  and [Material Web](https://github.com/material-components/material-web/blob/main/tokens/versions/latest/sass/_md-comp-slider-medium.scss)

**Shared geometry** [T]:

- Handle: **4 dp wide** at every size, full radius. Its width narrows to **2 dp
  when pressed or focused**. Hover leaves it at 4 dp. The page names only press and drag **[P]**.
- There is a **6 dp gap** between the handle and the track on both sides.
- **Inside corners** (the track ends facing the handle) are **2 dp**. Outer
  corners use the size's corner value above.
- Stop indicators are **4 dp** dots with 4 dp trailing space [T]. Materia centers them in the
  cap, which gives 6 dp at XS and more at S and M.
- Value indicator: an `inverse-surface` pill with `inverse-on-surface`
  label-large text, **12 dp above** the handle [T]. It shows only while
  dragging or focused. The page names only press and drag **[P]**.
- Colors:
  - active track and handle: `primary`
  - inactive track: `secondary-container`
  - stops: `on-primary` on the active track, `on-secondary-container` on the inactive track
  - disabled handle and active track: `on-surface` 38 %
  - disabled inactive track: `on-surface` 12 %

**Configurations:**

- **Standard** (formerly "continuous") and **stops** (formerly "discrete"),
  which draws a stop indicator per step [T, MCA].
- **Centered:** the active track grows from the midpoint towards the handle in
  either direction, for signed values such as EQ, balance or a temperature
  offset [T, MCA]. Stop indicators sit at both ends.
- **Range:** two handles with the active track between them. Each handle keeps
  its own 6 dp gaps. Do not make it vertical **[P]**.
- **Vertical:** the same tokens rotated. Track "height" becomes width
  [T, MCA]. Usually bottom-to-top (`reverseDirection` in Compose).
- **Inset icon:** M, L and XL only, standard configuration only [T, MCA]. The
  icon sits inside the track at the leading end. When the active track becomes
  too short to hold it, it moves to the inactive side **[P]**. Use it for a
  glanceable meaning such as volume or brightness, not as a label substitute.

**Web translation:**

- Keep a transparent native `<input type="range">` over the drawn parts. It provides
  keyboard control, touch input, `role="slider"` and `aria-valuenow`. Size its thumb to the
  handle width so pointer-to-value mapping matches the drawing. Materia does this.
- M3 also has Space with an arrow key for a larger step **[P]**. The native input does not have it.
- Handle travel is `0 … (width − 4px)`. The active track ends one gap before
  the handle, and the inactive track starts one gap after it.
- Write outer radii as numbers (`8px`, `12px` …), never `999px`, or the 2 dp
  inside corners collapse (§5.1).
- For vertical sliders, rotate a horizontal slider with
  `writing-mode: vertical-lr; direction: rtl` on the input. Do not use
  `transform: rotate`, which leaves layout untouched.
- Move the handle with an **effects** spring, never a spatial one (§2).
- Animate the pressed narrowing with **fast effects**.

### 8.9 Carousel [P]

M3 carousels show items at large, medium and small widths in one row, and items
change size as they scroll. The layouts are:

- *multi-browse*: mixed sizes
- *uncontained*: the same size, cut off at the edge
- *hero*: one large item and a small preview. In the centered form, there is one at each side
- *full-screen*: vertical

The carousel clips items with an extra-large (28) radius. The content stays centered while
the mask narrows **[U]**. On the web, use `scroll-snap-type: x mandatory` with mask widths
driven by a scroll-timeline or an IntersectionObserver. An *uncontained* carousel scrolls freely
by default.

On a page that scrolls vertically, the user must be able to see all items without horizontal
scrolling, for example with a button above or below the carousel. With reduced motion, all items
have the same size. `materia-cards` with `carousel:
true` is a scrolling rail of equal tiles, which is closest to *uncontained*.

### 8.10 Lists

M3E lists have two styles, **standard** and **segmented** **[P]**. In the segmented style:

- each item is its own rounded surface
- the first and last items have the outer radius of 16 **[P]**
- the inner corners are extra-small (4) [T, `ItemContainerExpressiveShape`]
- the gap between items is 2 [T, `SegmentedGap`]

An item has 16 at both sides [T]. The baseline list has 24 at the trailing side **[P]**.
`ExpandedListTokens` are for a list that opens and closes, not for selection.

- **Modes [P]:** a list has one mode at a time. Items that can be selected have no second action.
  The modes are:
  - no action
  - one action
  - several actions
  - single-select
  - multi-select
- **Selection:** the fill is `secondary-container` [T], and all corners become 16 **[P]**. Color
  alone is not enough **[P]**. Add one of these:
  - a check
  - a radio button
  - a checkbox
- **Trailing part [P]:** an icon shows a status and does nothing. An action needs an icon button.

`materia-list` with its tonal surface is the foundation for this.

**One rule for groups of cards.** Cards and rows that form one group are a segmented list:

- inner corners 4
- gap 2
- outer corners those of a card (28)

The 28 is a choice of Materia, because M3 has 16 (§12). This rule applies to:

- a joined `materia-stack` (also with `columns`: only the corners of the whole grid are 28)
- the rows of `materia-climate-panel`
- the rooms, presets and devices of `materia-weekly-scheduler` (outer corners 20 and 12)

Connected **buttons** keep the inner corners of
§8.2, which are 8 at S and M. So a row of choices and a list of items stay different components.

### 8.11 Navigation [P except where marked]

- **Navigation bar:** shorter in M3E. Items can show the icon above the label
  (narrow screens) or beside it (medium screens). The active indicator is a
  pill behind the icon. Beside the icon, the label is inside the pill too. The bar has three to
  five items, always with a label. ("Flexible navigation bar".)
- **Navigation rail:** collapsed and expanded states. The expanded rail
  replaces the navigation drawer in many layouts. The active item's indicator
  grows to hold the label. A rail stands at the edge of the window, never inside the content, and
  not on a phone. `materia-tabs` (vertical tab rail) has the look of a rail inside a card. That is
  a Materia pattern (§12).
- **Tabs:** they form one row. Secondary tabs use an underline of 2 dp over
  the full width **[U]** (the page gives no width). `ScrollableTabRow` is deprecated
  in favor of the primary and secondary scrollable variants [T, Compose]. Primary tabs use an
  indicator under the content's width:
  - 3 dp high
  - 2 dp inset at each side
  - at least 24 dp wide

Home Assistant itself does the page navigation. Materia only implements *in-card*
navigation (tabs, segmented choices). Do not rebuild Home Assistant's sidebar or header.

### 8.12 App bars [P]

M3E adds **flexible** medium and large top app bars, with a subtitle and expressive collapse
on scroll. The headline has at most two lines. The docked toolbar replaces the bottom app
bar (§8.5) [T, MCA]. In Materia,
`materia-heading` (a section heading) and the hero cards fill the visual role of a large app
bar title. Never pin a bar inside a card.

### 8.13 Deprecated or replaced in M3E

| Old | Use instead | Source |
|---|---|---|
| Segmented button | Connected button group | [T, MCA] |
| Bottom app bar | Docked toolbar | [T, MCA] |
| Speed dial / stacked small FABs | FAB menu | [T, MCA] |
| Indeterminate circular progress for short waits | Loading indicator | [T, MCA] |
| "Continuous" / "discrete" slider names | "Standard" / "stops" | [T, MCA] |
| 4 dp track + 20 dp round thumb slider | 16 dp+ track, 4 dp bar handle | [T] |
| Navigation drawer in many layouts | Expanded navigation rail | [P] |
| Assist and suggestion chips | XS button | [P] |
| S button with 24 dp side padding | 16 dp | [P] |
| Baseline list, baseline medium and large app bars | Expressive list, flexible app bars | [P] |
| `ScrollableTabRow` | Primary/secondary scrollable tab rows | [T, Compose] |
| Color roles `background`, `on-background`, `surface-variant` | `surface`, `on-surface`, `surface-container-*` | [T] |

In a button, a circular progress indicator stays correct for a wait under five seconds **[P]**.

### 8.14 Other parts that Materia uses [P]

**Card.** M3 gives these values:

- medium corners (12)
- 16 at the sides
- at most 8 between cards

M3 advises caution with large or full corners on a dense card. There are three variants:

- filled: `surface-container-highest`
- elevated: `surface-container-low`
- outlined: `surface` with an `outline-variant` border

A card is one large target, or its controls are the targets. On a phone, the content of a card does
not scroll, and a card contains nothing that the user swipes, such as a carousel.

**Filter chip.** Chips form a set: one chip alone is not a filter.

- 32 high [T], with corners of 12
- when selected: fully round and `secondary-container`
- a gap of 8 between chips
- a label of at most 20 characters

**Switch.** A choice between two opposite options is not a switch, but a connected button group.

- track 52 × 32, in a target of 48
- handle 16; 24 when on or with an icon; 28 when pressed
- on: `primary` with an `on-primary` handle
- off: `surface-container-highest` with an `outline` border and handle
- works at once
- always has a label

**Text field.** The filled one is the default.

- corners of 16 (baseline 4)
- `surface-container` (baseline `surface-container-highest`)
- a label that is always visible and never cut off
- an error text in the place of the supporting text, so the height does not change

**Dialog.** A full-screen dialog is only for a phone. A basic dialog has these values:

- 280 to 560 wide
- corners 28
- padding 24
- `surface-container-high`
- the confirming action at the trailing edge

**Bottom sheet.** On a wide screen, a side sheet can replace it: at most 400 wide, always with a
close button. A bottom sheet has these values:

- at most 640 wide
- `surface-container-low`
- top corners 28 [T]
- a drag handle that also works with a tap
- a modal one has a scrim and closes with a tap on it

---

## 9. Accessibility

- **Contrast:** text needs 4.5:1, or 3:1 at 18.66px bold / 24px regular and
  above. Non-text UI parts (track edges, focus rings, icons) need 3:1. Container
  pairs guarantee only 3:1 **[P]**. `test/palette-contrast.test.js` checks Materia's own
  palette. Extend it when you add a custom role.
- **Never by color alone:** a selected button changes its shape as well as its color. An
  unknown value gets an em dash as well as an `outline-variant` track. A selected list item needs
  a second sign too (§8.10).
- **Targets:** 48 × 48 minimum (§7.3).
- **Focus:** every interactive element shows a `:focus-visible` ring (§7.2).
  Composite widgets (button groups, tabs, lists, menus) need a keyboard model, using arrow
  keys and roving `tabindex`.
- **Names:** icon-only buttons need `aria-label`. Sliders need `label` (it
  passes through to the input's `aria-label`) and a human `aria-valuetext`
  such as "42 %" or "21.5 °C".
- **Motion:** respect `prefers-reduced-motion` (§6.4). Nothing should flash
  more than three times per second.
- **Text scaling:** sizes in px follow Home Assistant's zoom. Do not clip labels to fixed
  heights. Ellipsize, and let the row grow. M3 is stricter for some labels **[P]**:
  - A button label is complete and on one line. Two lines are allowed at 200 % text size.
  - A navigation label is complete up to 200 %, and may wrap.
  - A tab label is cut off only when there is no other way.

---

## 10. Review checklist

Use this when reviewing a card or element.

**Do**

- [ ] Every color is a role, with a fallback chain for anything non-spec
     . Text on a fill comes from a container pair.
- [ ] Every radius is on the §5.1 scale, or derived from height with a comment.
- [ ] Every font size, line height and weight is a §4 style, or its emphasized
      twin.
- [ ] Every transition uses `--md-sys-motion-*`: spatial for shape and
      position, effects for color and opacity.
- [ ] Value-bearing positions (handles, needles, progress heads) use effects
      springs.
- [ ] Hover 8 %, focus and press 10 % state layers, with `@media (hover: none)`
      handled.
- [ ] `:focus-visible` ring, 3px, offset 2px, `secondary`.
- [ ] Interactive targets are at least 48 × 48 even when the visual is smaller.
- [ ] `prefers-reduced-motion` stops continuous animation, and JS-driven
      animation checks it.
- [ ] The card renders well at ≈236px and ≈484px column widths.
- [ ] Unknown and zero values are drawn differently.
- [ ] Sizes are the smallest that do the job. One emphasized element per card.

**Don't**

- Add a new card where an option on an existing one would do.
- Use explanatory small text, helper sentences or captions in production
      UI. Labels and state words only.
- Use `999px` on a shape with mixed corner sizes.
- Use literal `cubic-bezier(...)` or `ms` values for state changes, or pair
      a spring easing with your own duration.
- Use `transform: scale()` to change a component's layout size.
- Use a segmented button, bottom app bar or speed dial (§8.13).
- Use a shape from the 35-shape library as a control's container.
- Put a spinner on something that has a known end.
- Add more than one wavy, morphing or looping animation visible per card.
- Put a backtick anywhere inside a `css` template.

---

## 11. Materia mapping

Status key: **✓** implements the M3E component · **≈** partial or adjacent ·
**—** missing.

| M3E component | Materia | Status | Notes |
|---|---|---|---|
| Button (XS–XL, round/square, toggle morph) | `materia-button` | ✓ | Sizes and radii match §8.1. Outlined width is fixed at 1px (spec: L 2, XL 3). |
| Icon button | `materia-button` (icon-only) | ✓ | Square footprint follows the height. M3 also has a narrow and a wide version per size. |
| Standard button group | `materia-button-group` `group: standard` | ≈ | No 15 % width morph. Gap defaults to 8 (spec S: 12). |
| Connected button group | `materia-button-group` (default) | ≈ | 2px gaps ✓, selected → pill ✓. Options that do not fit go in a menu behind the last button. Pressed inner corner 4 (S) ✓. Multi-select pressed corner of S is 8 (spec 4). |
| Segmented button (deprecated) | `materia-icon-row` → forwards to button group | ✓ | Legacy alias, as intended. |
| Split button | `materia-split-button` | ≈ | 2px gap ✓, chevron rotation ✓. Inner corners use the button's square radii (12/12/16/28/28; spec 4/4/4/8/12). Trailing icon 20–40 (spec 22–50). |
| Split button, trailing part | `src/primitives/unfold.js`: `materia-room` | ≈ | 48px wide, gap 2, inner corner 4, icon 26. When it is open: round and `secondary-container` (the spec keeps the color). As high as its row. |
| FAB / FAB menu | — | — | Rarely right on a dashboard (§8.4). |
| Floating toolbar | `materia-button-group` with `bar: true` | ✓ | — |
| Docked toolbar | — | — | — |
| Loading indicator (plain / contained) | — | — | `shapes.js` already has SoftBurst and the cookies. |
| Linear progress, wavy | `materia-media-progress` | ≈ | Amplitude 2 / wavelength 32, player variant 3 / 36 (spec 3 / 40). Check the 10 %–95 % amplitude ramp. |
| Circular progress, wavy | `materia-expander` `progress` | ≈ | 44 across in a large row and 36 in a normal one (default 48, allowed 24 to 240), so the icon keeps its column. |
| Determinate ring | glance-tile and select-hero rings, doorbell countdown | ≈ | glance-tile and select-hero use `pathLength="100"`. Check the doorbell ring before reusing it. |
| Slider XS / S / M | `materia-slider` (primitive), `materia-level` | ✓ | Tokens cited in source. The handle height of M is open (§8.8). |
| Slider L / XL | — | — | Handle height must grow to 68 / 108. |
| Slider inset icon | `materia-climate-panel` with `slider: icon` | ✓ | Size M, standard configuration only, never with stops. It moves to the inactive part when the active part has no room. |
| Slider stops / value indicator | `materia-slider` `ticks`, `show-label` | ✓ | — |
| Centered slider | — | — | Needed for signed offsets. |
| Slider of a target | `materia-climate-panel` | ≈ | Size S, and M with an icon. No stop indicator at the end, and only the handle takes a touch (§12). |
| Range slider | `materia-climate-panel` with two targets | ✓ | Internal to the card. |
| Vertical slider | — | — | — |
| Bar-style level picker | `materia-bar-select` | ≈ | Not an M3 component. A deliberate Materia pattern. |
| Switch | `materia-switch` | ✓ | — |
| Checkbox | `materia-checkbox` | ✓ | — |
| Filter chips | `materia-chips` | ≈ | Drawn as toggle buttons of size S (§12). |
| Menu | `materia-menu`, split-button menu | ≈ | The vibrant style has the M3E colors. The split-button menu selects with `secondary-container` (spec `tertiary-container`). |
| Carousel | `materia-cards` / `materia-carousel` | ≈ | Equal-tile rail. No multi-browse masks. |
| List (standard / segmented) | `materia-list` | ≈ | Tonal surface option. No segmented items. |
| Navigation rail / tabs | `materia-tabs` | ≈ | Vertical rail with a growing indicator, inside a card (§12), or a horizontal bar with icon buttons (`buttons`) at its end. |
| Navigation bar | — | — | Home Assistant itself does the page navigation. |
| Top app bar (flexible) | `materia-heading`, hero cards | ≈ | Visual role only. |
| Expressive shapes library | `src/utils/shapes.js` | ≈ | Subset of the 35, drawn as SVG. No `Morph` port. |
| Date / time pickers | `materia-calendar` primitive, `materia-time-input` | ≈ | Time input uses the native platform picker. |
| Badge | `materia-badge` | ≈ | Home Assistant header badge, not the M3 notification badge. |
| Motion schemes | `src/utils/motion.js` | ≈ | Token names ✓. Values diverge (§12). |

---

## 12. Known divergences in Materia today

This is a list of places where Materia differs from the spec. Do not copy them. Fix each one
only in a separate change.

1. **`motion.js` spatial springs.** The shipped expressive spatial curves peak
   at about 1.148, 1.12 and 1.08 (fast, default, slow). The tokens (800/0.6,
   380/0.8, 200/0.8) peak at about 1.095, 1.015 and 1.015. Default and slow
   are therefore visibly bouncier than spec.

   The standard spatial curves settle in 250, 392 and 575 ms, against roughly 155, 220 and
   335 ms for 1400, 700 and 300 at damping 0.9. The M3 page gives 350, 500 and 750 ms, so
   the source for these times is **open** (§6.3). The expressive overshoot is too high by both
   sources. The effects curves match. Fix, after that decision: regenerate
   the table in one change, then look at the humidifier, button group and lock
   again. `springAt()` defaults (560 / 0.56) are not a token either.
2. **Hand-written curves.** Do not write `cubic-bezier` by hand. Hand-written curves
   remain in:
   - lock and alarm
   - bar-select and select-hero
   - doorbell
   - the WAAPI call of the button element

   Doorbell also pairs a spring easing with a `0.3s` duration
   (§6.3).
3. **Connected button group.** Only the single-select group has the corner morph of the
   spec. In multi-select mode, the pressed corner of every size comes from
   `SIZES.pressedCorner`.
4. **Standard button group.** It has no 15 % width morph on press and
   defaults to an 8px gap (spec S: 12).
5. **Split button.** Its inner corners reuse button square radii instead of
   the split-button tokens (§8.3).
6. **Slider.** XS and S are correct. The handle height of M is **open** (§8.8);
   `materia-climate-panel` uses 52. `materia-slider` has no:
   - sizes L and XL
   - inset icon
   - centered, range and vertical configurations

   `materia-slider` centers the stop indicators in the cap. It does not place them at the
   4 dp trailing space [T].
7. **Focus rings.** Several elements use `primary`, and some are 2px wide. The spec ring is
   `secondary` and 3px, either 2px outward or as an inner ring at −3px [T].
8. **Radii off the scale.** The data-state placeholder uses 24px. The `materia-level`
   control's "on" shape uses 18px. Neither is a token (nearest: 20 or 28, and 16).
9. **Wavy media progress.** The compact variant uses amplitude 2 and wavelength
   32, the player variant 3 and 36. The spec has 3 and 40.
10. **Energy bar of `materia-card`.** The gaps are 2px (spec 4), and the ends at a
    gap have the 2px inside corners of the slider. The track is a tint of `primary`.
    In a light theme, `secondary-container` is almost the color of a filled card.
    `materia-bars` has the same track.
11. **Level tube of `materia-glance-tile`.** M3 has no such part. The widths are 20, 28, 36
    and 48px, by the width of the tile. The ends are full corners. The empty part is a tint
    of the level color.
12. **Buttons of `materia-select-hero`.** On the colored card, an unselected button is a
    12 % tint of the text color. The selected button swaps the two colors of the card. A
    theme role does not fit on a color from `color`. A `sidekick` uses `secondary-container`
    and `secondary`.
13. **Opened rows.** The outer corners are those of the row: 28px. The segmented
    list of the spec has 16. A change of corner between the row and its list would show two
    different parts.
14. **Size of the switch.** `materia-switch` and `materia-expander` draw it at 44 by 26px
    (spec 52 by 32). Its touch target is 48px.
15. **Modes of `materia-climate-panel`.** With more than four modes, the card has a toggle
    button for the power and a button that opens a menu.
16. **Track and buttons of `materia-climate-panel`, and the track of `materia-level` with a
    `slider_color`.** The inactive track is a tint of 24 % of the active color, and the minus
    and plus buttons use `surface-container`. M3 has `secondary-container` for both. In a light
    theme, that is almost the color of a filled card. While the device is idle, the active part
    is a tint of 55 %. While it is off, the slider has the color `outline`.
    A pressed button becomes `surface-container-lowest`. A button below the mouse is halfway
    to that color. M3 has a state layer in the content color. With that layer, these buttons
    get almost the color of the card (contrast 1.07 in a dark theme).
17. **Touch on the slider of `materia-climate-panel`.** Only a drag of the handle changes the
    target. M3 also changes it with a tap on the track. On a phone that stays on this page, a
    stray touch must not change the target. The slider also has no stop indicator at its end,
    because the ends of the range have no meaning for a target.
18. **Corners of a card and of a group.** They are 28. M3 has 12 for a card and 16 for a segmented
    list, and advises caution with large corners on dense cards. This is a choice: all cards on a
    page have the same corners.
19. **Colors of a selected button.** The button group goes from `surface-container` (the filled
    style) to `secondary` (the tonal style) by default. Some other parts use `secondary-container`, which
    is the unselected tonal color in M3. This is a choice: `primary` stays free for one part per card.
20. **Rail inside a card.** `materia-tabs` stands vertically by default. M3 has a rail only at the
    edge of the window, and tabs only in a row.
21. **Joined buttons without a selection.** The open, stop and close buttons of a shutter on
    `materia-card` look like a connected group. M3 uses that group only for buttons that can be
    selected.
22. **Open trailing part.** In `materia-room` it becomes `secondary-container`. M3 changes
    only its shape and adds a state layer.
23. **State layers of 12 %.** The disabled fill of `materia-button` is 12 % (spec 10 %). The pressed
    layer is also 12 %, where M3 has 10 %, in:
    - the tabs
    - the chips
    - bar-select
    - the carousel
    - the menu
    - the split button
    - the shared card styles
24. **Chips.** `materia-chips` are 40 high, round when unselected, and have corners of 12 when
    selected. An M3
    filter chip is 32 high and does the opposite: corners of 12 when
    unselected, and round when selected.
25. **Text in a card.** M3 allows supporting text in cards and lists, and suggests emphasized
    styles for headlines. Materia has:
    - no explanatory text
    - one emphasized element per card
    - no emphasized headlines
26. **Reduced motion.** The tokens become 1 ms, so a fade is also instant. M3 keeps a soft fade.

---

## 13. Sources

**Primary (Google)**

- m3.material.io: the specs and guidelines for color, typography, shape and motion, and for
  the components in §8. The text was read in January 2027. Also the blog posts
  **"Building with M3 Expressive"** and **"M3
  Expressive motion & theming"**.
- design.google: *Material 3 Expressive* (Design Notes podcast with Liam
  Spradlin) and *Expressive Material Design: Google Research*.
- androidx, `compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/tokens/`:
  read in November 2026 from `androidx-main`.
  - Motion, shape, type and state: `ExpressiveMotionTokens`, `StandardMotionTokens`,
    `MotionTokens`, `ShapeTokens`, `TypeScaleTokens`, `StateTokens`
  - Buttons: `ButtonXSmall…XLargeTokens`, `ButtonGroupSmallTokens`,
    `ConnectedButtonGroupSmallTokens`, `SplitButton*Tokens`, `FabMenuBaselineTokens`
  - Toolbars: `FloatingToolbarTokens`, `DockedToolbarTokens`
  - Progress and sliders: `LoadingIndicatorTokens`, `LinearProgressIndicatorTokens`,
    `CircularProgressIndicatorTokens`, `SliderTokens`
  - Code: `ButtonGroup.kt`, `LoadingIndicator.kt`, `WavyProgressIndicator.kt`,
    `MaterialShapes.kt`
- material-components-android:
  `docs/components/{Slider,ButtonGroup,SplitButton,FloatingToolbar,DockedToolbar,LoadingIndicator,ProgressIndicator,FloatingActionButtonMenu}.md`
  and `lib/.../slider/res/values/tokens.xml` (slider size tokens).
- `@material/web` 2.4.1 tokens: focus ring and state-layer opacities.
- Read again in January 2027, for the facts that the pages leave open:
  - [androidx tokens](https://github.com/androidx/androidx/tree/androidx-main/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/tokens):
    `SliderTokens`, `ListTokens`, `Button*Tokens`, `FabMenu*Tokens`, `StateLayerTokens`
  - [Material Web tokens](https://github.com/material-components/material-web/tree/main/tokens/versions/latest/sass):
    slider, focus indicator, state layers, chips, lists and sheets

**Secondary**

- *Material 3 Expressive Guide for AI*, Ivorisnoob
  (github.com/Ivorisnoob/Material-3-Expressive-Guide-For-you-AI). A Compose-oriented
  compilation that cites the Google sources above. This guide follows its structure, but
  does not copy its text. Every number here was checked against the token files or the pages, or has the
  mark **[G]** or **[U]**.
