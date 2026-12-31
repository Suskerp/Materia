import { LitElement, html, svg, nothing } from "lit";
import { ActionMixin } from "../../utils/action-handler.js";
import { styles } from "./styles.js";
import { isLive, isMediaOff, mediaControls, mediaAttr } from "../../utils/media.js";
import { attributeMapOf } from "../../utils/media-attributes.js";
import { t } from "../../utils/i18n.js";
import { loadEditors } from "../../utils/load-editors.js";
import { OnScreenController } from "../../utils/on-screen.js";

const H = 28;
const MID = 14;
const AMP = 2; // center-to-peak amplitude (kept low / flat per M3 spec)
const WL = 32; // wavelength (must match the CSS mp-flow keyframe translateX)
const STEP = 2;
// variant: player — the expressive player's wave (tuned prototype): a little
// taller and longer, flat while paused, with a 6 px gap either side of the handle.
const P_AMP = 3;
const P_WL = 36;
const P_GAP = 6;

let _uid = 0;

class MateriaMediaProgress extends ActionMixin(LitElement) {
  static properties = {
    hass: { attribute: false },
    config: { state: true },
    _w: { state: true },
    _resolvedColor: { state: true },
  };

  static styles = styles;

  static async getConfigElement() {
    await loadEditors();
    return document.createElement("materia-media-progress-editor");
  }

  static getStubConfig(hass) {
    const entity = Object.keys(hass?.states || {}).find((e) => e.startsWith("media_player.")) || "";
    return { entity };
  }

  setConfig(config) {
    if (!config.entity) throw new Error("entity is required");
    this.config = config;
    this._cid ??= `mp-clip-${++_uid}`;
  }

  _attributeMap() {
    return attributeMapOf(this);
  }

  // Back on screen, request an update: it sets the position again and starts
  // the loop if the media plays.
  _screen = new OnScreenController(this, (visible) => (visible ? this.requestUpdate() : this._stopLoop()));

  connectedCallback() {
    super.connectedCallback();
    // firstUpdated creates the observer on first mount. On HA view edits the
    // same element may be detached and reattached; firstUpdated will not run a
    // second time, so explicitly resume observing the existing bar here.
    this._observeBar();
  }

  /* ---- live position ---- */
  _position() {
    const s = this.hass?.states[this.config.entity];
    if (!s) return { pos: 0, dur: 0, playing: false, live: false };
    const dur = Number(s.attributes.media_duration) || 0;
    let pos = Number(s.attributes.media_position) || 0;
    const playing = s.state === "playing";
    const updated = s.attributes.media_position_updated_at;

    // Track identity, used both by the live-stream latch below and to guard
    // the elapsed-time math above it. Some players advance media_position to
    // 0 for the new track without bumping media_position_updated_at in the
    // same push — that timestamp is still the PREVIOUS track's, so adding
    // "now minus updated" on top of the fresh position re-adds the old
    // track's elapsed time and the bar never resets. Anchor elapsed-since to
    // whichever is newer: the attribute's timestamp, or the moment we first
    // saw this key ourselves — so a stale timestamp can never look further
    // back than the track change we already detected.
    const key = `${this.config.entity}|${s.attributes.media_content_id ?? s.attributes.media_title ?? ""}`;
    // Only a track change seen while the card was open anchors: on a (re)load
    // the attribute's timestamp is all we have, and anchoring to "now" made the
    // bar start over from the position HA last stored on every page load.
    if (key !== this._latchKey) this._trackAnchorAt = this._latchKey === undefined ? null : Date.now();
    if (playing && updated) {
      const since = Math.max(new Date(updated).getTime(), this._trackAnchorAt ?? 0);
      pos += Math.max(0, Date.now() - since) / 1000;
    }

    // Live-stream latch: radio reports a short, rolling media_duration that
    // resets — letting the fill sweep to the end then snap back (a visible
    // hitch). Once a still-playing stream runs past its duration, treat it as
    // live and keep the bar full + flowing instead of sawtoothing.
    if (key !== this._latchKey) {
      this._latchKey = key;
      this._live = false;
    }
    if (!playing) this._live = false;
    else if (dur > 0 && pos >= dur - 0.25) this._live = true;

    // Some radio integrations never publish a duration long enough for the
    // rolling-end heuristic above to observe. `live` is the explicit, generic
    // escape hatch: show an ongoing stream as a full flowing track with an
    // infinite target instead of an empty bar. Explicit live mode deliberately
    // outranks the entity state: Music Assistant can report `idle` while an
    // external receiver continues playing its NET/radio stream.
    // A player that states `live` itself (the Arcam template player does) is
    // taken at its word: the rolling-end guess would otherwise latch on a
    // stale position (TV) or at a track end, hiding the track and blocking seek.
    const attrs = this._attributeMap();
    const stated = typeof attrs.live_state === "boolean" || mediaAttr(s, "live", attrs) != null;
    const live =
      this.config.live === true ||
      (stated ? isLive(s, attrs) : (playing && this._live) || (this._player && isLive(s, attrs)));

    // Optimistic seek: continue from where the drag ended until the player's own
    // position agrees (within 3 s) or 5 s have passed.
    const seek = this._pendingSeek;
    if (seek) {
      const target = seek.pos + (playing ? (Date.now() - seek.at) / 1000 : 0);
      if (Date.now() > seek.until || Math.abs(pos - target) < 3) this._pendingSeek = null;
      else pos = target;
    }

    if (dur) pos = Math.min(pos, dur);
    return { pos: Math.max(0, pos), dur, playing, live };
  }

