/**
 * One day as a vertical time line. Each part, a period or free time, gets its height from flex:
 * it grows with its length and keeps a minimum. So a whole day fits, and a period of 20 minutes
 * is still large enough for a long press. The time at the start of each part stands beside it, in place of a scale.
 */
import { html, nothing } from "lit";
import { repeat } from "lit/directives/repeat.js";
import { DAY, STEP, freeTime, newPeriod } from "./week.js";
import { hhmm } from "./view-model.js";

/** The hours that the scale names in long free time, when no other time is near. */
const HOURS = [360, 720, 1080];
const NEAR = 90;
export const hoursIn = ({ from, to }) => HOURS.filter((h) => h - from >= NEAR && to - h >= NEAR);

/** Whether the now line is so near the top of a part that the text must go to the bottom. */
const below = (part, now) => pct(part, now) < 50 && now - part.from < 130;

const pct = (part, at) => ((at - part.from) / (part.to - part.from || 1)) * 100;

/**
 * `host` is the card, with `_periodLook(period)`, `_restAt(day, minute)` and its handlers.
 * `now` is the minute of the day, or null on another day. `chosen` is the period in the editor.
 */
export function renderDay(host, { periods, day, now, chosen, drag, ready, silent }) {
  const parts = freeTime(periods).flatMap((gap, i) => [
    { ...gap, key: `f${i}` },
    ...(periods[i] ? [{ from: periods[i].top, to: periods[i].bottom, period: periods[i], key: `p${i}` }] : []),
  ]);
  const shown = parts.filter((part) => part.to > part.from);
  const heights = drag ? drag.heights(shown) : null;
  return html`<div class="day ${drag ? "dragging" : ""}" @pointerdown=${(e) => host._dayDown(e)}>
    ${repeat(shown, (part) => part.key, (part, i) => {
      const { period } = part;
      const inside = now != null && part.from <= now && now < part.to;
      const style = heights ? `flex:none;min-height:0;height:${heights[i]}px` : `flex-grow:${part.to - part.from}`;
      const held = drag && period === chosen;
      return html`<div class="part ${period ? "has-period" : ""} ${inside ? "has-now" : ""}" style=${style} data-from=${part.from} data-to=${part.to}>
        <span class="time ${held && drag.edge !== "end" ? "live" : ""} ${held || (drag && shown[i - 1]?.period === chosen && drag.edge !== "start") ? "live" : ""}">${hhmm(part.from)}</span>
        ${period ? renderPeriod(host, period, { running: held ? drag.running : inside && !silent, chosen: period === chosen, held, silent, low: held ? drag.low : inside && below(part, now) }) : renderFree(host, part, day, ready && !silent, inside && below(part, now))}
        ${period ? nothing : hoursIn(part).map((h) => html`<span class="time hour" style="top:${pct(part, h)}%" aria-hidden="true">${hhmm(h)}</span>`)}
        ${inside ? html`<span class="now ${silent ? "muted" : period ? "on-period" : ""}" style="top:${pct(part, now)}%"></span>` : nothing}
      </div>`;
    })}
    <span class="time last">${hhmm(DAY)}</span>
  </div>`;
}

function renderPeriod(host, period, { running, chosen, held, low, silent }) {
  const { theme, content, name, note } = host._periodLook(period);
  return html`<button
      class="period theme-${theme} ${running ? "running" : ""} ${chosen ? "chosen" : ""} ${held ? "lifted" : ""} ${low ? "low" : ""} ${period.over ? "over" : ""} ${period.tail ? "tail" : ""}"
      aria-label=${name} aria-pressed=${chosen ? "true" : "false"} .period=${period}
      @click=${(e) => host._tapPeriod(period, e.currentTarget)}>
      <span class="content">${content}</span>${note ? html`<span class="note">${note}<ha-icon icon=${period.over ? "mdi:arrow-down" : "mdi:arrow-up"} aria-hidden="true"></ha-icon></span>` : nothing}
    </button>
    ${period.tail || silent ? nothing : html`<span class="grip start theme-${theme} ${running ? "running" : ""}" .period=${period} @click=${() => host._tapPeriod(period)}><i></i></span>`}
    ${period.over || silent ? nothing : html`<span class="grip end theme-${theme} ${running ? "running" : ""}" .period=${period} @click=${() => host._tapPeriod(period)}><i></i></span>`}`;
}

