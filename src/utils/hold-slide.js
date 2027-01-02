/** The time in ms before a touch that stays in place is a hold. */
const HOLD = 300;
/** A touch that moves more than this number of px before that is a scroll or a swipe. */
const SLOP = 8;

/**
 * Hold a graph and slide over it, to read its values. A tap, a scroll and a swipe stay as they are.
 * With a mouse, a drag starts it at once.
 *
 *   const slide = new HoldSlide({ start() {}, move(x) {}, end() {} });   // `x`: from 0 to 1
 *   html`<div @pointerdown=${slide.down} @pointermove=${slide.move} @pointerup=${slide.up}
 *     @pointercancel=${slide.up} @touchmove=${slide.touch} @contextmenu=${slide.menu} @click=${slide.click}>`
 */
export class HoldSlide {
  constructor(on) {
    this.on = on;
    this.active = false;
    this.held = false;
  }

  down = (e) => {
    if (e.button || !e.isPrimary) return;
    this.stop();
    this.held = false;
    this.el = e.currentTarget;
    this.from = [e.clientX, e.clientY];
    this.x = e.clientX;
    this.id = e.pointerId;
    this.timer = setTimeout(() => this._begin(), HOLD);
  };

  move = (e) => {
    if (this.timer == null || e.pointerId !== this.id) return;
    this.x = e.clientX;
    if (!this.active && Math.hypot(e.clientX - this.from[0], e.clientY - this.from[1]) > SLOP) {
      if (e.pointerType !== "mouse") return this.stop();
      this._begin();
    }
    if (!this.active) return;
    e.stopPropagation();
    this._read();
  };

  up = () => this.stop();

  /** The page and a carousel around the graph stay still during the slide. */
  touch = {
    passive: false,
    handleEvent: (e) => {
      if (!this.active) return;
      if (e.cancelable) e.preventDefault();
      e.stopPropagation();
    },
  };

  menu = (e) => this.active && e.preventDefault();

  /** The click at the end of a slide is no tap. */
  click = {
    capture: true,
    handleEvent: (e) => {
      if (!this.held) return;
      this.held = false;
      e.stopPropagation();
      e.preventDefault();
    },
  };

  stop() {
    clearTimeout(this.timer);
    this.timer = null;
    if (!this.active) return;
    this.active = false;
    setTimeout(() => (this.held = false), 100);
    this.on.end?.();
  }

  _begin() {
    clearTimeout(this.timer);
    this.active = this.held = true;
    try {
      this.el.setPointerCapture(this.id);
    } catch {
      // The pointer is already gone.
      return this.stop();
    }
    this.on.start?.();
    this._read();
  }

  _read() {
    const { left, width } = this.el.getBoundingClientRect();
    if (width) this.on.move(Math.min(1, Math.max(0, (this.x - left) / width)));
  }
}
