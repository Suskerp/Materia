import { html } from "lit";

/** The line of a countdown, `percent` full. It gets shorter at an even speed, as the
 *  time does, so it has no spring. */
export const barLine = (percent, label) => html`<div
  class="bar"
  role="progressbar"
  aria-label=${label}
  aria-valuemin="0"
  aria-valuemax="100"
  aria-valuenow=${Math.round(percent)}
  style="--done:${percent / 100}"
><i class="left"></i><i class="gone"></i></div>`;
