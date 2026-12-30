/**
 * The M3 Expressive wavy circular progress indicator, as geometry only
 * (docs/M3_EXPRESSIVE.md §8.7): 48 across, 4 thick, a 4 gap between the active
 * part and the track, amplitude 1.6, wavelength about 15.
 *
 * The wave travels in CSS, without a script per frame: the path is a closed
 * wavy circle measured as 360 units, so turning it by one wave while its dash
 * moves back by the same amount shows the same stretch with a moving wave.
 */
const SIZE = 48;
const STROKE = 4;
const AMPLITUDE = 1.6;
const RADIUS = SIZE / 2 - STROKE / 2 - AMPLITUDE;
/** A whole number of waves, so the circle closes: 2π × 20.4 / 15 ≈ 9. */
const WAVES = 9;
/** Degrees one wave takes: how far the ring turns before it repeats. */
export const WAVE_DEGREES = 360 / WAVES;
/** The gap plus both round caps, in degrees. */
const GAP = ((4 + STROKE) / RADIUS) * (180 / Math.PI);
const STEPS = 180;

/** 0..1 from a number, a numeric string ("24", "24 %"), or null when it is no number. */
export function progressValue(raw) {
  if (raw === null || raw === undefined || typeof raw === "boolean") return null;
  const text = String(raw).trim().replace(/\s*%$/, "");
  if (text === "" || !Number.isFinite(Number(text))) return null;
  return Math.min(1, Math.max(0, Number(text) / 100));
}

/** Flat below 10 % (less than one wave), full from 15 % to 95 %, flat again at the end. */
export function waveAmplitude(p) {
  const ramp = (x) => Math.min(1, Math.max(0, x));
  return AMPLITUDE * ramp((p - 0.1) / 0.05) * ramp((1 - p) / 0.05);
}

/** A closed circle from twelve o'clock, clockwise, with the wave on it. */
export function ringPath(amplitude) {
  const c = SIZE / 2;
  const points = [];
  for (let i = 0; i < STEPS; i++) {
    const a = (i / STEPS) * 2 * Math.PI;
    const r = RADIUS + amplitude * Math.sin(WAVES * a);
    points.push(`${(c + r * Math.sin(a)).toFixed(2)} ${(c - r * Math.cos(a)).toFixed(2)}`);
  }
  return `M${points.join("L")}Z`;
}

/**
 * How long the ring takes to reach a new value, in ms, or null for the normal
 * transition. Sources report in steps (1 % every few seconds), so a small step
 * forward is spread over the time the last one took: the ring keeps moving
 * instead of stepping and waiting. A little longer, as reports are not regular.
 */
export function glideTime(from, to, sinceLast) {
  const step = to - from;
  if (!(step > 0 && step <= 0.05) || !(sinceLast > 0)) return null;
  return Math.round(Math.min(60_000, Math.max(500, sinceLast * 1.25)));
}

/** Everything the template needs for progress p (0..1). */
export function progressRing(p) {
  const active = p * 360;
  const rest = 360 - active - 2 * GAP;
  const amplitude = waveAmplitude(p);
  return {
    path: ringPath(amplitude),
    circle: ringPath(0),
    waving: amplitude > 0,
    // A full ring has no ends, so no gap either.
    active: p >= 1 ? "360 0" : `${active.toFixed(2)} ${(360 - active).toFixed(2)}`,
    track: rest > 0 ? { dash: `${rest.toFixed(2)} ${(360 - rest).toFixed(2)}`, offset: (-(active + GAP)).toFixed(2) } : null,
  };
}
