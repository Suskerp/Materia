import { css } from "lit";

/** A card that waits longer than this draws what it has. */
const LONGEST_MS = 2000;

const LOADING = "data-loading";

/** A card that loads goes to its first values without a transition. */
export const firstLoadStyles = css`
  :host([data-loading]),
  :host([data-loading]) *,
  :host([data-loading]) *::before,
  :host([data-loading]) *::after {
    transition: none !important;
  }

  /* A part that waits for its data, such as a chart. It keeps its space. */
  .first-load {
    visibility: hidden;
  }
`;

/** Rows that give a forecast its height while the card waits for the real rows. */
export const placeholderForecast = (count) =>
  Array.from({ length: count }, (_, i) => ({
    datetime: new Date(Date.now() + i * 3_600_000).toISOString(),
    condition: "cloudy",
    temperature: 10,
    templow: 10,
    precipitation_probability: 0,
  }));

/**
 * Lit controller for the time between adding a card and drawing its first
 * complete values. `isPending()` tells if the card still waits for a template
 * or for history. Call `check()` when an answer arrives.
 */
export class FirstLoadController {
  constructor(host, isPending) {
    this.active = false;
    /** True when the card waited too long. */
    this.late = false;
    this._host = host;
    this._isPending = isPending;
    host.addController(this);
  }

  hostConnected() {
    this.active = true;
    this.late = false;
    this._host.toggleAttribute(LOADING, true);
    this._timer = setTimeout(() => {
      this.late = true;
      this._end();
      this._host.requestUpdate();
    }, LONGEST_MS);
  }

  hostDisconnected() {
    this._end();
  }

  hostUpdated() {
    this.check();
  }

  /** Ends after two frames, so the browser draws the first values before transitions are on. */
  check() {
    if (!this.active || this._frame || !this._host.hass) return;
    this._frame = requestAnimationFrame(() => {
      this._frame = requestAnimationFrame(() => {
        this._frame = 0;
        if (!this._isPending()) this._end();
      });
    });
  }

  _end() {
    this.active = false;
    clearTimeout(this._timer);
    cancelAnimationFrame(this._frame);
    this._frame = 0;
    this._host.toggleAttribute(LOADING, false);
  }
}