function renderFree(host, part, day, ready, low) {
  const empty = part.from === 0 && part.to === DAY;
  return html`<button class="free ${low ? "low" : ""}" ?disabled=${!ready} aria-label=${host._label("add_between", { from: hhmm(part.from), to: hhmm(part.to) })}
    @click=${(e) => host._tapFree(part, e)}>
    <span class="content">${host._restAt(day, part.from)}</span>${!ready ? nothing : empty ? html`<span class="add"><ha-icon icon="mdi:plus" aria-hidden="true"></ha-icon>${host._label("add_period")}</span>` : html`<ha-icon icon="mdi:plus" aria-hidden="true"></ha-icon>`}
  </button>`;
}

/**
 * The periods of a day as the segments of a small bar of `height` px. Each segment is at least
 * 2 px high, with 2 px between two of them, so that many short periods stay apart. Only when they
 * do not fit, all of them become one segment.
 */
export function miniSegments(periods, height) {
  const MIN = 2, px = (minute) => Math.round((minute / DAY) * height);
  const list = periods.map((period) => ({ period, top: px(period.top), size: Math.max(MIN, px(period.bottom) - px(period.top)) }));
  if (!list.length) return list;
  if (list.length * 2 * MIN - MIN > height) {
    const top = list[0].top, end = Math.max(top + MIN, px(periods.at(-1).bottom));
    return [{ period: periods[0], top, size: end - top }];
  }
  const used = () => list.reduce((sum, s) => sum + s.size + MIN, -MIN);
  while (used() > height) list.reduce((a, b) => (b.size > a.size ? b : a)).size -= 1;
  list.forEach((s, i) => { if (i) s.top = Math.max(s.top, list[i - 1].top + list[i - 1].size + MIN); });
  for (let i = list.length - 1, limit = height; i >= 0; i--) {
    list[i].top = Math.min(list[i].top, limit - list[i].size);
    limit = list[i].top - MIN;
  }
  return list;
}

/** The new period for a tap on free time. With the keyboard there is no place. */
export function tappedPeriod(part, event) {
  const box = event.currentTarget?.getBoundingClientRect?.();
  const place = event.detail && box?.height ? (event.clientY - box.top) / box.height : null;
  return newPeriod(part, place == null ? null : part.from + place * (part.to - part.from));
}

/**
 * The day as it was when the drag started. Other periods do not move during a drag, so the
 * places of all times are kept from that moment.
 */
export class HeldDay {
  constructor(track, { period, edge, y, limits }) {
    const top = track.querySelector(".part").getBoundingClientRect().top;
    this.points = [];
    for (const part of track.querySelectorAll(".part")) {
      const box = part.getBoundingClientRect();
      this.points.push([Number(part.dataset.from), box.top - top]);
      this.end = [Number(part.dataset.to), box.bottom - top];
    }
    this.points.push([DAY, this.end[1] + 2]);
    Object.assign(this, { period, edge, limits, y, from: period.top, to: period.bottom, grab: this.minuteAt(this.place(edge === "end" ? period.bottom : period.top)) });
  }

  place(minute) {
    const i = Math.max(1, this.points.findIndex(([m]) => m >= minute));
    const [[a, ya], [b, yb]] = [this.points[i - 1], this.points[i]];
    return ya + ((minute - a) / (b - a || 1)) * (yb - ya);
  }

  minuteAt(place) {
    const at = this.points.findIndex(([, y]) => y >= place);
    const i = at < 0 ? this.points.length - 1 : Math.max(1, at);
    const [[a, ya], [b, yb]] = [this.points[i - 1], this.points[i]];
    return Math.max(0, Math.min(DAY, a + ((place - ya) / (yb - ya || 1)) * (b - a)));
  }

  /** The new times for a pointer at `y`, in steps of 15 minutes. true when they changed. */
  move(y) {
    const { period, edge, limits } = this;
    const at = this.minuteAt(this.place(edge === "end" ? period.bottom : period.top) + y - this.y);
    const step = Math.round(at / STEP) * STEP;
    let from = period.top, to = period.bottom;
    if (edge === "start") from = Math.min(to - STEP, Math.max(limits.from, step));
    else if (edge === "end") to = Math.max(from + STEP, Math.min(limits.to, step));
    else {
      const length = to - from;
      from = Math.min(limits.to - length, Math.max(limits.from, step));
      to = from + length;
    }
    if (from === this.from && to === this.to) return false;
    Object.assign(this, { from, to });
    return true;
  }

  /** The height of each part. A short period keeps its minimum and takes it from the next part. */
  heights(parts) {
    let at = 0;
    return parts.map((part) => {
      const height = Math.max(part.period ? 48 : 0, this.place(part.to) - at - 2);
      at += height + 2;
      return Math.round(height * 10) / 10;
    });
  }
}
