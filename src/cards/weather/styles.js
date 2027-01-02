import { css } from "lit";
import { pressable, hostStyles, haCardReset, rowName, rowSecond, unavailableStyles } from "../../styles/card-styles.js";
import { motionTokens } from "../../utils/motion.js";

export const styles = [hostStyles, haCardReset, unavailableStyles, motionTokens, css`
  .container {
    position: relative;
    width: 100%;
    min-height: 50px;
    background: transparent;
    border-radius: 28px;
    display: flex;
    align-items: center;
    box-sizing: border-box;
    cursor: pointer;
    -webkit-tap-highlight-color: transparent;
    transition: border-radius var(--md-sys-motion-expressive-fast-spatial);
  }

  ${pressable(".container")}

  .icon-container {
    display: flex;
    align-items: center;
    justify-content: center;
    min-width: 42px;
    min-height: 42px;
    margin: 6px;
    margin-left: 8px;
    border-radius: 50%;
    background-color: var(--ha-card-background, var(--card-background-color));
    flex-shrink: 0;
  }

  .icon-container ha-icon {
    --mdc-icon-size: 24px;
    display: flex;
  }

  .name-container {
    display: flex;
    flex-direction: column;
    justify-content: center;
    flex-grow: 1;
    margin: 0 16px 0 4px;
    overflow: hidden;
  }

  .name {
    font-weight: 500;
    ${rowName}
    white-space: nowrap;
  }

  .state {
    font-weight: normal;
    ${rowSecond}
    color: var(--md-sys-color-on-surface-variant, inherit);
    white-space: nowrap;
  }
`];
