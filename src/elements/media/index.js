import "../shape-morph/index.js";
import { LitElement, html, nothing } from "lit";
import { ActionMixin, BLANK } from "../../utils/action-handler.js";
import { styles } from "./styles.js";
import { powerTransition,
  isLive,
  isMediaOff,
  nowPlayingText,
  sameText as same,
  fitArtSize,
  ART_MAX,
  ART_FIT_MARGIN,
} from "../../utils/media.js";
import { scopeContext } from "../../primitives/sheet.js";
import { attributeMapOf } from "../../utils/media-attributes.js";
import { t } from "../../utils/i18n.js";
import { loadEditors } from "../../utils/load-editors.js";
import { pressKey } from "../../utils/press-key.js";

/** Remembered auto cover sizes (best effort: storage can be unavailable). */
function readArtCache(key) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeArtCache(key, size) {
  try {
    localStorage.setItem(key, String(size));
  } catch {
    /* private mode / quota: just don't remember */
  }
}

class MateriaMedia extends ActionMixin(LitElement) {
  static properties = {
    hass: { attribute: false },
    config: { state: true },
    _resolvedName: { state: true },
    _resolvedSubtitle: { state: true },
    _resolvedImage: { state: true },
  };

  static styles = styles;

  static async getConfigElement() {
    await loadEditors();
    return document.createElement("materia-media-editor");
  }

  static getStubConfig(hass) {
    const entity = Object.keys(hass?.states || {}).find((e) => e.startsWith("media_player.")) || "";
    return { entity };
  }

  setConfig(config) {
    if (!config.entity) throw new Error("entity is required");
    this.config = config;
  }

  updated(changed) {
    this._scheduleMarquee();
    if (changed.has("hass") && this.hass) {
      this._resolveField("name", "_resolvedName");
      this._resolveField("subtitle", "_resolvedSubtitle");
      this._resolveField("image", "_resolvedImage");
      // C-morph: a typographic beat when a NEW track lands, then settle.
      const track = this._stateObj?.attributes?.media_title;
      if (track && this._lastTrack && track !== this._lastTrack) {
        this._beat = true;
        this.requestUpdate();
        clearTimeout(this._beatTimer);
        this._beatTimer = setTimeout(() => {
          this._beat = false;
          this.requestUpdate();
        }, 900);
      }
      this._lastTrack = track;
    }
    this._watchArt();
    this._preloadCover();
  }

  /**
   * A new cover replaces the old one only once it has loaded: a plain swap,
   * with no empty frame in between (and no blur or cross-fade).
   */
  _preloadCover() {
    const image = this._image;
    if (image === this._wantedImage) return;
    this._wantedImage = image;
    if (!image || !this._shownImage) {
      this._shownImage = image;
      return;
    }
    const img = new Image();
    const show = () => {
      if (this._wantedImage !== image) return; // a newer cover arrived meanwhile
      this._shownImage = image;
      this.requestUpdate();
    };
    img.onload = img.onerror = show;
    img.src = image;
  }

  /**
   * A title wider than the card slides to its end, rests, and slides back.
   * Measured after each render and on resize; nothing moves when it fits or
   * when the viewer prefers reduced motion (the CSS keeps the ellipsis then).
   */
  _scheduleMarquee() {
    cancelAnimationFrame(this._marqueeRaf);
    this._marqueeRaf = requestAnimationFrame(() => {
      const box = this.renderRoot?.querySelector(".pl-title.scroll");
      const text = box?.firstElementChild;
      if (!box || !text) return;
      if (this._marqueeBox !== box) {
        this._marqueeRo ??= new ResizeObserver(() => this._scheduleMarquee());
        this._marqueeRo.disconnect();
        this._marqueeRo.observe(box);
        this._marqueeBox = box;
      }
      const over = Math.ceil(text.scrollWidth - box.clientWidth);
      if (over > 2) {
        // ~30 px/s, with a rest at each end built into the keyframes.
        box.style.setProperty("--mq-shift", `-${over}px`);
        box.style.setProperty("--mq-time", `${Math.max(8, over / 30 + 4).toFixed(1)}s`);
        box.classList.add("moving");
      } else {
        box.classList.remove("moving");
      }
    });
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    cancelAnimationFrame(this._marqueeRaf);
    this._marqueeRo?.disconnect();
    this._marqueeBox = null;
    clearTimeout(this._beatTimer);
    clearTimeout(this._fitHold);
    this._fitBound = null;
    this._artRo?.disconnect();
    this._artWatched = null;
    window.removeEventListener("resize", this._onArtResize);
  }

