/**
 * Keeps the page still while a sheet or a dialog is open.
 *
 * - `overflow: hidden` on the root stops scrolling by:
 *   - the wheel
 *   - the keys
 *   - most touches
 * - Safari on a phone can still scroll the page with a touch on a part that does not scroll.
 *   So the lock stops a touch there, and only there.
 */
const locks = new Set();
let before = null;

/** Whether a touch in `path` belongs to a part that scrolls, or to a field. */
function moves(path) {
  for (const el of path) {
    if (el === document.body || el === document.documentElement) return false;
    if (!(el instanceof Element)) continue;
    if (el.matches("input, textarea, select")) return true;
    const high = el.scrollHeight > el.clientHeight;
    const wide = el.scrollWidth > el.clientWidth;
    if (!high && !wide) continue;
    const { overflowX, overflowY } = getComputedStyle(el);
    if ((high && /auto|scroll/.test(overflowY)) || (wide && /auto|scroll/.test(overflowX))) return true;
  }
  return false;
}

let free = true;
const start = (e) => (free = e.touches.length > 1 || moves(e.composedPath()));
const move = (e) => {
  if (!free && e.cancelable) e.preventDefault();
};

/** Keeps the page still for `owner`, until `unlockScroll` with the same owner. */
export function lockScroll(owner) {
  if (!locks.size) {
    const root = document.documentElement;
    before = { overflow: root.style.overflow, scrollbarGutter: root.style.scrollbarGutter };
    // A scrollbar that takes space keeps it, so the page does not shift.
    if (innerWidth > root.clientWidth) root.style.scrollbarGutter = "stable";
    root.style.overflow = "hidden";
    document.addEventListener("touchstart", start, { passive: true, capture: true });
    document.addEventListener("touchmove", move, { passive: false, capture: true });
  }
  locks.add(owner);
}

export function unlockScroll(owner) {
  if (!locks.delete(owner) || locks.size) return;
  Object.assign(document.documentElement.style, before);
  document.removeEventListener("touchstart", start, { capture: true });
  document.removeEventListener("touchmove", move, { capture: true });
}
