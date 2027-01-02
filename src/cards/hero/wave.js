import { svg, html } from "lit";

/* The wavy line of M3 Expressive: 4 px thick, one wave for each 40 px, 3 px high.
 * The path is longer than the widest card. The dash shows the part that is done. */
const STEP = 2;
const LENGTH = 1600;
/** The length of the curve for each pixel of width. */
const CURVE = 1.0537;

const PATH = Array.from({ length: LENGTH / STEP + 1 }, (_, i) => {
  const x = i * STEP;
  return `${i ? "L" : "M"}${x + 2} ${(5 + 3 * Math.sin((x / 40) * 2 * Math.PI)).toFixed(2)}`;
}).join(" ");

/** `percent`: 0 to 100. */
export const waveLine = (percent, label) => html`<div
  class="wave"
  role="progressbar"
  aria-label=${label}
  aria-valuemin="0"
  aria-valuemax="100"
  aria-valuenow=${Math.round(percent)}
  style="--done:${Math.min(100, Math.max(0, percent)) / 100};--curve:${CURVE}"
>
  <i class="rest"></i>
  ${percent > 0 ? html`<svg aria-hidden="true">${svg`<path d=${PATH} />`}</svg>` : ""}
</div>`;