  /* ---- art_size: auto — size the cover by the space really available ---- */

  /** Observe the auto-sized cover; refit on its width changing and on window resize. */
  _watchArt() {
    const art = this.renderRoot?.querySelector(".art.art-auto") ?? null;
    if (art === this._artWatched) return;
    this._artWatched = art;
    this._onArtResize ??= () => this._scheduleFit();
    this._artRo ??= new ResizeObserver(() => this._scheduleFit());
    this._artRo.disconnect();
    window.removeEventListener("resize", this._onArtResize);
    if (!art) {
      this.style.removeProperty("--mm-auto-size");
      return;
    }
    this._artRo.observe(this);
    window.addEventListener("resize", this._onArtResize);
    // Start at the size this player had here last time, so a page load doesn't
    // open on the full-width cover and then visibly shrink it.
    if (this._artPx == null) {
      const cached = Number(readArtCache(this._artCacheKey));
      if (cached > 0) this.style.setProperty("--mm-auto-size", `${cached}px`);
      else this.toggleAttribute("art-pending", true);
      clearTimeout(this._pendingTimer);
      // Never stay hidden: show it after a moment even if it can't be measured yet.
      this._pendingTimer = setTimeout(() => this.removeAttribute("art-pending"), 800);
    }
    this._scheduleFit();
  }

  /** Where the last fitted cover size of this player on this page is remembered. */
  get _artCacheKey() {
    return `materia-art-fit:${location.pathname}:${this.config?.entity ?? ""}`;
  }

  _scheduleFit() {
    cancelAnimationFrame(this._fitRaf);
    this._fitRaf = requestAnimationFrame(() => this._fitArt());
  }

  /**
   * The unit that must fit is the enclosing materia-panel-host (header, art,
   * progress, transport and toolbar together) or this card on its own. Its
   * height is bounded by the nearest ancestor that clips vertically (a swipe
   * card's slide, a scrolling view), else by the viewport — but the viewport
   * only when the unit starts in the upper half of it, i.e. when it is the
   * main content and not a card further down a long column.
   */
  _fitArt(settled = false) {
    const art = this._artWatched;
    if (!art || !this.isConnected) return;
    const width = art.parentElement?.clientWidth ?? 0;
    if (!width) return; // a hidden slide: measure when it is shown
    // art_max, or --materia-art-max from a theme / card-mod, else ART_MAX.
    const cssMax = parseFloat(getComputedStyle(art).getPropertyValue("--materia-art-max"));
    const max = Math.min(width, cssMax > 0 ? cssMax : ART_MAX);
    const unit = scopeContext(this).scope ?? this;
    const current = art.getBoundingClientRect().height;
    const spare = this._spareBelow(unit);
    const size = fitArtSize({ current, max, spare: spare == null ? null : spare - ART_FIT_MARGIN });
    // Hysteresis: shrink whenever it overflows, but grow only for clear room,
    // and not right after a shrink, so it can't settle into a back-and-forth.
    const growing = this._artPx != null && size > this._artPx;
    if (growing && (size - this._artPx < 24 || Date.now() - (this._shrunkAt ?? 0) < 5000)) {
      clearTimeout(this._fitHold);
      this._fitHold = null;
      return;
    }
    if (size === this._artPx) {
      clearTimeout(this._fitHold);
      this._fitHold = null;
      return;
    }
    const apply = () => {
      if (this._artPx != null && size < this._artPx) this._shrunkAt = Date.now();
      const first = this._artPx == null;
      this._artPx = size;
      this.style.setProperty("--mm-auto-size", `${size}px`);
      writeArtCache(this._artCacheKey, size);
      if (first) {
        // The first fit lands without animating; later changes ease.
        clearTimeout(this._pendingTimer);
        this.removeAttribute("art-pending");
        requestAnimationFrame(() => requestAnimationFrame(() => this.toggleAttribute("art-fitted", true)));
      }
    };
    // First fit at once. After that a new size must hold for a moment: a track
    // change briefly empties the titles and controls, and the cover would
    // otherwise jump twice.
    if (this._artPx == null || settled) return apply();
    if (!this._fitHold) this._fitHold = setTimeout(() => {
      this._fitHold = null;
      this._fitArt(true);
    }, 1200);
  }

