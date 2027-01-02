import { html, svg } from "lit";
import { cookiePath } from "../../utils/shapes.js";

/* The shape of the hero card as a tank that fills up. The shape can turn, and the
 * surface of the liquid stays level: the layer inside turns back at the same speed.
 * Both are HTML layers with a transform, so the browser does not draw them again. */

const POINTS = 90;

/** The cookie of `cookiePath` in percent, for a clip-path of each size. */
const CLIP = `polygon(${Array.from({ length: POINTS }, (_, i) => {
  const angle = (i / POINTS) * 2 * Math.PI;
  const radius = 46 + 2.9 * Math.cos(9 * angle);
  return `${(50 + radius * Math.cos(angle)).toFixed(1)}% ${(50 + radius * Math.sin(angle)).toFixed(1)}%`;
}).join(",")})`;

/** The liquid: a wave on top, and a part below it that is as high as the shape. */
const LIQUID = `M0 4${Array.from({ length: 50 }, (_, i) => {
  const x = (i + 1) * 2;
  return `L${x} ${(4 - 2.6 * Math.sin((x / 100) * 6 * Math.PI)).toFixed(1)}`;
}).join("")}V110H0Z`;

/** `level`: 0 to 100. An empty tank shows no liquid, and a full one shows no wave. */
export const fillShape = (level, low) => html`<div class="tank ${low ? "low" : ""}" style="clip-path:${CLIP}" aria-hidden="true">
  <div class="steady">
    <svg class="liquid" viewBox="0 0 100 100" preserveAspectRatio="none" style="transform:translateY(${level <= 0 ? 100 : level >= 100 ? -8 : 100 - level - 4}%)">${svg`<path d=${LIQUID} />`}</svg>
  </div>
</div>`;

/** The level of a card without a shape: a bar. A battery is green, and a low level is red. */
export const levelBar = ({ value, low, battery }, label) => html`<div
  class="level-bar ${low ? "low" : battery ? "battery" : ""}"
  role="meter"
  aria-label=${label}
  aria-valuemin="0"
  aria-valuemax="100"
  aria-valuenow=${Math.round(value)}
><i style="width:${value}%"></i></div>`;

export const COOKIE = cookiePath(50, 50, 46, 9, 2.9, 0);
