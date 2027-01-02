import { css } from "lit";
import { hostStyles } from "../../styles/card-styles.js";
import { motionTokens } from "../../utils/motion.js";

/* Each kind of device has a pair for its periods (--k-container, --k-on-container) and a strong
   pair for the period of now and the small bars (--k-accent, --k-on-accent). */
export const styles = [hostStyles, motionTokens, css`
  :host {
    display: block;
    container-type: inline-size;
    --s-low: var(--md-sys-color-surface-container-low, #f7f2fa);
    --s-mid: var(--md-sys-color-surface-container, #f3edf7);
    --s-high: var(--md-sys-color-surface-container-high, #ece6f0);
    --on-surface: var(--md-sys-color-on-surface, var(--primary-text-color, #1d1b20));
    --on-variant: var(--md-sys-color-on-surface-variant, var(--secondary-text-color, #49454f));
    --secondary: var(--md-sys-color-secondary, #625b71);
    --on-secondary: var(--md-sys-color-on-secondary, #fff);
    /* The parts of this card have the color of a card. In a sheet, the sheet gives it. */
    --part: var(--materia-page-part, var(--ha-card-background, var(--card-background-color, #e6e0e9)));
    /* The time line: 24 hours that fit on the screen below the days. */
    --screen: calc(100svh - env(safe-area-inset-top, 0px) - env(safe-area-inset-bottom, 0px));
    --day-height: clamp(320px, calc(var(--screen) - 320px), 720px);
    color: var(--on-surface);
  }
  * { box-sizing: border-box; }
  button { font: inherit; color: inherit; border: 0; background: none; padding: 0; cursor: pointer; text-align: start; -webkit-tap-highlight-color: transparent; }
  button:disabled { cursor: default; }
  h2, h3, h4 { margin: 0; font-weight: inherit; }
  button:focus-visible, .field:focus-within { outline: 3px solid var(--secondary); outline-offset: 2px; z-index: 2; }

  .theme-heat { --k-container: var(--md-sys-cust-color-climate-heat, #ffdbcb); --k-on-container: var(--md-sys-cust-color-on-climate-heat, #5c1f05); --k-accent: var(--md-sys-cust-color-climate-heat-accent, #a14614); --k-on-accent: var(--md-sys-cust-color-climate-heat-container, #ffeee9); }
  .theme-cool { --k-container: var(--md-sys-cust-color-climate-cool, #d3e4ff); --k-on-container: var(--md-sys-cust-color-on-climate-cool, #001c38); --k-accent: var(--md-sys-cust-color-climate-cool-accent, #205f82); --k-on-accent: var(--md-sys-cust-color-climate-cool-container, #eaf3ff); }
  .theme-auto { --k-container: var(--md-sys-cust-color-climate-auto, #d4ebdd); --k-on-container: var(--md-sys-cust-color-on-climate-auto, #0f3a24); --k-accent: var(--md-sys-cust-color-climate-auto-accent, #2e5e44); --k-on-accent: var(--md-sys-cust-color-climate-auto-container, #eaf6ee); }
  .theme-light { --k-container: var(--md-sys-cust-color-light, #ffe08b); --k-on-container: var(--md-sys-cust-color-on-light, #3b2f00); --k-accent: var(--md-sys-cust-color-on-light, #745d00); --k-on-accent: var(--md-sys-cust-color-light-container, #feefca); }
  .theme-device { --k-container: var(--md-sys-cust-color-device, #d9e2fe); --k-on-container: var(--md-sys-cust-color-on-device, #0156cf); --k-accent: var(--md-sys-cust-color-on-device, #0156cf); --k-on-accent: var(--md-sys-cust-color-device-container, #edf0ff); }
  .theme-neutral { --k-container: var(--md-sys-color-secondary-container, #e8def8); --k-on-container: var(--md-sys-color-on-secondary-container, #1d192b); --k-accent: var(--md-sys-color-tertiary, #7d5260); --k-on-accent: var(--md-sys-color-on-tertiary, #fff); }
  /* No device answers, so no period has the color of something that works. */
  .theme-silent { --k-container: var(--md-sys-color-outline-variant, #cac4d0); --k-on-container: var(--on-surface); --k-accent: var(--on-variant); --k-on-accent: var(--md-sys-color-surface, #fff); }

  /* The card is a page: only its parts have a surface. */
  ha-card { display: flex; flex-direction: column; gap: 12px; overflow: visible; background: none; border: 0; box-shadow: none; border-radius: 0; }

  /* One press style: a state layer, and corners that are one step smaller. */
  .tool, .button, .group, .choice-item, .device-head, .step, .days > button, .free, .period, .close { position: relative; transition: border-radius var(--md-sys-motion-expressive-fast-spatial), background-color var(--md-sys-motion-fast-effects), color var(--md-sys-motion-fast-effects); }
  :is(.tool, .button, .group, .choice-item, .device-head, .step, .days > button, .free, .period, .close)::after { content: ""; position: absolute; inset: 0; border-radius: inherit; background: currentColor; opacity: 0; pointer-events: none; transition: opacity var(--md-sys-motion-fast-effects); }
  @media (hover: hover) { :is(.tool, .button, .group, .choice-item, .device-head, .step, .days > button, .free, .period, .close):not(:disabled):hover::after { opacity: .08; } }
  :is(.tool, .button, .group, .choice-item, .device-head, .step, .days > button, .free, .period, .close):not(:disabled):is([data-pressed], :focus-visible:active)::after { opacity: .1; }

  /* ---- type ---- */
  .head h2 { flex: 1 1 auto; min-width: 0; max-width: 100%; font-size: 22px; line-height: 28px; overflow-wrap: anywhere; }
  .now-text { font-size: 22px; line-height: 28px; font-weight: 500; font-variant-numeric: tabular-nums; }
  @container (max-width: 320px) { .now-text { font-size: 16px; line-height: 24px; letter-spacing: .2px; } }
  .then-text, .notice, .second { font-size: 14px; line-height: 20px; letter-spacing: .2px; font-variant-numeric: tabular-nums; }
  .then-text, .second { color: var(--on-variant); }
  .name, .label, .button, .tool { font-size: 14px; line-height: 20px; font-weight: 500; letter-spacing: .1px; }
  h4 { font-size: 14px; line-height: 20px; font-weight: 500; letter-spacing: .1px; color: var(--on-variant); }

  /* ---- top ---- */
  .head { display: flex; flex-wrap: wrap; align-items: center; gap: 12px; min-height: 48px; padding-inline-start: 4px; }
  .head:has(> .tool:first-child) { flex-wrap: nowrap; gap: 4px; padding: 0; }
  .head, .sheet-head, .facts { user-select: none; -webkit-user-select: none; }
  .top { display: flex; flex-direction: column; gap: 12px; }
  /* In a pop-up, only the schedule of the day scrolls. The day buttons and the text above them
     stay in view, unless the screen is too low for that. */
  @media (min-height: 560px) {
    .in-sheet.one:not(.wide) > .top { position: sticky; top: var(--_sheet-bar, 0px); z-index: 4; margin-bottom: -8px; padding-bottom: 8px; background: var(--_sheet-bg, var(--md-sys-color-surface, var(--primary-background-color))); }
    .in-sheet.one:not(.wide) :is(.period, .free) { scroll-margin-block: 240px 80px; }
  }
  .status { display: flex; flex-direction: column; justify-content: center; gap: 8px; min-height: 52px; }
  .facts { min-width: 0; padding-inline-start: 4px; }
  .tool { flex: none; display: inline-flex; align-items: center; justify-content: center; gap: 8px; width: 48px; height: 48px; border-radius: 24px; background: var(--part); color: var(--on-variant); }
  /* The back button is a plain icon. Its arrow is in line with the text below it. */
  .head > .tool:not(.with-text) { margin-inline-start: -8px; background: none; }
  .tool.with-text { width: auto; max-width: 100%; padding: 0 20px 0 16px; }
  .head > .tool.with-text:only-child { max-width: 100%; margin-inline-start: auto; }
  .tool.with-text span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .tool ha-icon { flex: none; --mdc-icon-size: 24px; }
  .tool.with-text ha-icon { --mdc-icon-size: 20px; }
  /* What you do with the whole day stands below it. */
  /* The top of the row is a fade over a long day. At the end of the day, the fade is empty space.
     In a sheet, the shadow covers the padding below the buttons. */
  .actions { display: flex; gap: 8px; position: sticky; bottom: 0; z-index: 4; --fade: 24px; margin-block: -12px -8px; padding-block: var(--fade) max(8px, env(safe-area-inset-bottom)); background: linear-gradient(transparent, var(--_sheet-bg, var(--md-sys-color-surface, var(--primary-background-color))) var(--fade)); box-shadow: 0 24px 0 var(--_sheet-bg, transparent); pointer-events: none; }
  .in-sheet .actions { margin-bottom: 0; padding-bottom: 0; }
  .actions .tool { flex: 1 1 auto; pointer-events: auto; }
  @container (max-width: 320px) { .actions { --fade: 16px; } .actions .tool { padding: 0 12px; } .actions ha-icon { display: none; } }
  .tool:disabled { color: color-mix(in srgb, var(--on-surface) 38%, transparent); }
  .tool:is([data-pressed], :focus-visible:active), .step:is([data-pressed], :focus-visible:active), .button:is([data-pressed], :focus-visible:active), .close:is([data-pressed], :focus-visible:active) { border-radius: 8px; }

  /* ---- the seven days: a connected button group ---- */
  .days { display: flex; gap: 2px; container-type: inline-size; }
  .days > button { flex: 1 1 0; min-width: 0; height: 48px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 6px; border-radius: 8px; background: var(--part); color: var(--on-variant); }
  .days > button:first-child { border-start-start-radius: 24px; border-end-start-radius: 24px; }
  .days > button:last-child { border-start-end-radius: 24px; border-end-end-radius: 24px; }
  .days > button[aria-pressed="true"] { border-radius: 24px; background: var(--secondary); color: var(--on-secondary); }
  /* No plain :active, because a browser keeps it for a moment after a touch. The shape
     change then starts after the color change. Only the inner corners change on a press. The ends of the group stay round.
     The pressed corner is between the corners at rest and when selected, so that they move in one direction. */
  .days > button:not(:disabled):is([data-pressed], :focus-visible:active) { border-radius: 12px; }
  .days > button:first-child:not(:disabled):is([data-pressed], :focus-visible:active) { border-radius: 24px 12px 12px 24px; }
  .days > button:last-child:not(:disabled):is([data-pressed], :focus-visible:active) { border-radius: 12px 24px 24px 12px; }
  .days > button:disabled { background: color-mix(in srgb, var(--on-surface) 10%, transparent); color: color-mix(in srgb, var(--on-surface) 38%, transparent); }
  .days .name { position: relative; text-transform: capitalize; }
  @container (max-width: 320px) { .days .name { font-size: 12px; line-height: 16px; letter-spacing: 0; } }
  .days .today .name::after { content: ""; position: absolute; left: 50%; bottom: -5px; width: 4px; height: 4px; margin-left: -2px; border-radius: 2px; background: currentColor; }
  .days.with-week > button { height: 84px; }
  .mini { position: relative; width: 12px; height: 40px; border-radius: 4px; background: color-mix(in srgb, currentColor 16%, transparent); overflow: hidden; }
  .mini i { position: absolute; left: 0; right: 0; background: var(--k-accent); transition: background-color var(--md-sys-motion-fast-effects); }
  [aria-pressed="true"] .mini i { background: var(--on-secondary); }

  /* ---- the day ---- */
  .day { position: relative; display: flex; flex-direction: column; gap: 2px; min-height: var(--day-height); margin-inline-start: 52px; padding-block: 8px; user-select: none; -webkit-user-select: none; -webkit-touch-callout: none; touch-action: pan-y; }
  .part { position: relative; flex: 1 0 0; min-height: 48px; container-type: size; }
  /* Room for the text above or below the now line. */
  .part.has-now { min-height: 104px; }
  .time { position: absolute; inset-inline-start: -52px; top: -9px; width: 44px; height: 16px; border-radius: 8px; font-size: 12px; line-height: 16px; font-weight: 500; letter-spacing: .5px; font-variant-numeric: tabular-nums; color: var(--on-surface); pointer-events: none; }
  .time.hour { margin-top: 1px; color: var(--on-variant); font-weight: 400; }
  .time.last { top: auto; bottom: 0; }
  .time.live { z-index: 3; top: -13px; width: 48px; height: 24px; margin-inline-start: -4px; border-radius: 12px; line-height: 24px; text-align: center; letter-spacing: 0; background: var(--md-sys-color-inverse-surface, #322f35); color: var(--md-sys-color-inverse-on-surface, #f5eff7); }

  .free, .period { position: absolute; inset: 0; width: 100%; display: flex; align-items: flex-start; justify-content: space-between; gap: 8px; padding: 12px 16px; border-radius: 4px; text-align: start; }
  .part:first-child > :is(.free, .period) { border-start-start-radius: 28px; border-start-end-radius: 28px; }
  .part:nth-last-child(2) > :is(.free, .period) { border-end-start-radius: 28px; border-end-end-radius: 28px; }
  .free { background: var(--s-high); color: var(--on-variant); font-size: 14px; line-height: 24px; letter-spacing: .2px; font-variant-numeric: tabular-nums; }
  .free ha-icon { flex: none; --mdc-icon-size: 24px; }
  /* An empty day is one button, and this is its label. */
  .free .add { position: absolute; z-index: 3; inset: 50% auto auto 50%; translate: -50% -50%; display: inline-flex; align-items: center; gap: 8px; height: 48px; padding: 0 20px 0 16px; border-radius: 24px; background: var(--md-sys-color-secondary-container, #e8def8); color: var(--md-sys-color-on-secondary-container, #1d192b); font-weight: 500; letter-spacing: .1px; white-space: nowrap; }
  .free .add ha-icon { --mdc-icon-size: 20px; }
  .period { background: var(--k-container); color: var(--k-on-container); font-size: 16px; line-height: 24px; font-weight: 500; letter-spacing: .2px; font-variant-numeric: tabular-nums; }
  .period.running { background: var(--k-accent); color: var(--k-on-accent); }
  .period.running .value { font-size: 22px; line-height: 28px; letter-spacing: 0; }
  .low { align-items: flex-end; }
  .period .content { min-width: 0; display: flex; flex-wrap: wrap; gap: 0 16px; }
  .period.running .member { font-size: 22px; line-height: 28px; letter-spacing: 0; }
  .period.running:has(.member) { padding-inline: 12px; }
  .period.running .content:has(.member) { gap: 0 12px; }
  .member { display: inline-flex; align-items: center; gap: 6px; font-size: 14px; }
  .member ha-icon { --mdc-icon-size: 20px; }
  .note { flex: none; display: inline-flex; align-items: center; gap: 4px; font-size: 14px; letter-spacing: .1px; }
  .note ha-icon { --mdc-icon-size: 20px; }
  .period.chosen { box-shadow: inset 0 0 0 3px var(--secondary); }
  .period.running.chosen { box-shadow: inset 0 0 0 3px var(--secondary), inset 0 0 0 5px var(--k-on-accent); }
  /* A dragged period has a shadow, and keeps the ring of the chosen one. */
  .period.lifted { z-index: 2; --lift: 0 4px 8px 3px rgb(0 0 0 / .15), 0 1px 3px rgb(0 0 0 / .3); box-shadow: inset 0 0 0 3px var(--secondary), var(--lift); }
  .period.running.lifted { box-shadow: inset 0 0 0 3px var(--secondary), inset 0 0 0 5px var(--k-on-accent), var(--lift); }

  /* A handle at each end, in a target of 96 wide. It is 32 by 4 on the chosen period. On a
     tall period, one faint handle of 16 by 4 at the end shows that the period opens and moves.
     The running period has two. A short period has none until a long press. */
  .grip { position: absolute; left: 50%; width: 96px; height: 24px; margin-left: -48px; z-index: 3; touch-action: none; cursor: ns-resize; color: var(--k-on-container); }
  .grip.running { color: var(--k-on-accent); }
  .grip.start { top: -6px; }
  .grip.end { bottom: -6px; }
  .grip i { position: absolute; left: 50%; width: 16px; height: 4px; margin-left: -8px; border-radius: 2px; background: currentColor; opacity: .48; transition: width var(--md-sys-motion-expressive-fast-spatial), margin var(--md-sys-motion-expressive-fast-spatial), opacity var(--md-sys-motion-fast-effects); }
  .chosen ~ .grip i { width: 32px; margin-left: -16px; opacity: 1; }
  .period:not(.chosen, .running, .over) ~ .grip.start i { opacity: 0; }
  @media (pointer: coarse) { .period:not(.chosen, .running, .over) ~ .grip.start { pointer-events: none; } }
  @container (max-height: 63px) {
    .period:not(.chosen) ~ .grip i { opacity: 0; }
    /* A swipe over a handle that does not show scrolls the page. */
    @media (pointer: coarse) { .period:not(.chosen) ~ .grip { pointer-events: none; } }
  }
  .grip.start i { top: 12px; }
  .grip.end i { bottom: 12px; }
  @container (min-height: 96px) { .grip { height: 48px; } .grip.start { top: -12px; } .grip.end { bottom: -12px; } .grip.start i { top: 18px; } .grip.end i { bottom: 18px; } }

  .now { position: absolute; z-index: 2; inset-inline: -4px 0; height: 2px; margin-top: -1px; background: var(--on-surface); pointer-events: none; }
  .now.on-period { background: linear-gradient(to right, var(--on-surface) 4px, transparent 4px); }
  .now.on-period::after { content: ""; position: absolute; inset: 0 0 0 4px; background: var(--k-on-accent, var(--md-sys-color-surface)); }
  .now.muted, .now.muted::before { background: var(--md-sys-color-outline, #79747e); }
  .now::before { content: ""; position: absolute; top: -4px; inset-inline-start: -5px; width: 10px; height: 10px; border-radius: 5px; background: var(--on-surface); }

  /* ---- overview: a segmented list ---- */
  .overview .main { display: flex; flex-direction: column; gap: 12px; }
  .groups { display: grid; grid-template-columns: minmax(0, 1fr); gap: 2px; }
  .scale { position: relative; height: 20px; margin-inline: 16px; font-size: 12px; line-height: 16px; font-weight: 500; letter-spacing: .5px; color: var(--on-variant); font-variant-numeric: tabular-nums; }
  .scale span { position: absolute; transform: translateX(-50%); }
  .scale span:first-child { transform: none; }
  .scale span:last-child { transform: translateX(-100%); }
  .group { display: grid; grid-template-columns: 24px minmax(0, 1fr) auto; column-gap: 12px; align-items: center; padding: 8px 16px 12px; border-radius: 4px; background: var(--part); }
  .group:nth-child(2) { border-start-start-radius: 28px; border-start-end-radius: 28px; }
  .group:last-child { border-end-start-radius: 28px; border-end-end-radius: 28px; }
  .group:not(:disabled):is([data-pressed], :focus-visible:active) { border-radius: 4px; }
  .text { min-width: 0; display: flex; flex-direction: column; }
  .text .name, .text > .second { overflow-wrap: anywhere; }
  .group .text { display: contents; }
  .group .name { grid-column: 2; }
  .group .second { grid-column: 2 / -1; grid-row: 2; min-height: 20px; }
  .group > ha-icon { grid-row: 1 / 3; }
  .group .value { grid-column: 3; grid-row: 1; }
  .group .value { font-size: 16px; line-height: 24px; font-weight: 500; letter-spacing: .2px; font-variant-numeric: tabular-nums; align-self: start; }
  .bar { position: relative; display: block; height: 12px; border-radius: 6px; background: color-mix(in srgb, currentColor 12%, transparent); }
  .group .bar { grid-column: 1 / -1; margin-top: 8px; }
  .bar i { position: absolute; top: 0; bottom: 0; min-width: 4px; border-radius: 6px; background: var(--k-accent); }
  .bar .past { background: color-mix(in srgb, var(--k-accent) 60%, transparent); }
  .bar b { position: absolute; top: -4px; bottom: -4px; width: 2px; margin-left: -1px; background: var(--on-surface); box-shadow: 0 0 0 2px var(--part); }

  .bar b.muted { background: var(--md-sys-color-outline, #79747e); }
  .group[aria-current] { background: var(--md-sys-color-secondary-container, #e8def8); color: var(--md-sys-color-on-secondary-container, #1d192b); }
  .group[aria-current] .second { color: inherit; }
  .group[aria-current] .bar b { box-shadow: 0 0 0 2px var(--md-sys-color-secondary-container, #e8def8); }

  /* ---- messages ---- */
  .notice { min-width: 0; display: flex; align-items: center; gap: 12px; min-height: 48px; padding: 4px 4px 4px 16px; border-radius: 28px; background: var(--part); color: var(--md-sys-color-error, #b3261e); font-weight: 500; }
  .notice ha-icon { flex: none; }
  .notice span { flex: 1; min-width: 0; }
  .notice.failed { flex: none; flex-direction: column; justify-content: center; gap: 16px; min-height: 240px; padding: 24px; border-radius: 28px; background: var(--part); color: var(--on-surface); text-align: center; font-size: 16px; line-height: 24px; }
  .notice.failed ha-icon { --mdc-icon-size: 40px; }
  .notice.failed span { flex: none; }

  .snackbar { position: fixed; inset: auto 0 max(16px, env(safe-area-inset-bottom)); margin: 0 auto; width: min(560px, calc(100vw - 32px)); min-height: 48px; border: 0; padding: 4px 8px 4px 16px; border-radius: 4px; align-items: center; gap: 8px; background: var(--md-sys-color-inverse-surface, #322f35); color: var(--md-sys-color-inverse-on-surface, #f5eff7); font-size: 14px; line-height: 20px; letter-spacing: .2px; box-shadow: 0 4px 8px 3px rgb(0 0 0 / .15), 0 1px 3px rgb(0 0 0 / .3); }
  .snackbar:popover-open { display: flex; animation: fade-in var(--md-sys-motion-default-effects); }
  .snackbar span { flex: 1; }
  @keyframes fade-in { from { opacity: 0; } }

  /* ---- buttons ---- */
  .button { flex: none; height: 48px; padding: 0 24px; border-radius: 24px; text-align: center; white-space: nowrap; }
  .button.filled { background: var(--md-sys-color-primary, #65558f); color: var(--md-sys-color-on-primary, #fff); }
  .button.filled:disabled { background: color-mix(in srgb, var(--on-surface) 10%, transparent); color: color-mix(in srgb, var(--on-surface) 38%, transparent); }
  .button.tonal { background: var(--part); color: var(--on-variant); }
  .button.quiet { padding: 0 16px; background: var(--s-mid); color: var(--on-variant); }
  .button.quiet:disabled { color: color-mix(in srgb, var(--on-surface) 38%, transparent); }
  .button.danger { background: var(--part); color: var(--md-sys-color-error, #b3261e); }
  .button.inverse { padding: 0 12px; color: var(--md-sys-color-inverse-primary, #d0bcff); }

  /* ---- sheet and pane ---- */
  dialog.sheet { border: 0; padding: 0; margin: auto; width: min(480px, calc(100vw - 48px)); max-height: min(calc(100dvh - 48px), 800px); border-radius: 28px; background: var(--s-low); color: var(--on-surface); box-shadow: 0 4px 8px 3px rgb(0 0 0 / .15), 0 1px 3px rgb(0 0 0 / .3); overflow: hidden; }
  dialog.sheet[open] { display: flex; flex-direction: column; }
  dialog.sheet::backdrop { background: var(--md-sys-color-scrim, #000); opacity: .32; animation: scrim-in var(--md-sys-motion-default-effects); }
  dialog.sheet.closing::backdrop { opacity: 0; transition: opacity var(--md-sys-motion-fast-effects); }
  @keyframes scrim-in { from { opacity: 0; } }
  .handle { display: none; }
  @media (max-width: 600px) {
    dialog.sheet { width: 100vw; max-width: 100vw; margin: auto 0 0; border-radius: 28px 28px 0 0; max-height: 92dvh; }
    .handle { display: flex; justify-content: center; flex: none; height: 20px; padding-top: 8px; }
    .handle span { width: 32px; height: 4px; border-radius: 2px; background: var(--on-variant); }
  }
  .sheet-head, .handle { touch-action: none; }
  .sheet-head { flex: none; display: flex; align-items: center; gap: 8px; min-height: 56px; padding: 4px 8px 4px 20px; }
  .sheet-head h3 { flex: 1; min-width: 0; font-size: 22px; line-height: 28px; }
  .close { flex: none; display: grid; place-items: center; width: 48px; height: 48px; border-radius: 24px; color: var(--on-variant); }
  .sheet-body { flex: 1 1 auto; min-height: 0; overflow-y: auto; overscroll-behavior: contain; padding: 4px 16px 16px; outline: none; }
  .sheet-body > * + * { margin-top: 16px; }
  .sheet-foot { flex: none; display: flex; justify-content: space-between; gap: 8px; padding: 8px 16px max(16px, env(safe-area-inset-bottom)); }
  .sheet-foot .filled { margin-inline-start: auto; min-width: 120px; }
  @container (max-width: 320px) { .sheet-foot .button { padding-inline: 16px; } }

  .rows { display: flex; flex-direction: column; gap: 2px; }
  .row { display: block; padding: 8px 8px 8px 16px; background: var(--part); border-radius: 4px; }
  .rows > :first-child { border-start-start-radius: 28px; border-start-end-radius: 28px; }
  .rows > :last-child { border-end-start-radius: 28px; border-end-end-radius: 28px; }
  .line { display: flex; align-items: center; justify-content: space-between; gap: 8px; min-height: 48px; }
  .label { min-width: 0; }
  .label small { display: block; font-size: 12px; line-height: 16px; font-weight: 400; color: var(--on-variant); }
  .steps { flex: none; display: flex; gap: 2px; }
  .step, .field { height: 48px; border-radius: 8px; background: var(--s-mid); color: var(--on-surface); }
  .step { width: 48px; display: grid; place-items: center; }
  .step:first-child { border-start-start-radius: 24px; border-end-start-radius: 24px; }
  .step:last-child { border-start-end-radius: 24px; border-end-end-radius: 24px; }
  .step:first-child:is([data-pressed], :focus-visible:active) { border-radius: 24px 8px 8px 24px; }
  .step:last-child:is([data-pressed], :focus-visible:active) { border-radius: 8px 24px 24px 8px; }
  .step:disabled ha-icon { opacity: .38; }
  .field { display: flex; align-items: center; justify-content: center; gap: 2px; width: 84px; cursor: text; font-size: 16px; line-height: 24px; font-weight: 500; font-variant-numeric: tabular-nums; }
  .field input { min-width: 0; height: 48px; margin: 0; padding: 0; border: 0; outline: 0; background: none; color: inherit; font: inherit; text-align: center; -webkit-appearance: none; appearance: none; }
  .field input[type="time"] { width: 100%; display: flex; justify-content: center; }
  .field input[type="time"]::-webkit-calendar-picker-indicator { display: none; }
  .field input::-webkit-date-and-time-value { text-align: center; }
  .field input[type="text"] { width: 100%; }
    @container (max-width: 320px) { .field { width: 72px; } }
  .row materia-button-group { display: block; margin-top: 4px; padding-inline-end: 8px; }
  .row.choice, .row.end { padding-block: 8px; }
  .row.choice .line + materia-button-group { margin-top: 4px; }
  .row.choice materia-button-group { margin-top: 0; }
  :is(.row.end, .row.choice) .line { min-height: 24px; }
  .wrong .field { box-shadow: inset 0 0 0 2px var(--md-sys-color-error, #b3261e); }
  .fault > span { color: var(--md-sys-color-error, #b3261e); }
  .fault { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 4px 8px; padding: 4px 0 0; font-size: 14px; line-height: 20px; letter-spacing: .2px; font-variant-numeric: tabular-nums; }
  .fault .button { margin-inline-start: auto; }

  /* M3 slider, size XS: track 16, handle 4 by 44, and gaps of 6. */
  .slider output { padding-inline-end: 8px; font-size: 14px; line-height: 20px; font-weight: 500; font-variant-numeric: tabular-nums; }
  .slider .line { min-height: 24px; }
  .slider input { -webkit-appearance: none; appearance: none; display: block; width: calc(100% - 8px); height: 48px; margin: 0; background: none; cursor: pointer; touch-action: pan-y; }
  .slider input:focus-visible { outline: 3px solid var(--secondary); outline-offset: -2px; border-radius: 8px; }
  .slider input::-webkit-slider-runnable-track { height: 16px; border-radius: 8px; background: linear-gradient(to right, var(--secondary) 0 calc(var(--share) - 6px), transparent calc(var(--share) - 6px) calc(var(--share) + 6px), color-mix(in srgb, var(--secondary) 24%, transparent) calc(var(--share) + 6px)); }
  .slider input::-webkit-slider-thumb { -webkit-appearance: none; width: 4px; height: 44px; margin-top: -14px; border-radius: 2px; background: var(--secondary); }
  .slider input::-moz-range-track { height: 16px; border-radius: 8px; background: color-mix(in srgb, var(--secondary) 24%, transparent); }
  .slider input::-moz-range-progress { height: 16px; border-radius: 8px 2px 2px 8px; background: var(--secondary); }
  .slider input::-moz-range-thumb { width: 4px; height: 44px; border: 0; border-radius: 2px; background: var(--secondary); }

  .row.device { padding: 0; }
  .device-head { display: flex; align-items: center; gap: 12px; width: 100%; min-height: 64px; padding: 8px 16px; border-radius: inherit; }
  .device-head ha-icon { flex: none; }
  .device-head .text { flex: 1; }
  .device-head > ha-icon:last-child { transition: transform var(--md-sys-motion-standard-fast-spatial); }
  .device.open .device-head > ha-icon:last-child { transform: rotate(180deg); }
  .device-body { padding: 0 0 8px; }
  .device-body > .row { background: none; }

  .block { display: grid; grid-template-columns: minmax(0, 1fr); gap: 8px; }
  .block h4 { padding-inline-start: 4px; }
  .block-head { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 4px 8px; }
  .same { margin-inline-start: auto; display: inline-flex; align-items: center; gap: 8px; max-width: 100%; padding: 0 20px 0 16px; }
  .same ha-icon { flex: none; --mdc-icon-size: 20px; }
  .quick { display: flex; flex-wrap: wrap; gap: 8px; }
  .quick .button { flex: 1 1 auto; padding: 0 12px; }

  .choice-item { display: flex; align-items: flex-start; gap: 16px; width: 100%; padding: 12px 16px 16px; border-radius: 4px; background: var(--part); }
  .choice-item .text { flex: 1; }
  .choice-item .bar { margin-top: 8px; }
  .choice-item[aria-checked="true"] { background: var(--md-sys-color-secondary-container, #e8def8); color: var(--md-sys-color-on-secondary-container, #1d192b); border-radius: 16px; }
  .choice-item[aria-checked="true"] .second { color: inherit; }
  .choice-item:disabled { color: var(--on-variant); }
  .radio { flex: none; width: 20px; height: 20px; border-radius: 10px; border: 2px solid currentColor; }
  [aria-checked="true"] > .radio { border-width: 6px; }
  .plan { display: grid; gap: 4px; margin-top: 4px; }
  .plan > span { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); align-items: center; gap: 12px; }
  .plan .second { overflow-wrap: anywhere; }
  .plan .bar { margin: 0; height: 8px; }

  /* The groups inside a row: the color of the other controls on that row. */
  materia-button-group { --md-sys-color-surface-container: var(--s-mid); }

  /* ---- wide: the editor beside the day ---- */
  .wide { --day-height: clamp(400px, calc(var(--screen) - 328px), 720px); display: grid; grid-template-columns: minmax(0, 1fr) minmax(320px, 400px); grid-template-rows: auto auto 1fr; gap: 12px 32px; align-items: start; }
  .wide:has(> .head) { grid-template-rows: auto auto auto 1fr; }
  .wide > * { grid-column: 1; }
  .wide > .head { grid-column: 1 / -1; }
  .wide > .pane { grid-column: 2; grid-row: 1 / 4; }
  .wide:has(> .head) > .pane { grid-row: 2 / 5; }
  .wide.overview, .wide.overview:has(> .head) { grid-template-rows: none; }
  .wide.overview { grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); }
  .wide.overview > :is(.pane, .detail) { grid-column: 2; grid-row: 1; min-width: 0; }
  .wide.overview:has(> .head) > :is(.pane, .detail) { grid-row: 2; }
  .wide > .notice.failed { grid-column: 1 / -1; }
  .pane .sheet-head { min-height: 48px; padding: 0 0 0 4px; }
  .pane .sheet-body { padding: 4px 0 0; overflow: visible; }
  .pane .sheet-body > * + * { margin-top: 12px; }
  .pane .sheet-foot { padding-inline: 0; padding-bottom: 0; }
  /* Save stays in view when the editor is longer than the sheet. */
  .pane .sheet-foot { position: sticky; bottom: 0; z-index: 3; padding-block: 12px 4px; background: var(--_sheet-bg, var(--md-sys-color-surface, var(--primary-background-color))); }
  .one:has(.notice) { --day-height: clamp(320px, calc(var(--screen) - 372px), 720px); }
  .beside { --day-height: clamp(340px, calc(var(--screen) - 380px), 720px); }
  .pattern { --day-height: 480px; }
`];