  _fmt(sec) {
    sec = Math.max(0, Math.round(sec));
    const h = Math.floor(sec / 3600);
    const m = Math.floor((sec % 3600) / 60);
    const s = sec % 60;
    const pad = (n) => String(n).padStart(2, "0");
    return h > 0 ? `${h}:${pad(m)}:${pad(s)}` : `${m}:${pad(s)}`;
  }

  get _player() {
    return this.config?.variant === "player";
  }

  /** Sine wave path between two x positions (px). */
  _wavePath(fromX, toX, amp = AMP, wl = WL) {
    let d = "";
    for (let x = fromX; x <= toX; x += STEP) {
      const y = MID - amp * Math.sin((2 * Math.PI * x) / wl);
      d += `${d ? " L" : "M"} ${x.toFixed(1)} ${y.toFixed(1)}`;
    }
    return d || "M 0 14";
  }

  firstUpdated() {
    this._observeBar();
  }

  _observeBar() {
    const bar = this.shadowRoot?.querySelector(".bar");
    if (!bar) return;
    this._w = bar.clientWidth;
    if (!this._ro) {
      this._ro = new ResizeObserver((entries) => {
        // clientWidth, as _barWidth() reads: two measures that differ by padding
        // would keep overriding each other and redraw every frame.
        const w = entries[0].target.clientWidth;
        if (w === this._w) return;
        this._w = w;
        // The wave path, track end and stop dot are drawn for this width:
        // redraw. (First measured while hidden or before the layout settled,
        // they would otherwise keep that size.)
        this.requestUpdate();
      });
    }
    this._ro.disconnect();
    this._ro.observe(bar);
  }

  updated() {
    // Cache the few nodes the rAF loop mutates so it never has to touch Lit.
    const root = this.shadowRoot;
    this._clipRect = root?.querySelector("clipPath rect");
    this._thumbEl = root?.querySelector(this._player ? ".handle" : ".thumb");
    this._trackEl = root?.querySelector(".track");
    this._posEl = root?.querySelector(".time");
    // The player variant renders no bar while off / unseekable; observe the
    // bar whenever a new one appears, not only on first render.
    const bar = root?.querySelector(".bar");
    if (bar && bar !== this._observedBar) {
      this._observedBar = bar;
      this._observeBar();
    }

    const { playing, live } = this._position();
    // The rAF loop exists only to advance the played position smoothly. When
    // the position is frozen (live stream latched at its rolling end), there's
    // nothing to advance. Stop it; CSS keeps the wave moving on its own.
    if (playing && !live) this._startLoop();
    else this._stopLoop();
    if (this.hass) this._resolveField("color", "_resolvedColor");
  }

  /**
   * Smoothly advance the played position with rAF while playing. Crucially this
   * mutates only the changing attributes directly on the cached DOM nodes — it
   * does NOT call requestUpdate(). Running Lit's full re-render lifecycle 60×/sec
   * on the main thread starves the (main-thread) SVG wave animation and makes it
   * hitch; direct attribute writes are cheap and leave the animation untouched.
   */
  _startLoop() {
    if (this._raf || !this._screen.visible) return;
    const step = () => {
      this._raf = requestAnimationFrame(step);
      this._tickDom();
    };
    this._raf = requestAnimationFrame(step);
  }

  /** Writes the time only when the text changes. The loop runs on every frame,
   *  but the text changes once a second. */
  _writeTime(pos) {
    const text = this._fmt(pos);
    if (this._posEl && this._posEl.textContent !== text) this._posEl.textContent = text;
  }

