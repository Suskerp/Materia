import { css } from "lit";
import { hostStyles, haCardReset } from "../../styles/card-styles.js";
import { motionTokens } from "../../utils/motion.js";

export const styles = [
  hostStyles,
  haCardReset,
  motionTokens,
  css`
    :host {
      --at-surface: var(--ha-card-background, var(--card-background-color, #1c1c1c));
    }
    .urgent {
      --mix: 65%;
      --c: var(--md-sys-cust-color-error-container, var(--md-sys-color-error-container, #ffdad6));
      --on-c: var(--md-sys-cust-color-on-error-container, var(--md-sys-color-on-error-container, #410002));
      --b: var(--md-sys-color-error, #ba1a1a);
      --on-b: var(--md-sys-color-on-error, #fff);
    }
    .warning {
      --c: var(--md-sys-cust-color-warning-container, #feefca);
      --on-c: var(--md-sys-cust-color-on-warning-container, #745d00);
      --b: var(--md-sys-cust-color-warning, #d9a000);
      --on-b: var(--md-sys-cust-color-on-warning, #4a3a00);
    }
    .off {
      --mix: 100%;
      --c: color-mix(in srgb, var(--md-sys-color-on-surface, #888) 6%, var(--at-surface));
      --b: color-mix(in srgb, var(--md-sys-color-on-surface, #888) 12%, transparent);
      --on-b: color-mix(in srgb, var(--md-sys-color-on-surface, #888) 38%, transparent);
    }
    .item.off .body {
      opacity: 0.38;
    }
    .item.off .act:not(.later) {
      background: transparent;
      box-shadow: inset 0 0 0 1px var(--md-sys-color-outline, rgba(127, 127, 127, 0.6));
      color: var(--md-sys-color-on-surface, var(--primary-text-color));
    }
    .info {
      --c: var(--md-sys-color-surface-container-high, rgba(127, 127, 127, 0.16));
      --on-c: var(--md-sys-color-on-surface, var(--primary-text-color));
      --b: var(--md-sys-color-secondary-container, rgba(127, 127, 127, 0.3));
      --on-b: var(--md-sys-color-on-secondary-container, var(--primary-text-color));
    }

    .heading {
      padding: 8px 4px 10px;
      font-size: 16px;
      font-weight: 600;
      letter-spacing: -0.01em;
      opacity: 0.85;
    }
    .pages {
      display: flex;
      gap: 8px;
      overflow-x: auto;
      scroll-snap-type: x mandatory;
      scrollbar-width: none;
      cursor: grab;
    }
    .pages::-webkit-scrollbar {
      display: none;
    }
    .item {
      --row: color-mix(in srgb, var(--c) var(--mix, 50%), var(--at-surface));
      flex: none;
      width: 86%;
      min-height: 64px;
      box-sizing: border-box;
      display: flex;
      flex-direction: column;
      align-items: flex-start;
      gap: 12px;
      padding: 16px;
      border-radius: 28px;
      background: var(--row);
      color: var(--md-sys-color-on-surface, var(--primary-text-color));
      scroll-snap-align: start;
      cursor: pointer;
      -webkit-tap-highlight-color: transparent;
    }
    .item.only {
      width: 100%;
    }
    .badge {
      width: 44px;
      height: 44px;
      display: grid;
      place-items: center;
      border-radius: 50%;
      background: var(--b);
      color: var(--on-b);
    }
    .body {
      display: flex;
      flex-direction: column;
      gap: 2px;
      min-width: 0;
      max-width: 100%;
    }
    .name {
      font-size: 18px;
      line-height: 24px;
      font-weight: 600;
    }
    .detail {
      font-size: 13px;
      line-height: 18px;
      opacity: 0.8;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .acts {
      display: flex;
      gap: 8px;
    }
    .acts:empty {
      display: none;
    }
    .act {
      height: 40px;
      padding: 0 18px;
      border: 0;
      border-radius: 20px;
      background: var(--b);
      color: var(--on-b);
      font: inherit;
      font-size: 14px;
      font-weight: 600;
      cursor: pointer;
      transition: border-radius var(--md-sys-motion-expressive-fast-spatial);
    }
    .act:focus-visible:active,
    .act[data-pressed] {
      border-radius: 12px;
    }
    .act.second {
      background: transparent;
      box-shadow: inset 0 0 0 1px var(--md-sys-color-outline, rgba(127, 127, 127, 0.6));
      color: var(--md-sys-color-on-surface, var(--primary-text-color));
    }
    .act.later {
      background: color-mix(in srgb, var(--md-sys-color-on-surface, #fff) 10%, transparent);
      color: inherit;
    }
    .dots {
      display: flex;
      justify-content: center;
      gap: 6px;
      padding-top: 10px;
    }
    .pip {
      width: 6px;
      height: 6px;
      border-radius: 3px;
      background: var(--b);
      opacity: 0.6;
      transition:
        width var(--md-sys-motion-expressive-fast-spatial),
        height var(--md-sys-motion-expressive-fast-spatial);
    }
    .pip.on {
      width: 18px;
      opacity: 1;
    }
    /* layout: vertical, a page in a sideways swipe card: the card fills the
       page's height, items stack and snap while scrolling up and down, the
       next one peeking in; the dots run down the right-hand side. */
    :host([layout="vertical"]),
    :host(.vertical) {
      height: 100%;
    }
    ha-card.vertical {
      height: 100%;
      min-height: 240px;
      display: grid;
      grid-template-columns: minmax(0, 1fr) auto;
      grid-template-rows: auto minmax(0, 1fr);
      column-gap: 8px;
    }
    ha-card.vertical .heading {
      grid-column: 1 / -1;
    }
    ha-card.vertical .pages {
      grid-column: 1;
      flex-direction: column;
      overflow-x: hidden;
      overflow-y: auto;
      scroll-snap-type: y mandatory;
      border-radius: 28px;
      cursor: auto;
      touch-action: pan-y;
    }
    ha-card.vertical .item {
      width: 100%;
      min-height: 148px;
    }
    ha-card.vertical .dots.side {
      grid-column: 2;
      flex-direction: column;
      align-items: center;
      padding-top: 0;
    }
    ha-card.vertical .dots.side .pip.on {
      width: 6px;
      height: 18px;
    }
    /* ---- frame: one held card, the alerts above it. The frame itself draws
       nothing: no surface, no padding. Only the open list sits on a sheet. */
    :host(.frame-host) {
      height: 100%;
    }
    .frame {
      position: relative;
      height: 100%;
      display: flex;
      flex-direction: column;
      gap: 8px;
    }
    .fit {
      flex: 1;
      min-height: 0;
    }
    /* Not a display rule on the card: that would replace its own layout. */
    .scaled {
      display: flex;
      flex-direction: column;
    }
    .scaled > * {
      height: 100%;
    }
    /* A fixed cell: the held card keeps the cell's full height and is scaled
       down from the top, so nothing in it reflows or is cut off. */
    .frame.fixed .fit {
      position: relative;
    }
    .frame.fixed .scaled {
      position: absolute;
      left: 0;
      top: 0;
      width: 100%;
      transform-origin: top left;
    }
    .frame.fixed .scaled.ready {
      transition: transform var(--md-sys-motion-expressive-default-spatial);
    }
    /* The list opens OVER the strip and the held card, which both stay exactly
       where they are: nothing behind the sheet moves. Opacity, not visibility:
       a held card can set visibility on its own children. */
    .fit,
    .item.strip {
      transition: opacity 0.2s ease-out;
    }
    /* The strip too: it keeps its place, but its colour would show at the
       sheet's rounded corners. */
    .frame.open .fit,
    .frame.open .item.strip {
      opacity: 0;
      pointer-events: none;
    }
    .item.strip {
      width: 100%;
      min-height: 56px;
      flex-direction: row;
      align-items: center;
      padding: 8px 8px 8px 12px;
      border-radius: 28px;
    }
    .item.strip .badge,
    .item.row .badge {
      flex: none;
      width: 40px;
      height: 40px;
    }
    .item.strip .body,
    .item.row .body {
      flex: 1;
    }
    .item.strip .name {
      font-size: 15px;
      line-height: 20px;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .act.more {
      flex: none;
      height: 44px;
      padding: 0 8px 0 14px;
      border-radius: 22px;
      display: flex;
      align-items: center;
      gap: 2px;
      font-weight: 700;
      --mdc-icon-size: 20px;
    }
    .sheet {
      position: absolute;
      inset: 0;
      box-sizing: border-box;
      padding: 16px;
      border-radius: 36px;
      background: var(--md-sys-color-surface-container, var(--at-surface));
      display: flex;
      flex-direction: column;
      gap: 12px;
    }
    .sheet {
      animation: sheet-in 0.2s ease-out;
    }
    @keyframes sheet-in {
      from {
        opacity: 0;
        transform: translateY(12px);
      }
    }
    .act,
    .close {
      outline: none;
    }
    .item.strip {
      outline: none;
    }
    .item.strip:focus-visible,
    .act:focus-visible,
    .close:focus-visible {
      outline: 2px solid var(--md-sys-color-primary, currentColor);
      outline-offset: 2px;
    }
    .sheet-head {
      display: flex;
      align-items: center;
      gap: 10px;
      padding-left: 4px;
    }
    .sheet-title {
      font-size: 22px;
      line-height: 28px;
      font-weight: 600;
    }
    .count {
      min-width: 28px;
      height: 28px;
      box-sizing: border-box;
      padding: 0 10px;
      border-radius: 14px;
      display: grid;
      place-items: center;
      background: var(--b);
      color: var(--on-b);
      font-size: 14px;
      font-weight: 700;
    }
    .close {
      margin-left: auto;
      width: 44px;
      height: 44px;
      border: 0;
      border-radius: 22px;
      display: grid;
      place-items: center;
      background: color-mix(in srgb, var(--md-sys-color-on-surface, #888) 10%, transparent);
      color: inherit;
      cursor: pointer;
      --mdc-icon-size: 20px;
    }
    .list {
      flex: 1;
      min-height: 0;
      overflow-y: auto;
      display: flex;
      flex-direction: column;
      gap: 8px;
      scrollbar-width: none;
    }
    .item.row {
      width: 100%;
      flex-direction: row;
      align-items: center;
      gap: 14px;
    }
    @media (prefers-reduced-motion: reduce) {
      .frame.fixed .scaled.ready {
        transition: none;
      }
      .sheet {
        animation: none;
      }
      .fit,
      .item.strip {
        transition: none;
      }
    }
    .empty {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 16px;
      border-radius: 28px;
      background: var(--at-surface);
      color: var(--md-sys-color-on-surface, var(--primary-text-color));
      opacity: 0.8;
    }
  `,
];
