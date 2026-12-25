import { motionTiming, springSamples } from "./motion.js";

/* Keep an unfolding card in view. A card that opens at the bottom of the
   screen grows out of sight, so the page scrolls along with the fold: only as
   far as the card needs, and never so far that its own header leaves the top. */

const FOLD = "standard-default-spatial"; // the token every fold transitions on
const GAP = 8; // the sections grid's gap, so the card does not sit on the edge
const SETTLE_MS = 100; // the transition starts a frame or two after the update

/** How far to scroll this frame. `startNeed` is what was already out of view
 *  before the fold began: it is spread over the fold instead of jumping. */
export function foldScrollStep({ top, bottom, viewTop, viewBottom, startNeed = 0, progress = 1 }) {
  const need = bottom - viewBottom - Math.max(0, startNeed) * (1 - progress);
  return Math.max(0, Math.min(need, top - viewTop));
}

/** The spring's position at `f` (0..1 of its duration). */
export function springProgress(samples, f) {
  if (f >= 1) return 1;
  const x = Math.max(0, f) * (samples.length - 1);
  const i = Math.floor(x);
  return samples[i] + (samples[i + 1] - samples[i]) * (x - i);
}

const parentOf = (node) => node.assignedSlot || node.parentNode || node.host;

function ancestorsOf(node) {
  const out = [];
  for (let n = node; n; n = parentOf(n)) if (n instanceof Element) out.push(n);
  return out;
}

/** Everything at a point of the screen, topmost first, through shadow roots. */
function stackAt(x, y, root = document, seen = new Set()) {
  return root.elementsFromPoint(x, y).flatMap((el) => {
    if (seen.has(el)) return [];
    seen.add(el);
    return el.shadowRoot ? [...stackAt(x, y, el.shadowRoot, seen), el] : [el];
  });
}

/** The bar fixed over this point (navigation bar, app header), if any. Looks past
 *  other overlays, and skips what the card itself is in (a dialog). */
function barAt(x, y, own) {
  for (const el of stackAt(x, y)) {
    for (const n of ancestorsOf(el)) {
      if (own.includes(n)) break;
      const box = n.getBoundingClientRect();
      if (box.height && box.height < innerHeight / 2 && /fixed|sticky/.test(getComputedStyle(n).position)) return box;
    }
  }
  return null;
}

/**
 * Follow `el` while it unfolds. Call it when the fold opens.
 * Stops when the fold has settled, or as soon as the user scrolls or touches.
 * @returns {() => void} stop following (call it when the fold closes)
 */
export function followFold(el) {
  const own = ancestorsOf(el);
  const root = document.scrollingElement;
  const { left, width, bottom } = el.getBoundingClientRect();
  const x = left + width / 2;
  const page = {
    top: barAt(x, 1, own)?.bottom ?? 0,
    bottom: barAt(x, innerHeight - 2, own)?.top ?? innerHeight,
  };

  // Every scroller around the card, innermost first, then the page. One that is
  // as tall as its content never needs a scroll, so it needs no special case.
  const views = own
    .slice(1)
    .filter((n) => n !== root && n !== document.body && /auto|scroll/.test(getComputedStyle(n).overflowY))
    .concat(root)
    .map((node) => {
      const box = () => (node === root ? page : node.getBoundingClientRect());
      return { node, box, startNeed: bottom + GAP - box().bottom };
    });

  const { duration } = motionTiming(FOLD);
  const samples = springSamples(FOLD);
  const inputs = ["wheel", "touchmove", "pointerdown"];
  let frame = 0;
  let start = null;

  const stop = () => {
    cancelAnimationFrame(frame);
    for (const type of inputs) removeEventListener(type, stop, true);
  };
  const tick = (now) => {
    if (!el.isConnected) return stop();
    start ??= now;
    const progress = springProgress(samples, (now - start) / duration);
    for (const v of views) {
      const card = el.getBoundingClientRect();
      const box = v.box();
      const step = foldScrollStep({
        top: card.top,
        bottom: card.bottom + GAP,
        viewTop: box.top,
        viewBottom: box.bottom,
        startNeed: v.startNeed,
        progress,
      });
      if (step > 0) v.node.scrollTo({ top: v.node.scrollTop + step, behavior: "instant" });
    }
    if (now - start > duration + SETTLE_MS) return stop();
    frame = requestAnimationFrame(tick);
  };
  for (const type of inputs) addEventListener(type, stop, { capture: true, passive: true });
  frame = requestAnimationFrame(tick);
  return stop;
}
