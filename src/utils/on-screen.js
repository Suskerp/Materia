/** Lit controller for an animation that must stop while nobody can see it.
 *  `onChange(visible)` runs when the element enters or leaves the screen. */
export class OnScreenController {
  constructor(host, onChange) {
    this.visible = true;
    this._host = host;
    this._onChange = onChange;
    host.addController(this);
  }

  hostConnected() {
    if (typeof IntersectionObserver === "undefined") return;
    this._observer ??= new IntersectionObserver((entries) => {
      const visible = entries[entries.length - 1].isIntersecting;
      if (visible === this.visible) return;
      this.visible = visible;
      this._onChange(visible);
    });
    this._observer.observe(this._host);
  }

  hostDisconnected() {
    this._observer?.disconnect();
    this.visible = true;
  }
}
