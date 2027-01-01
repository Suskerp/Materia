import { css } from "lit";

export const styles = css`
  :host {
    --unfold-outer: 28px;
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

  @media (prefers-reduced-motion: reduce) {
    .collapsible {
      transition: none;
    }
  }
`;
