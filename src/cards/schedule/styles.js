import { css } from "lit";
import { hostStyles, haCardReset, pressable, unavailableStyles } from "../../styles/card-styles.js";
import { motionTokens } from "../../utils/motion.js";

export const styles = [
  hostStyles,
  haCardReset,
  unavailableStyles,
  motionTokens,
  css`
    ha-card {
      background: transparent;
      box-shadow: none;
      border: none;
      container-type: inline-size;
    }

    .sheet {
      border-radius: 32px 32px 14px 32px;
      background: var(--ha-card-background, var(--card-background-color));
      color: var(--md-sys-color-on-surface);
      padding: clamp(14px, 4cqi, 20px);
      display: flex;
      flex-direction: column;
      gap: clamp(12px, 3.6cqi, 18px);
      overflow: hidden;
    }

    /* Browser Mod already supplies the dialog surface, padding and title.
       A second card-coloured slab inside it creates a conspicuous seam in dark
       mode and repeats the dialog heading. Popup presentation therefore keeps
       only the picker's controls; inline/manager cards retain their own skin. */
    .sheet.manager-editor {
      padding: 0 clamp(16px, 4cqi, 24px) clamp(16px, 4cqi, 24px);
      border-radius: 0;
      background: transparent;
    }

    .manager-editor .eyebrow {
      display: none;
    }

    /* ---- multi-schedule manager ----------------------------------- */

    .manager {
      gap: 14px;
    }

    .manager-head {
      display: flex;
      align-items: center;
      gap: 16px;
    }

    .manager-head > div,
    .schedule-text {
      flex: 1;
      min-width: 0;
      display: flex;
      flex-direction: column;
    }

    .manager-title {
      font-family: var(--materia-font-display, inherit);
      font-size: 24px;
      font-weight: 700;
      letter-spacing: -0.02em;
    }

    .manager-sub,
    .schedule-sub {
      font-size: 13px;
      color: var(--md-sys-color-on-surface-variant, currentColor);
      opacity: 0.76;
    }

    .manager-add {
      min-width: 48px;
      height: 48px;
      padding: 0 18px;
      border-radius: 24px;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      background: var(--md-sys-color-primary);
      color: var(--md-sys-color-on-primary);
      font-weight: 700;
    }

    .manager-add ha-icon {
      --mdc-icon-size: 20px;
      flex: 0 0 20px;
    }

    .schedule-list {
      display: flex;
      flex-direction: column;
      gap: 4px;
    }

    .schedule-row {
      min-height: 72px;
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 6px 10px 6px 16px;
      border-radius: 24px;
      background: var(--md-sys-color-surface-container, rgba(0, 0, 0, 0.05));
    }

    .schedule-main {
      flex: 1;
      min-width: 0;
      min-height: 56px;
      padding: 0;
      display: flex;
      align-items: center;
      gap: 14px;
      text-align: left;
      background: transparent;
    }

    .schedule-main > ha-icon:last-child {
      --mdc-icon-size: 20px;
      opacity: 0.62;
    }

    .schedule-name {
      font-size: 16px;
      font-weight: 700;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .schedule-toggle {
      position: relative;
      width: 52px;
      height: 32px;
      flex: none;
      box-sizing: border-box;
      border-radius: 16px;
      border: 2px solid var(--md-sys-color-outline, rgba(0, 0, 0, 0.35));
      background: var(--md-sys-color-surface-container-highest, rgba(0, 0, 0, 0.1));
    }

    .schedule-toggle i {
      position: absolute;
      top: 50%;
      left: 6px;
      width: 16px;
      height: 16px;
      border-radius: 50%;
      background: var(--md-sys-color-outline, #888);
      transform: translateY(-50%);
      transition: left var(--md-sys-motion-expressive-fast-spatial),
        width var(--md-sys-motion-expressive-fast-spatial),
        height var(--md-sys-motion-expressive-fast-spatial);
    }

    .schedule-toggle.on {
      border-color: transparent;
      background: var(--md-sys-color-primary);
    }

    .schedule-toggle.on i {
      left: 24px;
      width: 24px;
      height: 24px;
      background: var(--md-sys-color-on-primary);
    }

    .manager-empty {
      min-height: 88px;
      padding: 16px 20px;
      display: flex;
      align-items: center;
      gap: 16px;
      text-align: left;
      border-radius: 28px;
      background: var(--md-sys-color-surface-container, rgba(0, 0, 0, 0.05));
    }

    .manager-empty > span {
      display: flex;
      flex-direction: column;
      gap: 2px;
    }

    .manager-fields {
      display: grid;
      grid-template-columns: 1fr;
      gap: 10px;
    }

    .manager-fields label,
    .manager-field {
      min-width: 0;
      display: flex;
      flex-direction: column;
      gap: 6px;
    }

    .manager-fields label > span,
    .manager-field > span {
      padding-left: 4px;
      font-size: 12px;
      font-weight: 700;
      color: var(--md-sys-color-on-surface-variant, currentColor);
    }

    .target-field {
      min-height: 56px;
      width: 100%;
      box-sizing: border-box;
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 0 16px;
      border-radius: 20px;
      background: var(--md-sys-color-surface-container-high, rgba(0, 0, 0, 0.08));
      border: 1px solid color-mix(in srgb, var(--md-sys-color-outline) 28%, transparent);
      color: var(--md-sys-color-on-surface);
      font-size: 14px;
      text-align: left;
      transition: border-radius var(--md-sys-motion-expressive-fast-spatial),
        background-color var(--md-sys-motion-fast-effects);
    }

    .target-field.open {
      border-radius: 20px 20px 8px 8px;
    }

    .target-field span {
      flex: 1;
      min-width: 0;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .target-field ha-icon,
    .target-options ha-icon {
      --mdc-icon-size: 20px;
      flex: 0 0 auto;
    }

    .target-field .expand {
      transition: transform var(--md-sys-motion-expressive-fast-spatial);
    }

    .target-field.open .expand { transform: rotate(180deg); }

    .target-options {
      padding: 6px;
      display: flex;
      flex-direction: column;
      gap: 4px;
      border-radius: 8px 8px 20px 20px;
      background: var(--md-sys-color-surface-container-highest, rgba(0, 0, 0, 0.12));
      box-shadow: var(--md-sys-elevation-level2, 0 2px 6px rgba(0, 0, 0, 0.18));
    }

    .target-options button {
      min-height: 48px;
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 0 14px;
      border-radius: 14px;
      text-align: left;
      color: var(--md-sys-color-on-surface);
      background: transparent;
      transition:
        border-radius var(--md-sys-motion-expressive-fast-spatial),
        background-color var(--md-sys-motion-fast-effects),
        color var(--md-sys-motion-fast-effects);
    }

    .target-options button span {
      flex: 1;
      min-width: 0;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .target-options button.selected {
      border-radius: 8px;
      background: var(--md-sys-color-primary-container);
      color: var(--md-sys-color-on-primary-container);
    }

    .target-check {
      width: 24px;
      height: 24px;
      display: grid;
      place-items: center;
      flex: 0 0 24px;
      color: var(--md-sys-color-on-surface-variant);
      transition: color var(--md-sys-motion-fast-effects);
    }

    .target-check.selected {
      color: var(--md-sys-color-primary);
    }

    .manager-fields ha-selector {
      display: block;
      padding: 2px 10px;
      border-radius: 20px;
      overflow: hidden;
      background: var(--md-sys-color-surface-container-high, rgba(0, 0, 0, 0.08));
      border: 1px solid color-mix(in srgb, var(--md-sys-color-outline) 28%, transparent);
    }

    .schedule-kinds {
      margin-top: -4px;
    }

    /* ---- one-shot schedules and multi-phase plans ------------------ */
    .single-schedule {
      display: flex;
      flex-direction: column;
      gap: 10px;
    }

    .single-time {
      position: relative;
      min-height: 72px;
      box-sizing: border-box;
      display: flex;
      align-items: center;
      padding: 12px 20px;
      border-radius: 28px;
      border: 1px solid color-mix(in srgb, var(--md-sys-color-outline) 32%, transparent);
      background: var(--md-sys-color-surface-container-high, rgba(0, 0, 0, 0.08));
      cursor: pointer;
      transition: border-color var(--md-sys-motion-fast-effects),
        background-color var(--md-sys-motion-fast-effects);
    }

    .single-time:focus-within {
      border-color: var(--md-sys-color-primary);
      outline: 2px solid color-mix(in srgb, var(--md-sys-color-primary) 32%, transparent);
      outline-offset: 2px;
    }

    .single-time-copy {
      min-width: 0;
      display: flex;
      flex-direction: column;
      pointer-events: none;
    }

    .single-time-copy > span,
    .single-action > span {
      font-size: 12px;
      font-weight: 700;
      color: var(--md-sys-color-on-surface-variant);
    }

    .single-time-copy > b {
      font-size: 18px;
      font-weight: 700;
      font-variant-numeric: tabular-nums;
    }

    .single-datetime-input {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      margin: 0;
      padding: 0;
      border: 0;
      opacity: 0.001;
      cursor: pointer;
    }

    .single-action {
      display: grid;
      grid-template-columns: minmax(84px, auto) 1fr;
      align-items: center;
      gap: 12px;
      min-height: 64px;
      padding: 4px 8px 4px 18px;
      border-radius: 24px;
      background: var(--md-sys-color-surface-container, rgba(0, 0, 0, 0.05));
    }

    .single-action ha-selector {
      min-width: 0;
    }

    .plan-phases {
      display: flex;
      flex-direction: column;
      gap: 4px;
      padding: 6px;
      border-radius: 24px;
      background: var(--md-sys-color-surface-container, rgba(0, 0, 0, 0.05));
    }

    .plan-phase {
      min-height: 52px;
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 4px 12px;
      border-radius: 18px;
    }

    .plan-phase-index {
      width: 32px;
      height: 32px;
      flex: 0 0 32px;
      display: grid;
      place-items: center;
      border-radius: 50%;
      background: var(--md-sys-color-secondary-container);
      color: var(--md-sys-color-on-secondary-container);
      font-weight: 700;
    }

    .plan-phase > span:last-child {
      min-width: 0;
      display: flex;
      flex-direction: column;
    }

    .plan-phase b {
      font-size: 14px;
    }

    .plan-phase small {
      font-size: 12px;
      color: var(--md-sys-color-on-surface-variant);
    }

    .commit-error {
      padding: 12px 16px;
      border-radius: 20px;
      background: var(--md-sys-color-error-container);
      color: var(--md-sys-color-on-error-container);
      font-size: 13px;
      font-weight: 600;
    }

    .setup-note {
      padding: 10px 14px;
      border-radius: 18px;
      background: var(--md-sys-color-secondary-container);
      color: var(--md-sys-color-on-secondary-container);
      font-size: 12px;
      font-weight: 600;
    }

    @container (max-width: 420px) {
      .manager-fields {
        grid-template-columns: 1fr;
      }

      .manager-add span {
        display: none;
      }

      .manager-add {
        padding: 0;
        width: 48px;
      }
    }

    /* ---- collapsed strip (design 7b) ---- */

    .strip {
      display: flex;
      align-items: center;
      gap: 16px;
      cursor: pointer;
      -webkit-tap-highlight-color: transparent;
    }

    /* Armed gets a FILLED tonal treatment, not quiet grey text: a timer that is
       going to fire must never be able to hide. */
    .strip .glyph {
      width: 56px;
      height: 56px;
      flex: none;
      display: grid;
      place-items: center;
      border-radius: 50%;
      background: var(--md-sys-color-primary);
      color: var(--md-sys-color-on-primary);
      transition: border-radius var(--md-sys-motion-expressive-fast-spatial);
    }

    /* A repeating schedule is a different KIND of thing from a one-off, so the
       silhouette says so as well as the text. */
    .strip.repeating .glyph {
      border-radius: 16px;
    }

    .strip .glyph ha-icon {
      --mdc-icon-size: 26px;
    }

    .strip .text {
      flex: 1;
      min-width: 0;
      display: flex;
      flex-direction: column;
    }

    .strip .head {
      font-size: clamp(16px, 4.6cqi, 18px);
      font-weight: 700;
      letter-spacing: -0.01em;
    }

    .strip .sub {
      font-size: clamp(12px, 3.4cqi, 13px);
      opacity: 0.68;
    }

    /* Inline cancel on the armed strip. Tonal against the filled glyph, so it
       reads as secondary to the schedule itself rather than competing with it. */
    .strip-cancel {
      flex: none;
      height: 44px;
      padding: 0 18px;
      border-radius: 22px;
      font-size: 14px;
      font-weight: 600;
      background: color-mix(in srgb, var(--md-sys-color-on-surface) 10%, transparent);
      transition: background-color var(--md-sys-motion-fast-effects);
    }

    .strip-cancel:hover {
      background: color-mix(in srgb, var(--md-sys-color-on-surface) 18%, transparent);
    }

    /* The armed strip when something is already scheduled. Filled tonal, because
       a pending run must not be able to read as quiet grey text — and it sits
       ABOVE the picker rather than replacing it, so the run can be moved by
       picking again or cleared outright, both without leaving the sheet. */
    .pending-strip {
      cursor: default;
      padding: 10px 12px;
      border-radius: 24px;
      background: color-mix(in srgb, var(--md-sys-color-primary) 14%, transparent);
    }

    /* ---- header echo (design 7a) ---- */

    .echo {
      display: flex;
      flex-direction: column;
      gap: 2px;
    }

    .echo .eyebrow {
      font-size: clamp(11px, 3.2cqi, 13px);
      font-weight: 600;
      letter-spacing: 0.12em;
      text-transform: uppercase;
      opacity: 0.62;
    }

    /* The chosen moment is echoed large so it can be confirmed without
       re-reading the chips. */
    .echo .headline {
      font-family: var(--materia-font-display, inherit);
      font-size: clamp(30px, 10.5cqi, 44px);
      font-weight: 700;
      letter-spacing: -0.03em;
      line-height: 1.08;
      color: var(--md-sys-color-primary);
    }

    /* The headline and sub-line SWAP rather than cut. Everything else in the sheet
       eases, so an instant text change on the largest element read as a glitch.
       Paired with keyed() in index.js, which replaces the element so the animation
       actually replays — restarting one on a text change is otherwise impossible
       without touching animation-name. */
    @keyframes ms-swap {
      from {
        opacity: 0;
        transform: translateY(6px);
      }
      to {
        opacity: 1;
        transform: none;
      }
    }

    .echo .swap {
      animation: ms-swap var(--md-sys-motion-standard-default-spatial) both;
    }

    @media (prefers-reduced-motion: reduce) {
      .echo .swap {
        animation: none;
      }
    }

    .echo .subline {
      font-size: clamp(12px, 3.6cqi, 14px);
      opacity: 0.62;
    }

    /* ---- rows of choices ---- */


    /* The quick chips fold away while the calendar is open — the picker takes
       real space, and offering both at once made the sheet enormous. 0fr/1fr
       animates height without measuring; the inert attribute on the wrapper (set in the
       template) takes the hidden buttons out of tab order. Standard spatial
       spring: a fold should not overshoot. */
    .chips-wrap {
      display: grid;
      grid-template-rows: 1fr;
      transition: grid-template-rows var(--md-sys-motion-standard-default-spatial),
        opacity var(--md-sys-motion-fast-effects);
    }

    .chips {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
      min-height: 0;
      overflow: hidden;
    }

    button {
      font: inherit;
      border: none;
      cursor: pointer;
      -webkit-tap-highlight-color: transparent;
      color: inherit;
    }


    /* Two-line selectable cells, NOT M3 chips — verified: FilterChipTokens is
       ContainerHeight 32dp with ContainerShape CornerSmall (8dp) and a LabelLarge
       label, which cannot hold a name plus a resolved time. So these are sized
       off the M3 button ladder instead: 56px is the medium rung, 28px is half of
       it (the pill), and 16px is that rung's square corner, giving a morph whose
       every value traces to something. The previous 60px/30px/18px was on no
       scale at all.

       28px rather than 999px matters: above half the height every radius renders
       identically, so a 999 -> 16 morph would sit visually still for most of its
       duration and then snap. */
    .quick {
      height: 56px;
      padding: 0 20px;
      display: flex;
      flex-direction: column;
      justify-content: center;
      flex-grow: 1;
      border-radius: 28px;
      background: var(--md-sys-color-surface-container-high, rgba(0, 0, 0, 0.06));
      transition: border-radius var(--md-sys-motion-expressive-fast-spatial),
        background-color var(--md-sys-motion-fast-effects),
        color var(--md-sys-motion-fast-effects);
    }

    .quick.on {
      border-radius: 16px;
      background: var(--md-sys-color-primary);
      color: var(--md-sys-color-on-primary);
    }

    .quick .n {
      font-size: 15px;
      font-weight: 700;
      letter-spacing: -0.01em;
      white-space: nowrap;
    }

    .quick .t {
      font-size: 12px;
      opacity: 0.66;
      white-space: nowrap;
    }

    /* ---- the picker of one moment or event ---- */

    .picker {
      /* A part on the card, or on a Materia sheet, which has the color of a page. */
      --part: var(--materia-page-part, var(--md-sys-color-surface));
      gap: 16px;
    }

    /* The other half has the surface of the choices below it. */
    .modes {
      --md-sys-color-secondary-container: var(--part);
      --md-sys-color-on-secondary-container: var(--md-sys-color-on-surface);
    }

    .title-row {
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .title {
      flex: 1;
      min-width: 0;
      font-family: var(--materia-font-display, inherit);
      font-size: 24px;
      line-height: 32px;
      font-weight: 500;
      overflow-wrap: anywhere;
    }

    .fold {
      flex: none;
      width: 48px;
      height: 48px;
      margin: -8px;
      padding: 0;
      display: grid;
      place-items: center;
      border-radius: 24px;
      background: transparent;
    }

    .planned {
      display: flex;
      align-items: center;
      gap: 16px;
      padding: 12px 16px;
      border-radius: 28px;
      background: color-mix(in srgb, var(--md-sys-color-primary) 28%, transparent);
    }

    .planned .text,
    .line .text {
      flex: 1;
      min-width: 0;
      display: flex;
      flex-direction: column;
    }

    .planned .n {
      font-size: 16px;
      line-height: 24px;
      font-weight: 500;
    }

    .planned .s,
    .line .s {
      font-size: 14px;
      line-height: 20px;
    }

    .planned ha-icon,
    .line ha-icon {
      --mdc-icon-size: 24px;
      flex: none;
    }

    .remove-plan {
      position: relative;
      flex: none;
      height: 40px;
      padding: 0 16px;
      border-radius: 20px;
      background: var(--part);
      font-size: 14px;
      line-height: 20px;
      font-weight: 500;
    }

    /* A finger needs 48 px. */
    .remove-plan::before {
      content: "";
      position: absolute;
      inset: -4px 0;
    }

    /* Choices that belong together: one shape with narrow gaps. */
    .block {
      display: grid;
      gap: 2px;
      border-radius: 28px;
      overflow: hidden;
    }

    .times {
      display: grid;
      grid-template-columns: repeat(6, minmax(0, 1fr));
      gap: 2px;
    }

    .cell,
    .line {
      position: relative;
      box-sizing: border-box;
      min-width: 0;
      border-radius: 4px;
      background: var(--part);
      color: var(--md-sys-color-on-surface);
      cursor: pointer;
      -webkit-tap-highlight-color: transparent;
      transition: border-radius var(--md-sys-motion-expressive-fast-spatial),
        background-color var(--md-sys-motion-fast-effects),
        color var(--md-sys-motion-fast-effects);
    }

    .cell {
      min-height: 64px;
      padding: 8px 4px;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      text-align: center;
    }

    .cell .n {
      max-width: 100%;
      font-size: 14px;
      line-height: 20px;
      font-weight: 500;
      overflow-wrap: anywhere;
    }

    .cell .t {
      font-size: 12px;
      line-height: 16px;
      font-variant-numeric: tabular-nums;
    }

    .line {
      width: 100%;
      min-height: 56px;
      padding: 8px 16px;
      display: flex;
      align-items: center;
      gap: 16px;
      text-align: left;
    }

    .line .n {
      flex: 1;
      min-width: 0;
      font-size: 16px;
      line-height: 24px;
      font-weight: 500;
    }

    .line .text .n {
      flex: none;
    }

    .cell[aria-pressed="true"],
    .line.on {
      border-radius: 28px;
      background: var(--md-sys-color-primary);
      color: var(--md-sys-color-on-primary);
    }

    .cell[aria-pressed="true"] {
      border-radius: 32px;
    }

    @container (max-width: 320px) {
      .cell {
        grid-column: span 3 !important;
      }

      .cell:last-child:nth-child(odd) {
        grid-column: 1 / -1 !important;
      }

      .planned ha-icon {
        display: none;
      }
    }

    .own-input {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      margin: 0;
      padding: 0;
      border: 0;
      opacity: 0.001;
      cursor: pointer;
    }

    .repeat-days {
      padding: 8px 12px 12px;
      border-radius: 4px;
      background: var(--part);
    }

    .save {
      position: relative;
      height: 56px;
      border-radius: 28px;
      background: var(--md-sys-color-primary);
      color: var(--md-sys-color-on-primary);
      font-size: 16px;
      line-height: 24px;
      font-weight: 500;
      transition: border-radius var(--md-sys-motion-expressive-fast-spatial),
        background-color var(--md-sys-motion-fast-effects),
        color var(--md-sys-motion-fast-effects);
    }

    .save[disabled] {
      background: color-mix(in srgb, var(--md-sys-color-on-surface) 10%, transparent);
      color: color-mix(in srgb, var(--md-sys-color-on-surface) 38%, transparent);
      cursor: default;
      pointer-events: none;
    }

    .picker button:focus-visible,
    .line.own:focus-within:has(:focus-visible) {
      outline: 3px solid var(--md-sys-color-secondary);
      outline-offset: -3px;
    }

    /* ---- window (start-stop), for a recurring on/off range ---- */

    .window {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    /* One rounded surface for the start and one for the stop. */
    .win-edge {
      position: relative;
      border-radius: 28px;
      background: var(--md-sys-color-surface-container-highest, rgba(0, 0, 0, 0.1));
      border: 1px solid color-mix(in srgb, var(--md-sys-color-outline) 24%, transparent);
      overflow: hidden;
    }

    .win-head {
      width: 100%;
      box-sizing: border-box;
      height: 66px;
      padding: 0 20px;
      display: flex;
      align-items: center;
      gap: 14px;
      background: none;
      text-align: left;
    }

    .win-head .lbl {
      flex: 0 0 auto;
      font-size: 16px;
      font-weight: 600;
    }

    .win-action {
      flex: 1 1 150px;
      min-width: 110px;
      max-width: 220px;
    }

    .win-action ha-selector {
      display: block;
      padding: 0 8px;
      border-radius: 18px;
      overflow: hidden;
      background: var(--md-sys-color-surface-container-high, rgba(0, 0, 0, 0.08));
    }

    .sr-only {
      position: absolute;
      width: 1px;
      height: 1px;
      padding: 0;
      margin: -1px;
      overflow: hidden;
      clip: rect(0, 0, 0, 0);
      white-space: nowrap;
      border: 0;
    }

    .win-head .val,
    .native-time-input {
      font-family: var(--materia-font-display, inherit);
      font-size: 22px;
      font-weight: 700;
      letter-spacing: -0.02em;
      font-variant-numeric: tabular-nums;
      color: var(--md-sys-color-primary);
    }

    .win-head .chev {
      width: 24px;
      height: 24px;
      flex: none;
      transition: transform var(--md-sys-motion-standard-default-spatial);
    }

    .native-time-input {
      margin: 0;
      padding: 0;
      border: 0;
      width: 6.5em;
      min-width: 0;
      text-align: right;
      background: transparent;
      outline: none;
      cursor: pointer;
      color-scheme: light dark;
      accent-color: var(--md-sys-color-primary);
      -webkit-appearance: none;
      appearance: none;
    }

    .native-time-input::selection {
      background: var(--md-sys-color-primary);
      color: var(--md-sys-color-on-primary);
    }

    .native-time-input::-webkit-calendar-picker-indicator,
    .native-time-input::-webkit-inner-spin-button {
      display: none;
      -webkit-appearance: none;
    }

    /* Non-normative affordance: a window whose stop <= start crosses midnight
       and round-trips exactly as entered — this badge only exists so that
       doesn't read as a mistake. Container pair, not an accent at partial
       alpha, per the rest of the library's filled-surface rule. */
    .overnight-badge {
      flex: none;
      font-size: 11px;
      font-weight: 700;
      letter-spacing: 0.06em;
      text-transform: uppercase;
      padding: 3px 10px;
      border-radius: 10px;
      background: var(--md-sys-color-tertiary-container);
      color: var(--md-sys-color-on-tertiary-container);
    }

    .win-days {
      display: flex;
      flex-direction: column;
      gap: 8px;
      padding: 4px 6px 0;
    }

    .win-days-label {
      font-size: 12px;
      font-weight: 600;
      opacity: 0.66;
    }

    /* A second timeslot on schedule_entity is refused rather than silently
       dropped on save — see _windowBlocked in index.js. Error container, the
       one place in this card an outcome is actually a stop, not a choice. */
    .window-blocked {
      display: flex;
      align-items: center;
      gap: 14px;
      padding: 16px 18px;
      border-radius: 24px;
      background: var(--md-sys-color-error-container);
      color: var(--md-sys-color-on-error-container);
    }

    .window-blocked ha-icon {
      --mdc-icon-size: 24px;
      flex: none;
    }

    .window-blocked .text {
      display: flex;
      flex-direction: column;
    }

    .window-blocked .n {
      font-size: 15px;
      font-weight: 700;
    }

    .window-blocked .s {
      font-size: 12px;
      opacity: 0.8;
    }

    /* M3 switch, per SwitchTokens. The previous version READ AS INVERTED and
       deserved to: the unselected handle was the same 26px as the selected one and
       the track had no outline, so "off" was a big dark knob on a plain light pill
       — which is exactly what "on" looks like.

       The spec carries the whole unselected/selected distinction in the handle
       GROWING (16dp -> 24dp inside a 32dp track) plus the 2px outline that only
       the unselected track has. cards/switch/styles.js already had this right;
       these are its values at the spec's full 52x32 track. */
    .sw {
      position: relative;
      width: 52px;
      height: 32px;
      flex: none;
      box-sizing: border-box;
      border-radius: 16px;
      background: var(--md-sys-color-surface-container-highest, rgba(0, 0, 0, 0.1));
      border: 2px solid var(--md-sys-color-outline, rgba(0, 0, 0, 0.35));
      cursor: pointer;
      -webkit-tap-highlight-color: transparent;
      transition: background-color var(--md-sys-motion-fast-effects),
        border-color var(--md-sys-motion-fast-effects);
    }

    .sw i {
      position: absolute;
      top: 50%;
      left: 6px;
      width: 16px;
      height: 16px;
      border-radius: 50%;
      background: var(--md-sys-color-outline, #888);
      transform: translateY(-50%);
      transition: left var(--md-sys-motion-expressive-fast-spatial),
        width var(--md-sys-motion-expressive-fast-spatial),
        height var(--md-sys-motion-expressive-fast-spatial),
        background-color var(--md-sys-motion-fast-effects);
    }

    .sw.on {
      background: var(--md-sys-color-primary);
      border-color: transparent;
    }

    /* Selected: the handle grows to the spec's 24/32 and sits 4px from the edge. */
    .sw.on i {
      left: 24px;
      width: 24px;
      height: 24px;
      background: var(--md-sys-color-on-primary);
    }

    /* Pressed swells toward the spec's 28/32. */
    .line[data-pressed] .sw i,
    .sw[data-pressed] i {
      width: 26px;
      height: 26px;
    }

    /* ---- actions ---- */

    .actions {
      display: flex;
      gap: 4px;
      height: 72px;
      margin-top: 2px;
    }

    .cancel {
      flex: 1;
      border-radius: 34px 12px 12px 34px;
      background: var(--md-sys-color-secondary-container, var(--md-sys-color-surface-container-high));
      color: var(--md-sys-color-on-secondary-container, var(--md-sys-color-on-surface));
      display: grid;
      place-items: center;
      font-size: 16px;
      font-weight: 600;
    }

    .remove {
      flex: 1;
      border-radius: 34px 12px 12px 34px;
      background: var(--md-sys-color-error-container);
      color: var(--md-sys-color-on-error-container);
      font-size: 14px;
      font-weight: 700;
    }

    .remove + .cancel {
      border-radius: 12px;
    }

    .remove.armed {
      background: var(--md-sys-color-error);
      color: var(--md-sys-color-on-error);
    }

    .confirm {
      flex: 2;
      border-radius: 12px 34px 34px 12px;
      background: var(--md-sys-color-primary);
      color: var(--md-sys-color-on-primary);
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 10px;
      font-size: 16px;
      font-weight: 700;
    }

    /* Nothing chosen yet, so there is nothing to confirm. Disabled at 38% per the
       M3 disabled-content opacity. */
    .confirm[disabled] {
      opacity: 0.38;
      cursor: default;
      pointer-events: none;
    }

    .confirm ha-icon {
      --mdc-icon-size: 24px;
    }

    /* Composed button groups. They bring their own ha-card, so the wrapper is
       flattened to sit in this sheet rather than reading as a card-in-a-card. */
    materia-button-group {
      display: block;
    }

    /* SHEET MODE: lose the ROUNDED EDGE, keep the surface.
       The card-in-a-card look came from the inner radius reading as a second
       card outline inside the dialog's own, so only that goes — the card then
       fills the dialog edge to edge and becomes its surface.

       Background and padding deliberately STAY. Dropping the background made the
       chips disappear: they are surface-container-high, which is what the dialog
       itself is, so they had nothing to contrast against. And the dialog supplies
       no padding of its own, so removing the card's left the content flush
       against the edges. */
    :host([sheet]) .sheet {
      border-radius: 0;
    }

    /* A Materia sheet has its own space around the content. */
    :host([sheet]) .picker {
      padding: var(--materia-inset, 20px);
    }

    .mock {
      font-size: clamp(11px, 3.2cqi, 12px);
      font-weight: 600;
      letter-spacing: 0.1em;
      text-transform: uppercase;
      opacity: 0.5;
      padding: 0 6px;
    }
  `,
  pressable(".cell", 16),
  pressable(".line", 16),
  pressable(".remove-plan", 12),
  pressable(".save", 16),
];
