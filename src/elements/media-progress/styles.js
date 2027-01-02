import { css } from "lit";

export const styles = css`
  :host {
    display: block;
    font-family: "Figtree", var(--ha-font-family, "Roboto"), sans-serif;
  }

  ha-card {
    background: none;
    border: none;
    box-shadow: none;
  }

  .wrap {
    display: flex;
    flex-direction: column;
    gap: 2px;
    padding: 8px 4px;
  }

  .bar {
    position: relative;
    width: 100%;
    height: 28px;
    touch-action: none;
  }

  .times {
    display: flex;
    justify-content: space-between;
    padding: 0 4px;
  }

  .time {
    font-size: 13px;
    color: var(--secondary-text-color);
    font-variant-numeric: tabular-nums;
  }

  svg {
    width: 100%;
    height: 100%;
    display: block;
    overflow: visible;
  }

  .track {
    stroke: var(--md-sys-color-secondary-container, var(--md-sys-color-surface-variant, rgba(127, 127, 127, 0.3)));
    stroke-width: 4;
    stroke-linecap: round;
    fill: none;
  }

  .wave {
    stroke: var(--mp-color, var(--md-sys-color-primary));
    stroke-width: 4;
    stroke-linecap: round;
    fill: none;
    /* Animation is always defined; pausing freezes it in place (no snap-back). */
    animation: mp-flow 0.9s linear infinite;
    animation-play-state: paused;
    /* Hint the compositor to give the wave its own layer so the flow animation
       isn't disturbed by repaints elsewhere in the card. */
    will-change: transform;
  }

  .wave.playing {
    animation-play-state: running;
  }

  @keyframes mp-flow {
    to {
      transform: translateX(32px);
    }
  }

  .thumb {
    fill: var(--mp-color, var(--md-sys-color-primary));
  }

  /* ---- variant: player ---- */
  .wrap.player {
    padding: 0;
  }

  .wrap.player .bar {
    height: 32px;
  }

  .wrap.seekable .bar {
    cursor: pointer;
  }

  /* M3 Expressive progress indicator: the remaining track is secondary
     container, clearly visible against the card (surface-container-highest
     nearly vanished on a dark card). */
  .wrap.player .track {
    stroke: var(--md-sys-color-secondary-container, rgba(127, 127, 127, 0.3));
  }

  .wave.p-wave {
    animation-name: mp-flow-player;
  }

  @keyframes mp-flow-player {
    to {
      transform: translateX(36px);
    }
  }

  .handle {
    stroke: var(--mp-color, var(--md-sys-color-primary));
    stroke-width: 4;
    stroke-linecap: round;
  }

  .stop {
    fill: var(--mp-color, var(--md-sys-color-primary));
  }

  .wrap.player .times {
    padding: 0;
    margin-top: 2px;
  }

  .livechip {
    width: fit-content;
    margin: 6px auto 0;
    height: 24px;
    padding: 0 10px;
    display: flex;
    align-items: center;
    gap: 6px;
    border-radius: 8px;
    background: var(--md-sys-color-surface-container-high, rgba(127, 127, 127, 0.12));
    color: var(--md-sys-color-on-surface, var(--primary-text-color));
    font-size: 12px;
    font-weight: 600;
    letter-spacing: 0.06em;
  }

  .livechip i {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: var(--md-sys-color-error, #b3261e);
  }

  .wrap.unavailable {
    opacity: 0.5;
    pointer-events: none;
  }

  @media (prefers-reduced-motion: reduce) {
    .wave {
      animation: none;
    }
  }
`;
