import { html, nothing } from "lit";
import { MateriaCard, NEUTRAL } from "../card/index.js";
import { updateCards } from "../../utils/child-cards.js";
import { EditedCard } from "../../utils/edited-card.js";
import {
  hostStyles,
  haCardReset,
  rowCardStyles,
  fillBarStyles,
  unavailableStyles,
} from "../../styles/card-styles.js";
import { styles as cardStyles } from "../card/styles.js";
import { styles as roomStyles } from "./styles.js";
import { t } from "../../utils/i18n.js";
import { unfoldButton, unfoldStyles } from "../../primitives/unfold.js";
import { PressController } from "../../utils/press.js";
import { motionTokens } from "../../utils/motion.js";
import { loadEditors } from "../../utils/load-editors.js";
import { followFold } from "../../utils/follow-fold.js";

class MateriaRoom extends MateriaCard {
  _pressController = new PressController(this, ".sub-btn, .unfold");
  static properties = {
    ...MateriaCard.properties,
    _expanded: { state: true },
    _childCards: { state: true },
  };

  static styles = [
    hostStyles,
    haCardReset,
    unavailableStyles,
    rowCardStyles,
    fillBarStyles,
    motionTokens,
    cardStyles,
    unfoldStyles,
    roomStyles,
  ];

  static async getConfigElement() {
    await loadEditors();
    return document.createElement("materia-room-editor");
  }

  static getStubConfig(hass) {
    const entity = Object.keys(hass?.states || {}).find(e => e.startsWith("light.")) || "light.example";
    return { entity, cards: [] };
  }

  constructor() {
    super();
    this._expanded = false;
    this._childCards = null;
  }

  setConfig(config) {
    if (!config.entity) throw new Error("entity is required");
    const oldCards = this.config?.cards;
    this.config = { columns: 2, ...config };

    const newCards = this.config.cards;
    if (JSON.stringify(oldCards) !== JSON.stringify(newCards)) {
      if (this.isConnected) this._createChildCards();
    }
  }

  firstUpdated() {
    this._createChildCards();
  }

  /** The cards are not in the DOM while the room is closed. */
  get _needsEveryHass() {
    return !!this._childCards?.length;
  }

  updated(changedProps) {
    super.updated?.(changedProps);
    if (changedProps.has("hass") && this.hass && this._childCards) {
      this._childCards.forEach(c => (c.hass = this.hass));
    }
    if (changedProps.has("_expanded")) {
      this._stopFollow?.();
      // A room that starts open in the preview does not scroll it.
      this._stopFollow = this._expanded && !changedProps.has("config") ? followFold(this) : null;
    }
  }

  _createChildCards() {
    const cards = this.config?.cards ?? [];
    updateCards(this, this._childCards, cards, (els) => {
      if (cards !== (this.config?.cards ?? cards)) return;
      this._childCards = els;
      this.requestUpdate();
    });
  }

  _edited = new EditedCard(this, () => (this._childCards ?? []).map((el, i) => [el, ["cards", i]]), "_expanded");

  /** For EditedCard: the number of cards changed in the editor. */
  _showCards() {
    this._expanded = true;
  }

  /** A closed room opens when a card inside is open in the editor. */
  willUpdate(changed) {
    super.willUpdate?.(changed);
    if (this._edited.path[0] === "cards") this._expanded = true;
  }

  _toggleExpand(ev) {
    ev?.stopPropagation?.();
    this._expanded = !this._expanded;
    this._fireHaptic("selection");
  }

  render() {
    if (!this.config || !this.hass) return html``;

    const stateObj = this._stateObj;
    const unavailable = this._isUnavailable(stateObj);
    const isActive = !unavailable && this._isActive;
    const showSlider = !unavailable && this._showSlider;
    const subButtons = unavailable ? [] : this._subButtons;

    const containerBg = this._getContainerBg();
    const textColor = this._getTextColor();
    const iconColor = this._getIconColor(textColor, unavailable);
    // Mirror materia-card: don't gate on _isActive, or a cover in the transient
    // opening/closing state snaps the fill to 0 while its position still moves.
    const fillPct = showSlider ? this._fillPercent : 0;
    const sliderColor = this._domainConfig.sliderColor || this._domainConfig.colorActive;

    const icon = this._icon;
    const stateDisplay = unavailable ? t("unavailable", this.hass) : this._stateDisplay;
    const subtitle = this._subtitle;
    const inlineSubtitle = this.config.subtitle_inline !== false;
    const stateLine =
      inlineSubtitle && subtitle
        ? stateDisplay
          ? `${stateDisplay} · ${subtitle}`
          : subtitle
        : stateDisplay;
    const face = this._faceRole(showSlider, fillPct, stateLine);
    const columns = this.config.columns || 2;

    return html`
      <ha-card
        class="unfold-head ${this._expanded ? "open" : ""}"
        style="--unfold-bg:${containerBg};color:${textColor}"
      >
        <div
          class="container unfold-main ${containerBg === NEUTRAL ? "neutral" : ""} ${unavailable ? "unavailable" : ""} ${showSlider ? "slider-active" : ""}"
          style="background-color: ${containerBg}; color: ${textColor};"
          @pointerdown=${showSlider ? this._onPointerDown : undefined}
          role=${face.role}
          tabindex=${face.tab}
          aria-label=${face.name}
          aria-valuemin=${face.min}
          aria-valuemax=${face.max}
          aria-valuenow=${face.now}
          aria-valuetext=${face.text}
          @click=${showSlider ? undefined : () => this._handleTap()}
          @keydown=${face.key}
        >
          ${showSlider
            ? html`<div class="fill" style="width: ${fillPct}%; background-color: ${sliderColor}; opacity: 1;"></div>`
            : nothing}

          <div class="icon-container">
            ${icon
              ? html`<ha-icon .icon=${icon} style="color: ${iconColor};"></ha-icon>`
              : html`<ha-state-icon .hass=${this.hass} .stateObj=${stateObj} style="color: ${iconColor};"></ha-state-icon>`}
          </div>

          <div class="name-container">
            <div class="name">${this._name}</div>
            ${!inlineSubtitle && subtitle ? html`<div class="subtitle">${subtitle}</div>` : nothing}
            ${stateLine ? html`<div class="state">${stateLine}</div>` : nothing}
          </div>

          ${subButtons.length
            ? html`<div class="sub-buttons ${this._subButtonsClass(subButtons)}">${subButtons.map((btn) => this._renderSubButton(btn))}</div>`
            : nothing}
        </div>
        ${unfoldButton({ open: this._expanded, name: this._name, hass: this.hass, onClick: this._toggleExpand })}
      </ha-card>

      <div class="collapsible ${this._expanded ? "expanded" : ""}" ?inert=${!this._expanded}>
        <div class="collapsible-inner">
          <div class="unfold-body" style="grid-template-columns:repeat(${columns},1fr)">
            ${this._childCards}
          </div>
        </div>
      </div>
    `;
  }

  getCardSize() {
    return this._expanded ? 3 + (this._childCards?.length || 0) : 2;
  }

  getGridOptions() {
    return { columns: 12, rows: "auto" };
  }
}

customElements.define("materia-room", MateriaRoom);

window.customCards = window.customCards || [];
window.customCards.push({
  type: "materia-room",
  name: "Materia Room",
  description: "Materia card with expandable child-card grid.",
  preview: true,
});
