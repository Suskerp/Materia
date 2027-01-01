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
| **[G]** | Taken from the community guide (see §13) and not checked against a token file. |
| **[U]** | Not checked. It comes from general M3 knowledge or the spec images. Check it on m3.material.io before you build on it. |

The checks for this guide used the generated token files, not the spec pages. m3.material.io
is a JavaScript app, so an automated request returns only the page title.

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

The source guide reports that Google recommends the expressive scheme "for most situations"
**[G]**. Materia is a dense, always-on household dashboard, so it uses the standard scheme
for everything that moves by itself.

---

## 3. Color

Every color in M3E is a color role. This section lists the roles for Materia and the rules
that cause most mistakes.

### 3.1 Roles Materia may use

| Family | CSS variables | Job |
|---|---|---|
| Accent | `--md-sys-color-{primary,secondary,tertiary,error}` with `--md-sys-color-on-*` | Text, lines and fills with no text on them, or a filled button's container paired with its `on-*`. |
| Container | `--md-sys-color-*-container` with `--md-sys-color-on-*-container` | Any filled surface with text or icons on it. The pair always has enough contrast. |
| Fixed **[U]** | `--md-sys-color-{primary,secondary,tertiary}-fixed`, `*-fixed-dim`, `on-*-fixed`, `on-*-fixed-variant` | Colors that keep the **same tone in light and dark** modes. |
| Surface levels | `--md-sys-color-surface-container`, `-lowest`, `-low`, `-high`, `-highest` | Elevation *inside* a card. |
| Surface ends | `--md-sys-color-surface`, `surface-dim`, `surface-bright` **[U]** | Backgrounds. Rarely needed in a card. |
| Inverse | `--md-sys-color-inverse-surface`, `inverse-on-surface`, `inverse-primary` | Tooltips, the slider value indicator **[T]**, snackbars. |
| Outline | `--md-sys-color-outline`, `outline-variant` | Borders. Expressive outlined buttons use `outline-variant`. Draw unknown values in `outline-variant`. |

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
| Floating toolbar, standard | `surface-container` | — |
| Floating toolbar, vibrant | `primary-container` | items `on-primary-container`; selected item `surface-container` / `on-surface` |
| FAB menu item | `primary-container` **[G]** | `on-primary-container` **[G]** |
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
in sp, which you should treat as px.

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

On the web, emphasis is a weight change only:

```css
/* title-medium-emphasized */
font-size: 16px; line-height: 24px; letter-spacing: 0.15px; font-weight: 700;
```

Use emphasized styles for **the one thing a card is about**, for example:

- the selected tab label
- a hero numeral
- the current value next to a slider

Do not use them for
headings in general. With two emphasized styles in
one card, neither stands out.

### 4.3 Materia specifics

- There are three fonts:
  - body: **Figtree** (`hostStyles`)
  - display: `--materia-font-display` (Outfit). Use it only for large numbers and titles,
    once per card.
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
| full | 50% of the short side | `calc(height / 2)`, see below |

Materia has no `--md-sys-shape-*` variables. It writes a radius as a number or as a custom
property of the component. Every number must be one of the values above, or come from one of
them with a reason in a comment.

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
| Selected (toggle) | round becomes square **[T]**; square becomes round **[U]** (spec prose; in Compose, the default checked shape is the square) |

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
  the state of a lock or alarm. These are large, and there is one per card.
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
- slow: movement on the full screen **[G]**

In a dashboard card, *fast* is almost always correct and *slow* almost never is.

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

> **Divergence:** Materia's current `motion.js` curves do not match §6.2. Its
> expressive spatial springs overshoot 15 %, 12 % and 8 %, and its standard
> spatial springs settle in 250, 392 and 575 ms. See §12. Do not correct
> single cards. Generate the table again.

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

---

## 7. Interaction states, focus and targets

### 7.1 State layers

A state layer is `currentColor` (the content color) drawn over the container
at a fixed opacity:

| State | Opacity |
|---|---|
| Hover | 8 % [T] |
| Focus | 10 % [T] (12 % in `@material/web` 2.x) |
| Pressed | 10 % [T] (12 % in `@material/web` 2.x) |
| Dragged | 16 % [T] |

The current androidx tokens say 10 % for focus and press. Older M3 and
material-web say 12 %. Both are fine. Use one value per component, and do not mix them in a
group. Materia's button uses 10 % and its button group
uses 12 %.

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

Disabled content is `on-surface` at 38 %, and disabled containers are
`on-surface` at 12 % [T]. Materia also grays out unavailable entities
(`unavailableStyles`). This is a deliberate addition to the spec, and the code documents it.

### 7.2 Focus ring [T]

| Property | Value |
|---|---|
| Width | 3px |
| Offset | 2px outward |
| Color | `secondary` |
| Shape | follows the element's own radius |

```css
.target:focus-visible {
  outline: 3px solid var(--md-sys-color-secondary, currentColor);
  outline-offset: 2px;
}
```

Use `:focus-visible`, never `:focus`, so a pointer press does not draw the
ring. Several Materia elements use `primary` for the ring, and the button group
uses an inset ring. See §12.

### 7.3 Touch targets

- The **minimum interactive target is 48 × 48** [T], from MCA's slider "minimum
  touch target 48dp" and the M3 accessibility guidance. The *visual* size can be
  smaller. XS buttons are 32px tall, so the target is larger than
  the button you see. Materia's pattern is `min-height: max(48px, var(--h))` on the
  interactive wrapper, with the visual surface centered inside it.
- Adjacent targets must not overlap. In a connected group with 2px gaps, each
  button's own box is the target, and the group's height is
  `max(48px, height)`.
- Drag targets (sliders) take the full row height, which for an XS slider is the
  44px handle height. In Materia, a native `<input type="range">` covers the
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
| M | 56 | 24 | 8 | 24 | 16 | 12 | 1 | title-medium **[U]** |
| L | 96 | 32 | 12 | 48 | 28 | 16 | 2 | headline-small **[U]** |
| XL | 136 | 40 | 16 | 64 | 28 | 16 | 3 | headline-large **[U]** |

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

- The gap between buttons is **12 dp at S** [T]. Other sizes **[U]**: XS 18,
  M/L/XL 8.
- **Width morph on press [T]:** the pressed button grows by
  `ExpandedRatio = 0.15` (15 % of its width), and its immediate neighbors give
  up that width, using the **fast spatial** spring. The total row width does
  not change.
- Every button in a group uses the same size. Shapes may be round or square,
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
- Other sizes **[U]**, as Materia uses them: inner corners XS 4, M 8, L 16, XL
  20.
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
180°. Put `aria-expanded` and `aria-haspopup="menu"` on the trailing half.

The color styles are:

- filled
- tonal
- elevated
- outlined

### 8.4 FAB and FAB menu [T]

The FAB menu **replaces the speed dial and stacks of small FABs**. It opens
from any FAB size. When open, the FAB becomes a 56 dp circular close button
with a 20 dp icon.

Menu items have:

- a pill shape, 56 dp tall
- 4 dp between items
- 24 dp side padding
- a 24 dp icon, with an 8 dp icon–label gap
- elevation level 3

A FAB is rarely right on a dashboard, because Home Assistant already has its own header and
navigation. A FAB menu fits only in a full-screen pop-up (browser_mod), or in a large hero
card with its own set of actions.

### 8.5 Toolbars [T]

- **Floating toolbar:** horizontal or vertical. It can stand next to a FAB.
  - 64 dp tall, full radius
  - 16 dp from the edge
  - 8 dp leading and trailing space, 4 dp between items
  - *standard* style: `surface-container`
  - *vibrant* style: `primary-container`, with `on-primary-container` items and a
    `surface-container` selected item
- **Docked toolbar:** **replaces the bottom app bar**, which is deprecated but still
  available.
  - 64 dp tall, **square corners**
  - 16 dp leading and trailing space, 4–32 dp between items

