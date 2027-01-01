// The expressive springs come from a damped-spring sampler (mass = 1). Do not edit their
// values by hand. They overshoot, and a cubic curve cannot show their small second swing.
//
// Use the standard and effects tokens for large surfaces. They are the curves that M3
// publishes for the web. Safari runs a cubic curve outside the page, and linear() in the
// page. On a busy page, or a phone in low power mode, a linear() sheet does not move smoothly.
import { css } from "lit";

/** Raw token table: easing = CSS linear() spring, ms = natural settle duration. */
export const MOTION = {
  "expressive-fast-spatial": { ms: 342, easing: "linear(0, 0.0731, 0.247, 0.463, 0.6769, 0.8602, 0.9987, 1.089, 1.1357, 1.1476, 1.1353, 1.1088, 1.0767, 1.0453, 1.0187, 0.9989, 0.9861, 0.9796, 0.9782, 0.9803, 0.9843, 0.9891, 0.9937, 0.9975, 1.0004, 1.0022, 1.003, 1.0032, 1.0029, 1.0023, 1.0016, 1)" },
  "expressive-default-spatial": { ms: 533, easing: "linear(0, 0.0339, 0.121, 0.2417, 0.3793, 0.5204, 0.6552, 0.7764, 0.88, 0.9639, 1.028, 1.0733, 1.1019, 1.1163, 1.1195, 1.1141, 1.1028, 1.0879, 1.0712, 1.0544, 1.0385, 1.0244, 1.0124, 1.0028, 0.9955, 0.9905, 0.9874, 0.9859, 0.9858, 0.9866, 0.988, 0.9898, 0.9918, 0.9938, 0.9957, 0.9974, 0.9987, 0.9998, 1.0007, 1.0012, 1.0016, 1.0017, 1.0017, 1.0016, 1.0014, 1.0012, 1)" },
  "expressive-slow-spatial": { ms: 637, easing: "linear(0, 0.0227, 0.0824, 0.1675, 0.2681, 0.3762, 0.4852, 0.5902, 0.6876, 0.775, 0.851, 0.9151, 0.9673, 1.0084, 1.0391, 1.0607, 1.0744, 1.0816, 1.0835, 1.0813, 1.0761, 1.0689, 1.0604, 1.0514, 1.0423, 1.0335, 1.0255, 1.0182, 1.012, 1.0067, 1.0024, 0.9991, 0.9966, 0.9948, 0.9937, 0.9932, 0.993, 0.9932, 0.9937, 0.9943, 0.995, 0.9958, 0.9965, 0.9973, 0.9979, 0.9985, 1)" },
  "standard-fast-spatial": { ms: 350, easing: "cubic-bezier(0.27, 1.06, 0.18, 1)" },
  "standard-default-spatial": { ms: 500, easing: "cubic-bezier(0.27, 1.06, 0.18, 1)" },
  "standard-slow-spatial": { ms: 750, easing: "cubic-bezier(0.27, 1.06, 0.18, 1)" },
  "fast-effects": { ms: 150, easing: "cubic-bezier(0.31, 0.94, 0.34, 1)" },
  "default-effects": { ms: 200, easing: "cubic-bezier(0.34, 0.8, 0.34, 1)" },
  "slow-effects": { ms: 300, easing: "cubic-bezier(0.34, 0.88, 0.34, 1)" },
};

/** Shared style: exposes --md-sys-motion-* custom properties on the host.
 *  Cards adopt this and reference e.g.
 *    transition: transform var(--md-sys-motion-expressive-fast-spatial);
 *    transition: background var(--md-sys-motion-fast-effects);
 *  Each var packs <duration> <easing> so it drops straight into shorthand. */
