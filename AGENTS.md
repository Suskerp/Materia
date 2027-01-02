# Agent instructions: Materia

Materia is a Material 3 Expressive card library for Home Assistant.

**This repository is public.** Never commit details of a real home: entity
names, addresses, alarm or lock behaviour, device lists, people. That goes for
docs, examples, code comments, tests and commit messages. Use generic names.

## Stack

- Lit 3 web components, bundled by Rollup into `dist/materia.js` plus one lazy,
  content-hashed chunk for the visual editors, `dist/materia-editors-<hash>.js`.
- Distributed through HACS from `Suskerp/Materia`. The committed bundle is what
  users receive, so source that is not built and committed does not exist.
- Layout: `src/cards/<name>/` (index, styles, editor), `src/elements/`,
  `src/primitives/` (slider, drag-confirm, calendar), and `src/utils/`
  (motion, shapes, palette, i18n …).

## Before you commit

- Run `npm run check`. It runs all checks, the tests and the build. The
  performance checks need Chrome, Edge or Chromium. For changes in docs only,
  run `npm run check:options`.
- Stage explicit paths, and `dist` as a directory (the editors chunk changes
  name). Never use `git add -A`.
- No tool or assistant attribution in commits, tags, releases or pull requests.

## Releasing

1. `npm version <x.y.z> --no-git-tag-version`, and add a section to
   `CHANGELOG.md` that starts with "### Breaking changes" (or "None.").
2. **Update `README.md`. This step is required for each release, also for a
   beta.** Compare it with the changes since the last tag
   (`git diff v<last> -- src`): new, changed and removed cards, options and
   defaults. `npm run check:options` fails when a card has no section
   under "Card Reference", or when that section does not describe an option.
   It cannot find a text that is out of date, so read the sections of the
   changed cards.
3. `npm run check`, and check that the new code is in `dist/`. Before a final
   release that changes shared code or many cards, also go through the phases of
   the `test-release` skill.
4. Commit, push the branch and wait until GitHub Actions is green. Then tag
   `v<x.y.z>`, push the tag, and publish a GitHub release with that
   changelog section as its notes. Do not attach assets.

## Code

- A templated text field needs both `_resolveField` in the card and
  `template: true` in its editor.
- Text a card renders lives in `src/utils/i18n.js` (English and Dutch), text of
  the editors in `src/utils/i18n-editor.js`. A missing key shows its own name.
  Never write fixed text in a template: add both languages in the same change,
  use the language of Home Assistant, and let configured text win. The full
  rules are in the `design-card` skill.
- Home Assistant sends a new `hass` for every state change in the home. A card
  must update only for its own entities. Read
  [docs/PERFORMANCE.md](docs/PERFORMANCE.md) before you write or change a card.
- Never call a config key `disabled`: Home Assistant hides such a card.
- Never put a backtick inside a `css` template, including in comments. It ends
  the template without an error.

## Skills

- `.claude/skills/design-card`: for work on this library.
- `.claude/skills/design-editor`: for the visual editors. **Use it before any
  change to an `editor.js`, and before any new option.**
- `.claude/skills/test-release`: how to test a large change before a final
  release.
- `skills/build-materia-dashboard`: for people who build a dashboard with
  Materia. When you add, rename or remove a card or a shared option, update its
  `references/`.

## UI work

**Before any visual change, use the `design-card` skill**
([.claude/skills/design-card/SKILL.md](.claude/skills/design-card/SKILL.md)).
It holds the way of working and the layout rules. **Then read §10–§12 of
[docs/M3_EXPRESSIVE.md](docs/M3_EXPRESSIVE.md)** (checklist, Materia mapping,
known divergences) and use the rest as reference. Look a value up there or in
the spec. Never improvise one.

What always holds:

- **The M3 Expressive spec decides.** Name the M3 component, take every value
  from a token, and report where you leave the spec and why. Existing code is
  not proof of the spec.
- **Composable and generic.** Configuration before an option, an option before
  a new card. No card for one brand, device or integration. Build only what is
  used now.
- **No card-mod on Materia cards**, in examples or in advice. A missing option
  is a feature to add.
- **Every option has a visual editor field**, nested cards included, in English
  and Dutch. Users never need YAML. A key that a parent reads from the cards
  inside it (`visibility`) also counts, and so does a key you put in an example.
- **Nothing moves by itself.** Same height in every state, while templates
  load and when a tab changes.
- **Everything lines up.** One icon column, one text column, one right edge.
- **No explanatory small text.** Labels, values and state words. Prose belongs
  in the user's dashboard. No em dashes in text a user sees.
- **Calm, not bombastic.** The smallest size that does the job, one emphasized
  element per card, expressive motion only where the user's finger is.
- Use `--md-sys-motion-*` tokens (from `src/utils/motion.js`) for every
  transition, and respect `prefers-reduced-motion`.
- **Look at it before you call it done**: phone and tablet width, light and
  dark, on, off and unavailable, next to its neighbours.