In Materia, a toolbar is a `materia-button-group` with `group: standard`, `bar: true` and
icon-only buttons. Do not add a card.

### 8.6 Loading indicator [T]

This is for waits **under about five seconds**. It replaces most indeterminate
circular spinners [T, MCA]. A wait with a known end
gets a determinate indicator instead.

- Container 48 × 48, full radius. Indicator 38 dp.
- Uncontained: `primary`. Contained: `on-primary-container` on
  `primary-container`.
- The indeterminate version morphs through **SoftBurst → Cookie9 → Pentagon →
  Pill → Sunny → Cookie4 → Oval**.
  - A new morph starts every **650 ms**, with a spring (stiffness 200, damping 0.6).
  - Each morph adds a quarter turn.
  - A continuous linear rotation of 360° takes **4666 ms**.
- The determinate version morphs Circle → SoftBurst and rotates −180° across
  0 → 100 %.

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
  the thick size.
- The track needs a stop indicator when it has less than 3:1 contrast with its background
  [G].

Web translation: draw the wave as an SVG path, sampling `sin` across the
width, and clip it to the progress. Animate the phase with a CSS `translateX`
of one wavelength (as `materia-media-progress` does). For rings, use
`pathLength="100"`.

### 8.8 Sliders [T]

This is the most detailed M3E redesign, and the one Materia is closest to.
`src/primitives/slider.js` carries the token citations.

**Anatomy:**

- active track, handle and inactive track
- stop indicators (optional)
- value indicator (optional)
- inset icon (optional)

**Sizes** [T, from MCA `m3_comp_slider_*` tokens]:

| Size | Track height | Track outer corner | Handle height | Inset icon |
|---|---|---|---|---|
| XS (default) | 16 | 8 | 44 | — |
| S | 24 | 8 | 44 | — |
| M | 40 | 12 | 44 | 24 |
| L | 56 | 16 | 68 | 24 |
| XL | 96 | 28 | 108 | 32 |

**Shared geometry** [T]:

- Handle: **4 dp wide** at every size, full radius. Its width narrows to **2 dp
  when pressed or focused**. Hover leaves it at 4 dp.
- There is a **6 dp gap** between the handle and the track on both sides.
- **Inside corners** (the track ends facing the handle) are **2 dp**. Outer
  corners use the size's corner value above.
- Stop indicators are **4 dp** dots with 6 dp trailing space [T]. Their
  placement inside the cap at S and up is **[U]**. Materia centers them in the
  cap, which gives exactly 6 dp at XS but more at S and M.
- Value indicator: an `inverse-surface` pill with `inverse-on-surface`
  label-large text, **12 dp above** the handle [T]. It shows only while
  dragging or focused.
- Colors:
  - active track and handle: `primary`
  - inactive track: `secondary-container`
  - disabled handle and active track: `on-surface` 38 %
  - disabled inactive track: `on-surface` 12 %

**Configurations:**

- **Standard** (formerly "continuous") and **stops** (formerly "discrete"),
  which draws a stop indicator per step [T, MCA].
- **Centered:** the active track grows from the midpoint towards the handle in
  either direction, for signed values such as EQ, balance or a temperature
  offset [T, MCA]. Stop indicators sit at both ends.
- **Range:** two handles with the active track between them. Each handle keeps
  its own 6 dp gaps.
- **Vertical:** the same tokens rotated. Track "height" becomes width
  [T, MCA]. Usually bottom-to-top (`reverseDirection` in Compose).
- **Inset icon:** M, L and XL only, standard configuration only [T, MCA]. The
  icon sits inside the track at the leading end. When the active track becomes
  too short to hold it, it moves to the inactive side **[U]**. Use it for a
  glanceable meaning such as volume or brightness, not as a label substitute.

**Web translation:**

- Keep a transparent native `<input type="range">` over the drawn parts. It provides
  keyboard control, touch input, `role="slider"` and `aria-valuenow`. Size its thumb to the
  handle width so pointer-to-value mapping matches the drawing. Materia does this.