  /** Room below `unit` in what bounds it (negative = overflow), or null when unbounded. */
  _spareBelow(unit) {
    // The scope's content, not its box: in a fixed slot the scope card is
    // stretched to the slot's height, which would always read as "no room".
    const content = unit.renderRoot?.querySelector?.(".children") ?? unit;
    const rect = content.getBoundingClientRect();
    // Once found, the bounding ancestor is kept: whether it "clips" depends on
    // the cover's own size, so re-deciding every time flipped between two
    // references and made the cover pulse between two sizes.
    const bound = this._fitBound;
    if (bound?.isConnected) {
      const box = bound.getBoundingClientRect();
      const top = rect.top - box.top + bound.scrollTop;
      return bound.clientHeight - (top + rect.height);
    }
    for (let node = unit.parentNode || unit.host; node; node = node.parentNode || node.host) {
      if (!(node instanceof Element) || node === document.body || node === document.documentElement) continue;
      // A sections-view card slot with fixed rows: its height comes from the
      // grid, never from the content, so it is a real bound even when the card
      // fills it exactly (the swipe card inside it then looks content-sized).
      const fixedSlot = node.classList.contains("fit-rows");
      const oy = getComputedStyle(node).overflowY;
      if (oy === "visible" && !fixedSlot) continue;
      const box = node.getBoundingClientRect();
      // Content-sized (nothing clipped, no room either): it follows the card,
      // so it bounds nothing. Shrinking against it would never stop.
      if (!fixedSlot && node.scrollHeight <= node.clientHeight + 1 && box.bottom - rect.bottom < 1) continue;
      const top = rect.top - box.top + node.scrollTop;
      if (top > node.clientHeight / 2) return null;
      this._fitBound = node;
      return node.clientHeight - (top + rect.height);
    }
    const top = rect.top + window.scrollY;
    if (top > window.innerHeight / 2) return null;
    return window.innerHeight - (top + rect.height);
  }

  get _stateObj() {
    return this.hass?.states[this.config.entity];
  }

  _attributeMap() {
    return attributeMapOf(this);
  }

  get _title() {
    if (this.config.name) {
      return this._isTemplate(this.config.name) ? this._resolvedName : this.config.name;
    }
    const a = this._stateObj?.attributes;
    return a?.media_title || a?.friendly_name || "";
  }

  get _subtitle() {
    if (this.config.subtitle) {
      if (this._templatePending("subtitle", "_resolvedSubtitle")) return BLANK;
      return this._isTemplate(this.config.subtitle) ? this._resolvedSubtitle : this.config.subtitle;
    }
    const a = this._stateObj?.attributes;
    return a?.media_artist || a?.media_album_name || "";
  }

  get _image() {
    if (this.config.image) {
      const img = this._isTemplate(this.config.image) ? this._resolvedImage : this.config.image;
      if (img) return img;
    }
    return this._stateObj?.attributes?.entity_picture || this.config.fallback_image || "";
  }

  _tap() {
    // The player variant is a control surface: it does nothing on tap
    // unless a tap_action asks for it. The plain card keeps more-info.
    this._handleAction(this._tapAction);
  }

  get _tapAction() {
    return this.config.tap_action || { action: this.config.variant === "player" ? "none" : "more-info" };
  }

  get _tappable() {
    return this._tapAction.action !== "none";
  }

  _key = pressKey(() => this._tap());

  /**
   * Art size: a number is a px cap (the original behaviour); "auto" shrinks
   * with the viewport height so a phone keeps the header and both button
   * rows on screen; "fill" takes the full width (kiosk cover column).
   */
  _artSize() {
    const size = this.config.art_size ?? (this.config.variant === "player" ? "auto" : null);
    const max = Number(this.config.art_max) > 0 ? `--materia-art-max:${Number(this.config.art_max)}px;` : "";
    if (size === "auto" || size === "fill") return { cls: `art-${size}`, style: max };
    const px = Number(size);
    return { cls: "", style: Number.isFinite(px) && px > 0 ? `--mm-art:${px}px;` : "" };
  }