export const motionTokens = css`
  :host {
    --md-sys-motion-expressive-fast-spatial: 342ms linear(0, 0.0731, 0.247, 0.463, 0.6769, 0.8602, 0.9987, 1.089, 1.1357, 1.1476, 1.1353, 1.1088, 1.0767, 1.0453, 1.0187, 0.9989, 0.9861, 0.9796, 0.9782, 0.9803, 0.9843, 0.9891, 0.9937, 0.9975, 1.0004, 1.0022, 1.003, 1.0032, 1.0029, 1.0023, 1.0016, 1);
    --md-sys-motion-expressive-fast-spatial-duration: 342ms;
    --md-sys-motion-expressive-fast-spatial-easing: linear(0, 0.0731, 0.247, 0.463, 0.6769, 0.8602, 0.9987, 1.089, 1.1357, 1.1476, 1.1353, 1.1088, 1.0767, 1.0453, 1.0187, 0.9989, 0.9861, 0.9796, 0.9782, 0.9803, 0.9843, 0.9891, 0.9937, 0.9975, 1.0004, 1.0022, 1.003, 1.0032, 1.0029, 1.0023, 1.0016, 1);
    --md-sys-motion-expressive-default-spatial: 533ms linear(0, 0.0339, 0.121, 0.2417, 0.3793, 0.5204, 0.6552, 0.7764, 0.88, 0.9639, 1.028, 1.0733, 1.1019, 1.1163, 1.1195, 1.1141, 1.1028, 1.0879, 1.0712, 1.0544, 1.0385, 1.0244, 1.0124, 1.0028, 0.9955, 0.9905, 0.9874, 0.9859, 0.9858, 0.9866, 0.988, 0.9898, 0.9918, 0.9938, 0.9957, 0.9974, 0.9987, 0.9998, 1.0007, 1.0012, 1.0016, 1.0017, 1.0017, 1.0016, 1.0014, 1.0012, 1);
    --md-sys-motion-expressive-default-spatial-duration: 533ms;
    --md-sys-motion-expressive-default-spatial-easing: linear(0, 0.0339, 0.121, 0.2417, 0.3793, 0.5204, 0.6552, 0.7764, 0.88, 0.9639, 1.028, 1.0733, 1.1019, 1.1163, 1.1195, 1.1141, 1.1028, 1.0879, 1.0712, 1.0544, 1.0385, 1.0244, 1.0124, 1.0028, 0.9955, 0.9905, 0.9874, 0.9859, 0.9858, 0.9866, 0.988, 0.9898, 0.9918, 0.9938, 0.9957, 0.9974, 0.9987, 0.9998, 1.0007, 1.0012, 1.0016, 1.0017, 1.0017, 1.0016, 1.0014, 1.0012, 1);
    --md-sys-motion-expressive-slow-spatial: 637ms linear(0, 0.0227, 0.0824, 0.1675, 0.2681, 0.3762, 0.4852, 0.5902, 0.6876, 0.775, 0.851, 0.9151, 0.9673, 1.0084, 1.0391, 1.0607, 1.0744, 1.0816, 1.0835, 1.0813, 1.0761, 1.0689, 1.0604, 1.0514, 1.0423, 1.0335, 1.0255, 1.0182, 1.012, 1.0067, 1.0024, 0.9991, 0.9966, 0.9948, 0.9937, 0.9932, 0.993, 0.9932, 0.9937, 0.9943, 0.995, 0.9958, 0.9965, 0.9973, 0.9979, 0.9985, 1);
    --md-sys-motion-expressive-slow-spatial-duration: 637ms;
    --md-sys-motion-expressive-slow-spatial-easing: linear(0, 0.0227, 0.0824, 0.1675, 0.2681, 0.3762, 0.4852, 0.5902, 0.6876, 0.775, 0.851, 0.9151, 0.9673, 1.0084, 1.0391, 1.0607, 1.0744, 1.0816, 1.0835, 1.0813, 1.0761, 1.0689, 1.0604, 1.0514, 1.0423, 1.0335, 1.0255, 1.0182, 1.012, 1.0067, 1.0024, 0.9991, 0.9966, 0.9948, 0.9937, 0.9932, 0.993, 0.9932, 0.9937, 0.9943, 0.995, 0.9958, 0.9965, 0.9973, 0.9979, 0.9985, 1);
    --md-sys-motion-standard-fast-spatial: 350ms cubic-bezier(0.27, 1.06, 0.18, 1);
    --md-sys-motion-standard-fast-spatial-duration: 350ms;
    --md-sys-motion-standard-fast-spatial-easing: cubic-bezier(0.27, 1.06, 0.18, 1);
    --md-sys-motion-standard-default-spatial: 500ms cubic-bezier(0.27, 1.06, 0.18, 1);
    --md-sys-motion-standard-default-spatial-duration: 500ms;
    --md-sys-motion-standard-default-spatial-easing: cubic-bezier(0.27, 1.06, 0.18, 1);
    --md-sys-motion-standard-slow-spatial: 750ms cubic-bezier(0.27, 1.06, 0.18, 1);
    --md-sys-motion-standard-slow-spatial-duration: 750ms;
    --md-sys-motion-standard-slow-spatial-easing: cubic-bezier(0.27, 1.06, 0.18, 1);
    --md-sys-motion-fast-effects: 150ms cubic-bezier(0.31, 0.94, 0.34, 1);
    --md-sys-motion-fast-effects-duration: 150ms;
    --md-sys-motion-fast-effects-easing: cubic-bezier(0.31, 0.94, 0.34, 1);
    --md-sys-motion-default-effects: 200ms cubic-bezier(0.34, 0.8, 0.34, 1);
    --md-sys-motion-default-effects-duration: 200ms;
    --md-sys-motion-default-effects-easing: cubic-bezier(0.34, 0.8, 0.34, 1);
    --md-sys-motion-slow-effects: 300ms cubic-bezier(0.34, 0.88, 0.34, 1);
    --md-sys-motion-slow-effects-duration: 300ms;
    --md-sys-motion-slow-effects-easing: cubic-bezier(0.34, 0.88, 0.34, 1);
  }
  @media (prefers-reduced-motion: reduce) {
    :host {
      --md-sys-motion-expressive-fast-spatial: 1ms linear;
      --md-sys-motion-expressive-default-spatial: 1ms linear;
      --md-sys-motion-expressive-slow-spatial: 1ms linear;
      --md-sys-motion-standard-fast-spatial: 1ms linear;
      --md-sys-motion-standard-default-spatial: 1ms linear;
      --md-sys-motion-standard-slow-spatial: 1ms linear;
      --md-sys-motion-fast-effects: 1ms linear;
      --md-sys-motion-default-effects: 1ms linear;
      --md-sys-motion-slow-effects: 1ms linear;
      /* Components that need duration/easing as separate WAAPI/CSS inputs
         must reduce too. Keeping only the shorthand overrides here left
         those consumers animating at full spring duration. */
      --md-sys-motion-expressive-fast-spatial-duration: 1ms;
      --md-sys-motion-expressive-fast-spatial-easing: linear;
      --md-sys-motion-expressive-default-spatial-duration: 1ms;
      --md-sys-motion-expressive-default-spatial-easing: linear;
      --md-sys-motion-expressive-slow-spatial-duration: 1ms;
      --md-sys-motion-expressive-slow-spatial-easing: linear;
      --md-sys-motion-standard-fast-spatial-duration: 1ms;
      --md-sys-motion-standard-fast-spatial-easing: linear;
      --md-sys-motion-standard-default-spatial-duration: 1ms;
      --md-sys-motion-standard-default-spatial-easing: linear;
      --md-sys-motion-standard-slow-spatial-duration: 1ms;
      --md-sys-motion-standard-slow-spatial-easing: linear;
      --md-sys-motion-fast-effects-duration: 1ms;
      --md-sys-motion-fast-effects-easing: linear;
      --md-sys-motion-default-effects-duration: 1ms;
      --md-sys-motion-default-effects-easing: linear;
      --md-sys-motion-slow-effects-duration: 1ms;
      --md-sys-motion-slow-effects-easing: linear;
    }
  }
`;