- Handle travel is `0 … (width − 4px)`. The active track ends one gap before
  the handle, and the inactive track starts one gap after it.
- Write outer radii as numbers (`8px`, `12px` …), never `999px`, or the 2 dp
  inside corners collapse (§5.1).
- For vertical sliders, rotate a horizontal slider with
  `writing-mode: vertical-lr; direction: rtl` on the input. Do not use
  `transform: rotate`, which leaves layout untouched.
- Move the handle with an **effects** spring, never a spatial one (§2).
- Animate the pressed narrowing with **fast effects**.

### 8.9 Carousel [U]

M3 carousels show items at large, medium and small widths in one row, and items
change size as they scroll. The layouts are:

- *multi-browse*: mixed sizes
- *uncontained*: the same size, cut off at the edge
- *hero*: one large item and a small preview
- *full-screen*: vertical

The carousel clips items with an extra-large (28) radius. The content stays centered while
the mask narrows **[U]**. On the web, use `scroll-snap-type: x mandatory` with mask widths
driven by a scroll-timeline or an IntersectionObserver. `materia-cards` with `carousel:
true` is a scrolling rail of equal tiles, which is closest to *uncontained*.

### 8.10 Lists [U]

M3E lists add two styles. In the **segmented** style, each item is its own rounded tonal
surface, with small gaps between items. The **expanded** style is for selected items
(`ExpandedListTokens` exists [T]). In a segmented list, the first and last items have the
outer radius. The inner corners are extra-small (4) and the gap is 2 [T, `ItemContainerExpressiveShape`,
`SegmentedGap`]. An item has 16 at both sides [T]. Selection is
shown by a container fill, not a check alone. `materia-list` with its tonal surface is the
foundation for this.

**One rule for groups of cards.** Cards and rows that form one group are a segmented list:
inner corners 4, gap 2, outer corners those of a card (28). This applies to a joined
`materia-stack` (also with `columns`: only the corners of the whole grid are 28), the rows of `materia-climate-panel`, and the rooms, presets and devices of
`materia-weekly-scheduler` (outer corners 20 and 12). Connected **buttons** keep the inner corners of
§8.2, which are 8 at S and M. So a row of choices and a list of items stay different components.

### 8.11 Navigation [U except where marked]

- **Navigation bar:** shorter in M3E. Items can show the icon above the label
  (narrow screens) or beside it (medium screens). The active indicator is a
  pill behind the icon. ("Short navigation bar".)
- **Navigation rail:** collapsed and expanded states. The expanded rail
  replaces the navigation drawer in many layouts. The active item's indicator
  grows to hold the label. `materia-tabs` (vertical tab rail) follows this
  pattern.
- **Tabs:** primary tabs use an indicator under the content's width, and
  secondary tabs use a full-width underline. `ScrollableTabRow` is deprecated
  in favor of the primary and secondary scrollable variants [T, Compose].

Home Assistant itself does the page navigation. Materia only implements *in-card*
navigation (tabs, segmented choices). Do not rebuild Home Assistant's sidebar or header.

### 8.12 App bars [U]

M3E adds **flexible** medium and large top app bars, with a subtitle and expressive collapse
on scroll. The docked toolbar replaces the bottom app bar (§8.5) [T, MCA]. In Materia,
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
| Navigation drawer in many layouts | Expanded navigation rail | [U] |
| `ScrollableTabRow` | Primary/secondary scrollable tab rows | [T, Compose] |
| Color roles `background`, `on-background`, `surface-variant` | `surface`, `on-surface`, `surface-container-*` | [T] |

---

## 9. Accessibility

- **Contrast:** text needs 4.5:1, or 3:1 at 18.66px bold / 24px regular and
  above. Non-text UI parts (track edges, focus rings, icons) need 3:1. Container
  pairs already have this contrast. `test/palette-contrast.test.js` checks Materia's own
  palette. Extend it when you add a custom role.
