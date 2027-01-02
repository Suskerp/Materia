import { css } from "lit";
import { corners } from "../../styles/card-styles.js";

export const styles = css`
  ha-card {
    border-radius: ${corners(28)};
    padding: 16px 20px 20px;
    cursor: pointer;
    overflow: hidden;
    box-sizing: border-box;
    display: flex;
    flex-direction: column;
    height: 205px;
    -webkit-tap-highlight-color: transparent;
    transition: none;
  }

  .header {
    display: flex;
    align-items: center;
    gap: 12px;
    min-height: 28px;
  }

  .header ha-icon {
    flex-shrink: 0;
  }

  .name {
    flex: 1;
    font-size: 16px;
    font-weight: 500;
    line-height: 28px;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .chevron {
    --mdc-icon-size: 20px;
    flex-shrink: 0;
    opacity: 0.7;
  }

  .center {
    flex: 1;
    display: flex;
    align-items: center;
    padding: 0 4px;
  }

  .center-side {
    width: 80px;
    flex-shrink: 0;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .temp {
    flex: 1;
    font-size: 72px;
    font-weight: 450;
    line-height: 1;
    text-align: center;
    user-select: none;
  }

  .temp.off {
    opacity: 0.7;
  }

  .center-side[hidden] {
    display: none;
  }

  /* No reading: a state word at headline-medium, not at the size of a number. */
  .temp.word {
    min-width: 0;
    font-size: 28px;
    font-weight: 400;
    line-height: 36px;
    text-wrap: balance;
  }

  @media (max-width: 420px) {
    ha-card {
      height: 193px;
    }
    .temp:not(.word) {
      font-size: 64px;
    }
    .btn {
      width: 65px !important;
      height: 45px !important;
    }
  }

  .btn {
    width: 80px;
    height: 55px;
    border: none;
    border-radius: 999px;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    flex-shrink: 0;
    transition:
      background-color var(--md-sys-motion-fast-effects),
      opacity var(--md-sys-motion-fast-effects);
    -webkit-tap-highlight-color: transparent;
    padding: 0;
    outline: none;
  }

  .btn:focus-visible:active,
  .btn[data-pressed] {
    opacity: 0.8;
  }

  .btn:focus-visible {
    outline: 3px solid var(--md-sys-color-primary, currentColor);
    outline-offset: 2px;
  }

  @media (prefers-reduced-motion: reduce) {
    .btn {
      transition: none;
    }
  }

  .btn ha-icon {
    display: flex;
  }

  .status {
    font-size: 15px;
    padding-top: 6px;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    text-align: center;
    width: 100%;
  }
`;
