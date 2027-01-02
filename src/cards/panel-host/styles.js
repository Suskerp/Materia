import { css } from "lit";
import { hostStyles } from "../../styles/card-styles.js";
import { motionTokens } from "../../utils/motion.js";
import { panelChromeStyles } from "../../primitives/panels.js";

export const styles = [
  panelChromeStyles,
  hostStyles,
  motionTokens,
  css`
    ha-card {
      border: none;
      border-radius: var(--ha-card-border-radius, 28px);
      box-shadow: var(--ha-card-box-shadow, none);
      background: var(--md-sys-color-surface-container-low, var(--ha-card-background, var(--card-background-color)));
      color: var(--md-sys-color-on-surface, var(--primary-text-color));
      container-type: inline-size;
      box-sizing: border-box;
      transition: background-color var(--md-sys-motion-slow-effects);
    }

    ha-card.bare {
      background: transparent;
    }

    /* The colors of an image: the theme calculated its own card color at the top of the page. */
    :host([tinted]) {
      --ha-card-background: var(--materia-image-card);
      color: var(--md-sys-color-on-surface);
    }

    /* The cards lie on the surface of this card. */
    ha-card:not(.bare) > * {
      --ha-card-background: var(--md-sys-color-surface-container-highest, var(--card-background-color));
      --ha-card-box-shadow: none;
      --ha-card-border-width: 0;
    }

    .cards {
      display: flex;
      flex-direction: column;
    }

    .cards > * {
      min-width: 0;
    }

    .cards[hidden] {
      display: none !important;
    }

    /* The panel scrolls below its title. In a very low host there is no space
       for that, and the panel scrolls together with its title. */
    .inline {
      overflow: auto;
      overscroll-behavior: contain;
    }

    .inline .m-panel-body {
      min-height: 96px;
      overscroll-behavior: auto;
    }

    /* ---- kiosk: cover | player, plus a side panel ----
       The JS measures the kiosk's content box once (ResizeObserver) and sets
       grid-template-columns as five px tracks (cover, gap, player, gap,
       panel); px to px interpolates, so open/close animates. */
    ha-card.fill {
      /* Measured in JS (--k-fill-px: visible viewport height minus the
         scope's top), so it is right with HA's header shown or hidden by a
         kiosk mode. Before the first measurement: 100dvh minus the header. */
      --k-avail: calc(
        var(--k-fill-px, calc(100dvh - var(--header-height, 56px) - env(safe-area-inset-top, 0px)))
          - env(safe-area-inset-bottom, 0px)
      );
      min-height: var(--k-avail);
      display: flex;
      flex-direction: column;
      justify-content: center;
    }

    .kiosk {
      display: grid;
      grid-template-columns: 1fr 0px 1fr 0px 0px;
      grid-template-rows: minmax(0, 1fr);
      align-items: center;
      flex: 1 1 auto;
      transition: grid-template-columns var(--md-sys-motion-standard-default-spatial);
    }

    .k-cover {
      grid-column: 1;
      grid-row: 1;
      /* A square that fits both its column and the available height. */
      width: min(100%, 560px, calc(var(--k-avail, 100vh) - 2 * var(--k-pad, 0px)));
      justify-self: center;
    }

    .k-player {
      grid-column: 3;
      grid-row: 1;
      display: flex;
      flex-direction: column;
      min-width: 0;
    }

    .k-panel {
      grid-column: 5;
      grid-row: 1;
      align-self: stretch;
      overflow: hidden;
      min-width: 0;
    }

    /* Fixed width, so the panel is revealed rather than squeezed. */
    /* Every panel (volume, stations, …) gets the same height, centred:
       between the tallest (stations, full height) and the shortest (volume). */
    .k-panel-inner {
      width: var(--k-panel, 400px);
      height: 100%;
      display: flex;
      flex-direction: column;
      justify-content: center;
    }

    .k-panel-inner > * {
      height: var(--materia-kiosk-panel-height, 80%);
      min-height: 0;
    }

    /* The host draws the panel surface; its content cards stay flat. */
    .k-panel-inner > .m-panel {
      box-sizing: border-box;
      padding: 8px 12px 16px;
      border-radius: 28px;
      background: var(--md-sys-color-surface-container, var(--card-background-color));
    }

    /* Kiosk type: headline-medium-emphasized title on two lines, a
       title-large byline; the header chip names the app, so no app chip. */
    .kiosk {
      --mx-player-title-size: 28px;
      --mx-player-title-line: 36px;
      --mx-player-title-lines: 2;
      --mx-player-sub-size: 22px;
      --mx-player-sub-line: 28px;
      --mx-player-sub-tracking: 0px;
      --mx-player-app-chip: none;
    }

    .kiosk.stacked {
      display: flex;
      flex-direction: column;
      align-items: stretch;
      gap: 16px;
    }

    .kiosk.stacked .k-cover {
      width: 100%;
    }

    .kiosk.stacked .k-panel {
      display: none;
    }
  `,
];