- **Never by color alone:** a selected button changes its shape as well as its color. An
  unknown value gets an em dash as well as an `outline-variant` track.
- **Targets:** 48 × 48 minimum (§7.3).
- **Focus:** every interactive element shows a `:focus-visible` ring (§7.2).
  Composite widgets (button groups, tabs) need a keyboard model, using arrow
  keys and roving `tabindex`.
- **Names:** icon-only buttons need `aria-label`. Sliders need `label` (it
  passes through to the input's `aria-label`) and a human `aria-valuetext`
  such as "42 %" or "21.5 °C".
- **Motion:** respect `prefers-reduced-motion` (§6.4). Nothing should flash
  more than three times per second.
- **Text scaling:** sizes in px follow Home Assistant's zoom. Do not clip labels to fixed
  heights. Ellipsize, and let the row grow.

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
- [ ] Hover 8 %, press 10–12 % state layers, with `@media (hover: none)`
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
| Icon button | `materia-button` (icon-only) | ✓ | Square footprint follows the height. |
| Standard button group | `materia-button-group` `group: standard` | ≈ | No 15 % width morph. Gap defaults to 8 (spec S: 12). |
| Connected button group | `materia-button-group` (default) | ≈ | 2px gaps ✓, selected → pill ✓. Options that do not fit go in a menu behind the last button. No pressed inner-corner morph in single-select. S pressed corner is 8 (spec 4). |
| Segmented button (deprecated) | `materia-icon-row` → forwards to button group | ✓ | Legacy alias, as intended. |
| Split button | `materia-split-button` | ≈ | 2px gap ✓, chevron rotation ✓. Inner corners use the button's square radii (12/12/16/28/28; spec 4/4/4/8/12). Trailing icon 20–40 (spec 22–50). |
| Split button, trailing part | `src/primitives/unfold.js`: `materia-room`, `materia-expander` | ≈ | 48px wide, gap 2, inner corner 4, icon 26. Open: round and `secondary-container`. As high as its row. |
| FAB / FAB menu | — | — | Rarely right on a dashboard (§8.4). |
| Floating toolbar | `materia-button-group` with `bar: true` | ✓ | — |
| Docked toolbar | — | — | — |
| Loading indicator (plain / contained) | — | — | `shapes.js` already has SoftBurst and the cookies. |
| Linear progress, wavy | `materia-media-progress` | ≈ | Amplitude 2 / wavelength 32, player variant 3 / 36 (spec 3 / 40). Check the 10 %–95 % amplitude ramp. |
| Circular progress, wavy | `materia-expander` `progress` | ≈ | 44 across in a large row and 36 in a normal one (spec 48), so the icon keeps its column. |
| Circular progress, wavy | `materia-climate-panel` dial | ≈ | Bespoke dial, not the component. |
| Determinate ring | glance-tile and select-hero rings, doorbell countdown | ≈ | glance-tile and select-hero use `pathLength="100"`. Check the doorbell ring before reusing it. |
| Slider XS / S / M | `materia-slider` (primitive), `materia-level` | ✓ | Tokens cited in source. |
| Slider L / XL | — | — | Handle height must grow to 68 / 108. |
| Slider inset icon | — | — | M/L/XL only. |
| Slider stops / value indicator | `materia-slider` `ticks`, `show-label` | ✓ | — |
| Centered slider | — | — | Needed for signed offsets. |
| Range slider | — | — | — |
| Vertical slider | — | — | — |
| Bar-style level picker | `materia-bar-select` | ≈ | Not an M3 component. A deliberate Materia pattern. |
| Switch | `materia-switch` | ✓ | — |
| Checkbox | `materia-checkbox` | ✓ | — |
| Filter chips | `materia-chips` | ✓ | — |
| Menu | `materia-menu`, split-button menu | ✓ | Check against M3E vertical menu styling [U]. |
| Carousel | `materia-cards` / `materia-carousel` | ≈ | Equal-tile rail. No multi-browse masks. |
| List (segmented / expanded) | `materia-list` | ≈ | Tonal surface option. No segmented items. The opened cards of `materia-room` and `materia-expander` are a segmented list: gap 2, inner corners 4. |
| Navigation rail / tabs | `materia-tabs` | ≈ | Vertical rail with a growing indicator, or a horizontal bar with icon buttons (`buttons`) at its end. |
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
   335 ms for 1400, 700 and 300 at damping 0.9. The effects curves match. Fix: regenerate
   the table from §6.2 in one change, then look at the humidifier, button group and lock
   again. `springAt()` defaults (560 / 0.56) are not a token either.
2. **Hand-written curves.** Do not write `cubic-bezier` by hand. Hand-written curves
   remain in:
   - lock and alarm
   - bar-select and select-hero
   - doorbell
   - the WAAPI call of the button element

   Doorbell also pairs a spring easing with a `0.3s` duration
   (§6.3).
3. **Connected button group.** The `SIZES.pressedCorner` for S is 8, but the spec pressed
   inner corner is 4 (extra-small) [T]. The button group applies pressed corners only in
   multi-select mode, so a single-select group has no press morph. The selection feedback is
   a `scale(0.96)` squash, which is not in the spec. The spec uses a corner morph.
4. **Standard button group.** It has no 15 % width morph on press and
   defaults to an 8px gap (spec S: 12).
5. **Split button.** Its inner corners reuse button square radii instead of
   the split-button tokens (§8.3).
6. **Slider.** XS, S and M are correct. These are missing:
   - sizes L and XL
   - the inset icon
   - the centered, range and vertical configurations

   Stop indicators are centered in the
   cap rather than placed at the 6 dp trailing space. The two
   positions agree at XS and differ at S and M **[U]**.
7. **Focus rings.** Several elements use `primary`, and the button group uses
   a −3px inset ring. The spec ring is `secondary`, 3px, offset 2px outward.
   The inset ring is a reasonable choice for groups with 2px gaps, where an
   outward ring would overlap the next button. Keep it there and document it.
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
13. **Opened rows.** The outer corners are those of the row: 20 or 28px. The segmented
    list of the spec has 16. A change of corner between the row and its list would show two
    different parts.
14. **Size of the switch.** `materia-switch` and `materia-expander` draw it at 44 by 26px
    (spec 52 by 32). Its touch target is 48px.
15. **Modes of `materia-climate-panel`.** With four or more modes, or in a card under
    300px, the name stands below the icon (label-medium). M3 puts it beside the icon, and
    that does not fit.
16. **Dial track and stepper buttons of `materia-climate-panel`, and the track of
    `materia-level` with a `slider_color`.** The track is a tint of the active color, and the
    steppers use `surface-container`. M3 has `secondary-container` for both. In a light theme,
    that is almost the color of a filled card. While the device is idle, the active part of the
    dial is a tint of 45 %, for the same reason: in a light theme, `climate-heat` is almost as
    light as a filled card.
17. **Value of `materia-time-input`.** The button is size S (40px), and its text is
    title-medium. M3 has label-large. The value has the size of the values in the rows around it.
18. **Marks on the dial of `materia-climate-panel`.** When the current value is close to the
    target, its mark is 15 degrees from the target, so that the two marks do not touch. The
    number in the dial gives the exact value. The sizes of the marks are not tokens.

---

## 13. Sources

**Primary (Google)**

- m3.material.io: the specs and guidelines for color, typography, shape and motion, and for
  the components in §8. Also the blog posts **"Building with M3 Expressive"** and **"M3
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

**Secondary**

- *Material 3 Expressive Guide for AI*, Ivorisnoob
  (github.com/Ivorisnoob/Material-3-Expressive-Guide-For-you-AI). A Compose-oriented
  compilation that cites the Google sources above. This guide follows its structure, but
  does not copy its text. Every number here was checked against the token files, or has the
  mark **[G]** or **[U]**.
