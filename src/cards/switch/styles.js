import { css } from "lit";
import { hostStyles, haCardReset, unavailableStyles } from "../../styles/card-styles.js";
import { motionTokens } from "../../utils/motion.js";

export const styles = [
  hostStyles,
  haCardReset,
  unavailableStyles,
  motionTokens,
  css`
    :host {
      container-type: inline-size;
    }

    /* Expressive M3: state is a container TONE, no strokes. */
    ha-card.row {
      display: flex;
      align-items: center;
      gap: 16px;
      min-height: 56px;
      box-sizing: border-box;
      padding: 6px 16px;
      border-radius: var(--materia-corner-top, 20px) var(--materia-corner-top, 20px) var(--materia-corner-bottom, 20px) var(--materia-corner-bottom, 20px);
      cursor: pointer;
      -webkit-tap-highlight-color: transparent;
      transition:
        background-color var(--md-sys-motion-fast-effects),
        border-radius var(--md-sys-motion-expressive-fast-spatial),
        opacity var(--md-sys-motion-fast-effects);
    }

    ha-card.row.on {
      background: color-mix(in srgb, var(--md-sys-color-on-surface, #444) 7%, var(--ha-card-background, var(--card-background-color)));
    }

    ha-card.row.off {
      background: color-mix(in srgb, var(--md-sys-color-on-surface, #444) 3%, var(--ha-card-background, var(--card-background-color)));
      opacity: 0.75;
    }

    ha-card.row.colored {
      opacity: 1;
    }

    /* Nested inside another card: transparent tones instead of card-on-card. */
    ha-card.row.flat {
      box-shadow: none;
      border: none;
    }

    ha-card.row.flat.on {
      background: color-mix(in srgb, var(--md-sys-color-on-surface, #444) 7%, transparent);
    }

    ha-card.row.flat.off {
      background: color-mix(in srgb, var(--md-sys-color-on-surface, #444) 3%, transparent);
    }

    ha-card.row.colored[style*="background"] {
      background: none; /* inline style wins; keep the class from fighting it */
    }

    .r-icon {
      --mdc-icon-size: 24px;
      flex-shrink: 0;
    }

    /* No surface (color: transparent), so no inset for one: the metrics of a
       subtitle heading, so both icons and both texts share a column. */
    ha-card.row.bare {
      gap: var(--materia-row-gap, 10px);
      min-height: 48px;
      padding: 4px 6px 4px var(--materia-row-inset, 6px);
    }

    .bare .r-icon {
      --mdc-icon-size: 18px;
    }

    .r-text {
      flex: 1;
      min-width: 0;
      display: flex;
      flex-direction: column;
    }

    /* title-small and body-small. With room: title-medium and body-medium. */
    .r-name {
      font-size: 14px;
      font-weight: 500;
      line-height: 20px;
      letter-spacing: 0.1px;
    }

    .r-sub {
      font-size: 12px;
      line-height: 16px;
      opacity: 0.75;
    }

    @container (min-width: 220px) {
      .row:not(.bare) .r-name {
        font-size: 16px;
        line-height: 24px;
        letter-spacing: 0.15px;
      }

      .row:not(.bare) .r-sub {
        font-size: 14px;
        line-height: 20px;
      }
    }

    /* M3 switch, per SwitchTokens.kt (scaled from the 52×32 spec track). */
    .m3-switch {
      width: 44px;
      height: 26px;
      border-radius: 999px;
      background: var(--md-sys-color-surface-container-highest, var(--md-sys-color-surface-variant, rgba(0, 0, 0, 0.15)));
      border: 2px solid var(--md-sys-color-outline, rgba(0, 0, 0, 0.35));
      position: relative;
      flex-shrink: 0;
      box-sizing: border-box;
      transition:
        background-color var(--md-sys-motion-fast-effects),
        border-color var(--md-sys-motion-fast-effects);
    }

    .m3-switch i {
      position: absolute;
      top: 50%;
      transform: translateY(-50%);
      left: 4px;
      width: 13px; /* spec 16/32 of track height */
      height: 13px;
      border-radius: 50%;
      background: var(--md-sys-color-outline, #888);
      transition:
        left var(--md-sys-motion-expressive-fast-spatial),
        width var(--md-sys-motion-expressive-fast-spatial),
        height var(--md-sys-motion-expressive-fast-spatial),
        background-color var(--md-sys-motion-fast-effects);
    }

    /* Selected = the spec pair (SwitchTokens: Primary/OnPrimary) by default;
       switch_color / switch_color_on override track / thumb (templatable). */
    .m3-switch.on {
      background: var(--ms-track, var(--md-sys-color-primary));
      border-color: transparent;
      transition:
        background-color var(--md-sys-motion-fast-effects),
        border-color var(--md-sys-motion-fast-effects);
    }

    .m3-switch.on i {
      left: 19px;
      width: 20px; /* spec 24/32 — the thumb GROWS when selected */
      height: 20px;
      background: var(--ms-thumb, var(--md-sys-color-on-primary, #fff));
    }

    /* Pressed: thumb swells toward the spec's 28/32 pressed size. */
    ha-card.row:active .m3-switch i,
    ha-card.row[data-pressed] .m3-switch i {
      width: 22px;
      height: 22px;
    }

    ha-card.row:active .m3-switch:not(.on) i,
    ha-card.row[data-pressed] .m3-switch:not(.on) i {
      left: 2px;
    }

    ha-card.row:active .m3-switch.on i,
    ha-card.row[data-pressed] .m3-switch.on i {
      left: 16px;
    }
  `,
];
