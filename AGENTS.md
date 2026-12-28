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

- Run `npm run check`. It runs a syntax check of every source file, the version
  agreement check, `node --test`, the build and the bundle-size budget. For
  docs-only changes, nothing needs to run.
- Stage explicit paths, and `dist` as a directory (the editors chunk changes
  name). Never use `git add -A`.

## Releasing

1. `npm version <x.y.z> --no-git-tag-version`, and add a section to
   `CHANGELOG.md` that starts with "### Breaking changes" (or "None.").
2. `npm run check`, and check that the new code is in `dist/`.
3. Commit, tag `v<x.y.z>`, push both, and publish a GitHub release with that
   changelog section as its notes. Do not attach assets.

## Code

- A templated text field needs both `_resolveField` in the card and
  `template: true` in its editor.
- Text a card renders lives in `src/utils/i18n.js` (English and Dutch), text of
  the editors in `src/utils/i18n-editor.js`. A missing key shows its own name.
- Never call a config key `disabled`: Home Assistant hides such a card.
- Never put a backtick inside a `css` template, including in comments. It ends
  the template without an error.

## UI work

- **Before any UI change, read §10–§12 of [docs/M3_EXPRESSIVE.md](docs/M3_EXPRESSIVE.md)** (checklist, Materia mapping, known divergences); use the rest as reference.
  It covers colour roles, the type, shape and motion tokens, component specs
  and the review checklist. Look a value up there or in the spec. Never
  improvise one.
- **Composable cards.** Build small parts that share tokens: one button, one
  button group, one slider, reused everywhere. Add an option to an existing
  card before you add a card. A new card must use the same tokens as its
  neighbours, never its own.
- **No explanatory small text in production UI.** Ship labels, values and state
  words. Helper sentences, captions and hints do not belong in a card. Prose
  belongs in the user's dashboard YAML.
- **Calm, not bombastic.** Choose the smallest size that does the job. Use one
  emphasized element per card, and expressive motion only where the user's
  finger is. Large and XL sizes are for a single deliberate action.
- Use `--md-sys-motion-*` tokens (from `src/utils/motion.js`) for every
  transition, and respect `prefers-reduced-motion`.