  /** variant: player — the M3 Expressive now-playing block (art, title row, app chip). */
  _renderPlayer() {
    const s = this._stateObj;
    const a = s?.attributes ?? {};
    const off = isMediaOff(s);
    const image = this._shownImage ?? this._image;
    const size = this._artSize();
    // Live radio sends a station LOGO: white ground, contained, never cropped.
    const attrs = this._attributeMap();
    const logo = this.config.live_logo !== false && isLive(s, attrs);
    // Each distinct value once: a TV app that reports no title arrives as
    // title = app name, and must not be repeated as the app chip.
    const np = nowPlayingText({
      source: a.source,
      app: a.app_name,
      title: a.media_title,
      artist: a.media_artist,
      album: a.media_album_name,
    });
    const transition = powerTransition(s, attrs);
    const title = this.config.name
      ? this._title
      : transition
        ? t(transition === "turning_on" ? "media_turning_on" : "media_turning_off", this.hass)
        : off
          ? t("state_off", this.hass)
          : np.title;
    const subtitle = this.config.subtitle ? this._subtitle : off ? "" : np.subtitle;
    // The chip only when no header of this player shows the app.
    const chip = this.config.show_app !== false && !scopeContext(this).hasHeader?.(this.config.entity);
    const app = chip && !off && !same(np.appChip, title) ? np.appChip : null;
    return html`
      <ha-card>
        <div class="player ${off ? "off" : ""}" role=${this._tappable ? "button" : nothing} tabindex=${this._tappable ? "0" : nothing} @click=${this._tap} @keydown=${this._key}>
          ${this.config.show_art === false
            ? nothing
            : html`<div
                class="art pl-art ${size.cls} ${logo ? "logo" : ""} ${off && this.config.off_animation !== false ? "resting" : ""}"
                style="${size.style}${image && !(off && this.config.off_animation !== false) ? `background-image:url('${image}');` : ""}"
              >${off && this.config.off_animation !== false ? html`<materia-shape-morph></materia-shape-morph>` : nothing}</div>`}
          ${this.config.show_titles === false
            ? nothing
            : html`<div class="titlerow ${!chip && this.config.show_art !== false ? "centered" : ""}">
                <div class="titles">
                  <div class="pl-title ${this.config.scroll_title === false ? "" : "scroll"}"><span>${title}</span></div>
                  ${subtitle ? html`<div class="pl-sub">${subtitle}</div>` : nothing}
                </div>
                ${app ? html`<div class="chip">${app}</div>` : nothing}
              </div>`}
        </div>
      </ha-card>
    `;
  }

  render() {
    if (!this.hass || !this.config) return html``;
    if (this.config.variant === "player") return this._renderPlayer();
    const stateObj = this._stateObj;
    const unavailable = this._isUnavailable(stateObj);
    const image = this._image;
    const title = this._title;
    const subtitle = this._subtitle;
    // Primary art over the fallback as TWO background layers, not one. A CSS
    // background has no error event, so this is the only hook available — and
    // it is the right one: layers paint in order and a layer that fails to
    // decode just reveals the next. Until now fallback_image was consulted
    // only when the URL was EMPTY, so a URL that resolved but served garbage
    // (an amp streaming its album art as a malformed octet-stream, a device
    // that went offline, a stale CDN logo) left a blank square.
    const fb = this.config.fallback_image;
    const layers = [image, fb && fb !== image ? fb : null]
      .filter(Boolean)
      .map((u) => `url('${u}')`)
      .join(", ");
    const size = this._artSize();
    const artStyle = `${size.style}${layers ? `background-image:${layers};` : ""}`;

    // Editorial typography only when a real track is showing — a device name
    // (off/idle) is not a headline.
    const editorial = !unavailable && !!stateObj?.attributes?.media_title && !["off", "idle", "standby"].includes(stateObj.state);
    const paused = editorial && stateObj.state === "paused";
    return html`
      <ha-card>
        <div class="wrap ${unavailable ? "unavailable" : ""} ${editorial ? "editorial" : ""} ${this._beat ? "beat" : ""} ${paused ? "paused" : ""}" role=${this._tappable ? "button" : nothing} tabindex=${this._tappable ? "0" : nothing} @click=${this._tap} @keydown=${this._key}>
          ${this.config.show_art === false
            ? nothing
            : html`<div class="art ${size.cls}" style=${artStyle}></div>`}
          ${title ? html`<div class="title">${title}</div>` : nothing}
          ${subtitle ? html`<div class="subtitle">${subtitle}</div>` : nothing}
        </div>
      </ha-card>
    `;
  }

  getCardSize() {
    return 4;
  }
}

customElements.define("materia-media", MateriaMedia);

window.customCards = window.customCards || [];
window.customCards.push({
  type: "materia-media",
  name: "Materia Media",
  description: "Now-playing card — album art, title and subtitle (all templatable); variant player for the expressive player.",
  preview: true,
});
