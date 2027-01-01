import { css } from "lit";

export const styles = css`
  :host {
    --unfold-outer: 28px;
    display: flex;
    flex-direction: column;
  }

  /* The row fills the height. The cards below it keep theirs. */
  ha-card {
    flex: 1 0 auto;
    height: auto;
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
