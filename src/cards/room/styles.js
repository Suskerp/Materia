import { css } from "lit";

export const styles = css`
  /* The arrow looks 36px wide. Its target is 48px, up to the edge of the row. */
  .room-expand {
    position: relative;
  }

  .sub-buttons:not(.rich) .room-expand:not(:first-child) {
    margin-inline-start: 2px;
  }

  .room-expand::after {
    content: "";
    position: absolute;
    inset-block: -6px;
    inset-inline: -4px -8px;
  }

  .room-expand:focus-visible {
    outline: 3px solid var(--md-sys-color-secondary, currentColor);
    outline-offset: 2px;
  }

  .collapsible {
    display: grid;
    grid-template-rows: 0fr;
    transition: grid-template-rows var(--md-sys-motion-standard-default-spatial);
    overflow: hidden;
  }

  .collapsible.expanded {
    grid-template-rows: 1fr;
  }

  .collapsible-inner {
    overflow: hidden;
  }

  .grid {
    display: grid;
    grid-template-columns: repeat(var(--room-columns, 2), 1fr);
    gap: 8px;
    padding: 8px 4px 4px;
  }

  .grid-item {
    min-width: 0;
  }

  @media (prefers-reduced-motion: reduce) {
    .collapsible {
      transition: none;
    }
  }
`;
