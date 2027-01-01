---
name: test-release
description: The phases for testing a large Materia change before a final release, from a beta on one home to testers in a real Home Assistant and a comparison with the previous version. Use before a final release that changes many cards or editors, when asked to test thoroughly or exploratively, when asked if an update breaks existing dashboards, and when a repaired fault needs a check.
---

# Testing a release

`npm run check` proves that known faults stay away. It does not find new ones.
In 0.104.0 every check was green, and then a user found an option that did
nothing inside another card. The phases below found the rest.

## How much you need

| Change | Phases |
|---|---|
| Repair or small option | 1, 2 |
| New card, or a new look of a card | 1, 2, 5 |
| Shared code (`src/utils`, `src/primitives`), or many cards or editors | All |

## Phases

```
- [ ] 1. Checks green, each fault has a test that failed first
- [ ] 2. Beta on one home, looked at in the real dashboard
- [ ] 3. Exploratory testers on a made-up home
- [ ] 4. Testers who click in a real Home Assistant
- [ ] 5. Comparison with the previous version on real dashboards
- [ ] 6. Before and after page, the owner says yes
- [ ] 7. Release, then clean up
```

The tools for phases 3 to 5 are in `scripts/testing`. The top of each file says
how to use it. Extend them there when a test needs more, and never put data of a
real home in the repository.

Repair what a phase finds, release a new beta, and repeat phase 1 and 2. Go to
the next phase only when the faults of this one are repaired or accepted.

### 1. Checks

- Reproduce a fault before you repair it. Run the new test on the old build too:
  a test that never failed proves nothing. `--dist <folder>` checks another
  build, and `git archive <tag> dist` gives you one.
- Ask which pattern is behind the fault. Can other cards have it? Then it is a
  general check in `scripts/performance`. If not, it is a unit test in `test/`.
- No result may depend on the date, the time zone or the speed of the computer.
  A check for a monthly total once failed on GitHub and passed here, until it
  ran here in a time zone where the next month had started. Try `TZ=UTC` and `TZ=Asia/Tokyo` when a check uses history or days.
- **Green on your computer is not green on GitHub.** Look at the run of the
  branch (`gh run list`) before you tag.

### 2. Beta on one home

- Ask the owner which home gets betas. The others get only final versions.
- Compare the checksum of the served `materia.js` with `dist/materia.js`. An
  old file in a cache looks exactly like a repair that does not work.
- Open all cards and their editors in the real dashboard, in memory only: save
  nothing and press nothing that controls a device. Run long scripts in the
  background, one card at a time, or the tab freezes.

### 3. Exploratory testers

Give each tester a group of cards and its own folder outside the repository.
`node scripts/testing/lab.mjs <scenario.js>` runs a scenario in a made-up home,
in a browser without a window. Start from `scripts/testing/lab/example.js`; the
functions are in `lab.js` next to it. Let them
generate the cases in code, not by hand:

- each field: change it, read it back, set it back. The config is as before
- each option of the README with each value, also empty, 0, long and a template
- all pairs of choices, and back and forth between them
- states: on, off, unavailable, unknown, missing, and a change while it is open
- **the same inside `materia-stack`, `materia-tabs`, `materia-switcher` and
  `materia-panel-host`, while other entities change.** Most faults were here
- old shapes of a config that the code still accepts

### 4. Testers who click

Synthetic events miss what the real edit dialog does: it reports a change of a
nested card later, scrolls, and keeps its own state.

- `node scripts/testing/home-assistant.mjs start` gives a throwaway Home
  Assistant with demo devices and four dashboards. It needs Docker and downloads
  an image, so ask the owner first. `update` loads a new build, `remove` cleans up.
- `node scripts/testing/click.mjs <name> do '[steps]'` is the mouse and keyboard.
  Give each tester its own name and its own dashboard.

Work as an impatient user without YAML:

- add a card with the picker, fill it in, save, reload, open it again
- cards in cards in cards: open, move, duplicate, remove, undo
- does the preview show the card you edit, and keep its place after a change?
- tap, hold, drag and keyboard on the saved card: the entity changes once
- a narrow screen, light and dark

The theme is a prerequisite. Install it there, or tell the testers that missing
colors are no fault.

### 5. Comparison with the previous version

This answers "can everyone update without work?". Do it for each home whose
owner agrees, reading only:

1. Search the dashboards for options that this version removes.
2. Save the config of each dashboard outside the repository and run
   `node scripts/testing/compare.mjs --old <previous tag> <dashboard.json>`. It
   draws and clicks each card in both builds, with made-up states, and lists the
   differences. Give `--old` the new version once: that must give no difference.
3. It does not see everything: templates get a fixed text, a slider is not
   dragged, and it ignores the place of an element. Look at those yourself.
4. Explain every difference as intended, or repair it.

Dashboards change: read them again shortly before the release, and say which
ones came from an older copy. They are private and stay outside the repository.

### 6. Before and after

Show the owner real pictures of the old and the new version, with one line on
why for each change, and the removed options. Use example data. The final
release needs their yes, and so does every install on a home.

### 7. Release and clean up

- Follow "Releasing" in `AGENTS.md`. The final version has one changelog
  section, written for someone who comes from the previous final version. Merge
  the beta sections into it, and leave out faults that only a beta had.
- Check that GitHub is green on the tag.
- Remove worktrees, containers, images and test files. Look at uncommitted files
  first, and ask before you remove what you did not make.

## Working with several agents

- The brief of a tester has: what to test, what is a decision and no fault, and
  the form of the report. Without the decisions you get them back as faults.
- A tester reports and does not repair. It names the steps, the cause as
  file and line, and **what it did not test**.
- Check each reported fault yourself: a made-up home is not Home Assistant.
- Repairs run in parallel only in separate worktrees with different files. Merge
  one at a time, and run all checks after each merge. A conflict once put a test
  in two places, and the checks waited for a page that did not load.
- Limit the number of browsers at the same time. A busy computer gives faults
  that do not exist.
