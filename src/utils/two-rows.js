import { css, html } from "lit";

/** How many buttons go in the first row: 0 when all fit in one row, else the
 *  number that makes the widest row as narrow as possible. */
export function firstRow(widths, available, gap = 2) {
  const row = (part) => part.reduce((sum, w) => sum + w, 0) + gap * (part.length - 1);
  if (widths.length < 2 || row(widths) <= available + 0.5) return 0;
  const widest = (k) => Math.max(row(widths.slice(0, k)), row(widths.slice(k)));
  let best = Math.ceil(widths.length / 2);
  for (let k = 1; k < widths.length; k++) if (widest(k) < widest(best) - 0.5) best = k;
  return best;
}

/** Per corner of button `i`, clockwise from the top at the start: true when it is a
 *  corner of the whole group. `first`: see firstRow. */
export function outerCorners(i, n, first) {
  const last = n - 1;
  return [i === 0, i === (first ? first - 1 : last), i === last, i === first];
}

/**
 * Puts a connected group that does not fit in two rows. The host renders `sizer(labels)`
 * next to the group: an invisible row with the labels at their own width. So the
 * measured widths do not depend on the number of rows, and there is no loop. An
 * observer reports before the first paint, so there is no jump.
 */
export class TwoRowsController {
  first = 0;

  constructor(host) {
    this.host = host;
    host.addController(this);
  }

  hostUpdated() {
    const row = this.host.renderRoot?.querySelector?.(".sizer");
    const parts = row ? [row, ...row.children] : [];
    if (parts.length === (this._parts?.length ?? 0) && parts.every((el, i) => el === this._parts[i])) return;
    this.observer ??= new ResizeObserver((entries) => this._measure(entries));
    this.observer.disconnect();
    this._parts = parts;
    this._widths = new Map();
    for (const el of parts) this.observer.observe(el);
  }

  hostDisconnected() {
    this.observer?.disconnect();
    this._parts = null;
  }

  hostConnected() {
    if (this.host.hasUpdated) this.host.requestUpdate();
  }

  _measure(entries) {
    for (const { target, borderBoxSize } of entries) this._widths.set(target, borderBoxSize[0].inlineSize);
    const [available, ...widths] = this._parts.map((el) => this._widths.get(el) ?? 0);
    if (!available) return; // not visible
    const first = firstRow(widths, available);
    if (first === this.first) return;
    this.first = first;
    this.host.requestUpdate();
  }
}

export const sizer = (buttons) => html`<div class="sizer" aria-hidden="true">${buttons}</div>`;

/** Between the last button of the first row and the first one of the second row. */
export const rowBreak = html`<i class="row-break" aria-hidden="true"></i>`;

export const twoRowsStyles = css`
  .sizer {
    display: flex;
    height: 0;
    overflow: hidden;
    visibility: hidden;
  }

  .sizer.sizer > * {
    flex: none;
  }

  /* The double class wins over the styles of the buttons. An empty line between two gaps of 1px: 2px between the rows. */
  .two-rows.two-rows {
    flex-wrap: wrap;
    row-gap: 1px;
  }

  .row-break {
    flex: 0 0 100%;
    height: 0;
  }
`;