/** Runtime spring sampler for canvas/SVG animation (e.g. the wavy thermostat).
 *  Returns normalized position 0..1 at time t (seconds) for a unit step,
 *  mass=1, given stiffness k and damping ratio zeta. */
export function springAt(t, k = 560, zeta = 0.56) {
  const wn = Math.sqrt(k);
  if (zeta < 1) {
    const wd = wn * Math.sqrt(1 - zeta * zeta);
    return 1 - Math.exp(-zeta * wn * t) * (Math.cos(wd * t) + (zeta / Math.sqrt(1 - zeta * zeta)) * Math.sin(wd * t));
  }
  return 1 - Math.exp(-wn * t) * (1 + wn * t);
}

/** True when the user asked the OS for less motion (JS animations and timers check this). */
export const reducedMotion = () => !!globalThis.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;

/** WAAPI timing for a MOTION token, collapsed to 1 ms under reduced motion. */
export function motionTiming(name, extra = {}) {
  const m = MOTION[name];
  return reducedMotion()
    ? { duration: 1, easing: "linear", ...extra }
    : { duration: m.ms, easing: m.easing, ...extra };
}

/** The place on a cubic curve at time `x`, from 0 to 1. */
function curveAt([x1, y1, x2, y2], x) {
  const at = (a, b, t) => 3 * a * t * (1 - t) ** 2 + 3 * b * t * t * (1 - t) + t ** 3;
  let low = 0;
  let high = 1;
  for (let i = 0; i < 24; i++) {
    const mid = (low + high) / 2;
    if (at(x1, x2, mid) < x) low = mid;
    else high = mid;
  }
  return at(y1, y2, (low + high) / 2);
}

/** The easing of a token as numbers at equal times, for WAAPI keyframes.
 *  Older Android WebViews reject linear() as a WAAPI easing. */
export function springSamples(name) {
  const { easing } = MOTION[name];
  const numbers = easing.slice(easing.indexOf("(") + 1, -1).split(",").map(Number);
  return easing.startsWith("linear") ? numbers : Array.from({ length: 31 }, (_, i) => curveAt(numbers, i / 30));
}