  _tickDom() {
    if (this._player) {
      this._tickPlayer();
      return;
    }
    const { pos, dur, live } = this._position();
    const w = this._w || 300;
    const frac = live ? 1 : dur > 0 ? Math.min(1, pos / dur) : 0;
    const playedX = frac * w;
    if (this._clipRect) this._clipRect.setAttribute("width", Math.max(0, playedX));
    if (this._thumbEl) this._thumbEl.setAttribute("x", playedX - 2);
    if (this._trackEl) this._trackEl.setAttribute("x1", playedX);
    this._writeTime(pos);
    // Position just reached the rolling end of a live stream — freeze and let
    // CSS carry the wave alone (no more per-frame work).
    if (live) this._stopLoop();
  }

  _stopLoop() {
    if (this._raf) cancelAnimationFrame(this._raf);
    this._raf = null;
  }

  /**
   * Full-width wave path, memoized by width (only regenerated on resize).
   * Extends one wavelength past BOTH edges: the CSS flow animation translates
   * the path left by WL, so without the extra wavelength on the right the end
   * of the bar would briefly go undrawn each cycle (a flicker/hitch that's only
   * visible once progress reaches the end and the clip no longer hides it).
   */
  _fullWave(w) {
    if (this._waveW !== w) {
      this._waveW = w;
      this._wavePathCache = this._wavePath(-WL, w + WL);
    }
    return this._wavePathCache;
  }

  /* ---- variant: player ------------------------------------------------- */

  /**
   * The bar's real width. The ResizeObserver can miss the final size (a card
   * first laid out hidden or tiny), which drew everything at a few px: only a
   * dot of wave, no track, no stop. Read it directly, it's one cheap property.
   */
  _barWidth() {
    const live = this._observedBar?.clientWidth;
    if (live && live !== this._w) {
      this._w = live;
      this.requestUpdate(); // the wave path and track end are drawn for a width
    }
    return this._w || 300;
  }

  /** Played x of the player variant (the drag position while seeking). */
  _playerX() {
    const { pos, dur, live } = this._position();
    const w = this._barWidth();
    const at = this._dragPos ?? pos;
    const frac = live ? 1 : dur > 0 ? Math.max(0, Math.min(1, at / dur)) : 0;
    return { x: 2 + frac * (w - 4), w, pos: at, dur, live };
  }

  _tickPlayer() {
    const { x, w, pos, live } = this._playerX();
    if (this._clipRect) this._clipRect.setAttribute("width", Math.max(0, live ? w : x - P_GAP));
    if (this._trackEl) {
      this._trackEl.setAttribute("x1", x + P_GAP);
      this._trackEl.setAttribute("visibility", x + P_GAP < w - 2 ? "visible" : "hidden");
    }
    if (this._thumbEl) {
      this._thumbEl.setAttribute("x1", x);
      this._thumbEl.setAttribute("x2", x);
    }
    this._writeTime(pos);
    if (live) this._stopLoop();
  }

  get _canSeek() {
    const s = this.hass?.states[this.config.entity];
    if (this.config.seekable === false) return false;
    // Kept for a moment through the gap in controls while a track changes,
    // so the bar doesn't vanish and resize the card.
    if (mediaControls(s, this._attributeMap()).includes("seek")) {
      this._seekSeenAt = Date.now();
      return true;
    }
    return !isMediaOff(s) && Date.now() - (this._seekSeenAt ?? 0) < 4000;
  }

  _seekAt(ev) {
    const rect = this.shadowRoot.querySelector(".bar").getBoundingClientRect();
    const { dur } = this._position();
    return Math.max(0, Math.min(1, (ev.clientX - rect.left) / rect.width)) * dur;
  }

  _dragStart(ev) {
    const { dur, live } = this._position();
    if (!this._canSeek || live || !dur) return;
    ev.currentTarget.setPointerCapture(ev.pointerId);
    this._dragPos = this._seekAt(ev);
    this._tickPlayer();
  }

  _dragMove(ev) {
    if (this._dragPos == null) return;
    this._dragPos = this._seekAt(ev);
    this._tickPlayer();
  }

  /** Home Assistant refused the new position: show the real position again. */
  _onRefused() {
    this._pendingSeek = null;
    this.requestUpdate();
  }

  _dragEnd() {
    if (this._dragPos == null) return;
    const seek = Math.round(this._dragPos);
    this._dragPos = null;
    this._pendingSeek = { pos: seek, at: Date.now(), until: Date.now() + 5000 };
    this._callService("media_player", "media_seek", { entity_id: this.config.entity, seek_position: seek });
  }

