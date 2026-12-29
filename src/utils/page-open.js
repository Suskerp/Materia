/** Away longer than this and coming back counts as opening the page again. */
export const AWAY_MS = 60000;
/** Home Assistant reconnects first when the app returns; states before that are old. */
const RECONNECT_MS = 1000;

/**
 * Calls `opened(back)` each time the page the host is on opens: when the host
 * is connected, and (back = true) when the browser or app shows it again after
 * more than a minute in the background.
 */
export class PageOpenController {
  constructor(host, opened) {
    this._opened = opened;
    this._onVisibility = () => {
      if (document.hidden) {
        this._hiddenAt = Date.now();
        clearTimeout(this._timer);
      } else if (this._hiddenAt && Date.now() - this._hiddenAt > AWAY_MS) {
        this._timer = setTimeout(() => this._opened(true), RECONNECT_MS);
      }
    };
    host.addController(this);
  }

  hostConnected() {
    this._hiddenAt = document.hidden ? Date.now() : 0;
    document.addEventListener("visibilitychange", this._onVisibility);
    this._opened(false);
  }

  hostDisconnected() {
    clearTimeout(this._timer);
    document.removeEventListener("visibilitychange", this._onVisibility);
  }
}

/** How far a rail must scroll to centre `item` (both {left, right}), 0 when it is already in view. */
export function revealDelta(item, rail) {
  if (item.left >= rail.left && item.right <= rail.right) return 0;
  return (item.left + item.right) / 2 - (rail.left + rail.right) / 2;
}
