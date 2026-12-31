import { html } from "lit";

/** The icon of an entity, for a button or badge without its own icon. */
export const entityIcon = (hass, stateObj) =>
  stateObj
    ? html`<ha-state-icon .hass=${hass} .stateObj=${stateObj}></ha-state-icon>`
    : html`<ha-icon icon="mdi:help-circle-outline"></ha-icon>`;