  _renderPlayer(stateObj) {
    const { pos, dur, playing, live } = this._position();
    const seek = this._canSeek;
    if (isMediaOff(stateObj) || (!seek && !live)) return html``;
    const { x, w } = this._playerX();
    // Paused: the wave lies flat (and stops flowing).
    const amp = playing ? P_AMP : 0;
    const key = `${w}|${amp}`;
    if (this._pWaveKey !== key) {
      this._pWaveKey = key;
      this._pWave = this._wavePath(-P_WL, w + P_WL, amp, P_WL);
    }
    const showTimes = this.config.show_times !== false && !live;
    const color = this._resolvedColor || this.config.color;
    return html`
      <ha-card>
        <div class="wrap player ${seek && !live ? "seekable" : ""}" style=${color ? `--mp-color:${color};` : ""}>
          <div
            class="bar"
            @pointerdown=${this._dragStart}
            @pointermove=${this._dragMove}
            @pointerup=${this._dragEnd}
            @pointercancel=${this._dragEnd}
          >
            <svg width="100%" height=${H}>
              <defs>
                <clipPath id=${this._cid}>
                  <rect x="0" y="0" width=${Math.max(0, live ? w : x - P_GAP)} height=${H}></rect>
                </clipPath>
              </defs>
              ${live
                ? nothing
                : svg`<line class="track" x1=${x + P_GAP} y1=${MID} x2=${w - 2} y2=${MID}></line>`}
              <g clip-path="url(#${this._cid})">
                <path class="wave p-wave ${playing ? "playing" : ""}" d=${this._pWave}></path>
              </g>
              ${live
                ? nothing
                : svg`<line class="handle" x1=${x} x2=${x} y1=${MID - 12} y2=${MID + 12}></line>
                    <circle class="stop" cx=${w - 2} cy=${MID} r="2"></circle>`}
            </svg>
          </div>
          ${showTimes
            ? html`<div class="times">
                <span class="time" .textContent=${this._fmt(pos)}></span>
                <span class="time" .textContent=${this._fmt(dur)}></span>
              </div>`
            : nothing}
          ${live ? html`<div class="livechip"><i></i>${t("media_live", this.hass)}</div>` : nothing}
        </div>
      </ha-card>
    `;
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this._stopLoop();
    this._ro?.disconnect();
  }

  _seek(ev) {
    const { dur, live } = this._position();
    if (!this._canSeek || live || !dur) return;
    const rect = ev.currentTarget.getBoundingClientRect();
    const frac = Math.max(0, Math.min(1, (ev.clientX - rect.left) / rect.width));
    this._callService("media_player", "media_seek", {
      entity_id: this.config.entity,
      seek_position: frac * dur,
    });
  }

  render() {
    if (!this.hass || !this.config) return html``;
    const stateObj = this.hass.states[this.config.entity];
    if (this._player) return this._renderPlayer(stateObj);
    const unavailable = this._isUnavailable(stateObj);
    const { pos, dur, playing, live } = this._position();
    const w = this._w || 300;
    const frac = live ? 1 : dur > 0 ? Math.min(1, pos / dur) : 0;
    const playedX = frac * w;
    const showTimes = this.config.show_times !== false;
    const color = this._resolvedColor || this.config.color;

    return html`
      <ha-card>
        <div class="wrap ${unavailable ? "unavailable" : ""} ${this._canSeek && !live ? "seekable" : ""}" style=${color ? `--mp-color:${color};` : ""}>
          <div class="bar" @pointerdown=${this._seek}>
            <svg width="100%" height=${H}>
              <defs>
                <clipPath id=${this._cid}>
                  <rect x="0" y="0" width=${Math.max(0, playedX)} height=${H}></rect>
                </clipPath>
              </defs>
              <line class="track" x1=${playedX} y1=${MID} x2=${w} y2=${MID}></line>
              <g clip-path="url(#${this._cid})">
                <path class="wave ${playing || live ? "playing" : ""}" d=${this._fullWave(w)}></path>
              </g>
              <rect class="thumb" x=${playedX - 2} y=${MID - 10} width="4" height="20" rx="2"></rect>
            </svg>
          </div>
          ${showTimes
            ? html`
                <div class="times">
                  <span class="time" .textContent=${this._fmt(pos)}></span>
                  <span class="time" .textContent=${live ? "∞" : this._fmt(dur)}></span>
                </div>
              `
            : nothing}
        </div>
      </ha-card>
    `;
  }

  getCardSize() {
    return 1;
  }
}

customElements.define("materia-media-progress", MateriaMediaProgress);

window.customCards = window.customCards || [];
window.customCards.push({
  type: "materia-media-progress",
  name: "Materia Media Progress",
  description: "Wavy (M3 expressive) media seek bar with elapsed/duration and tap-to-seek.",
  preview: true,
});
