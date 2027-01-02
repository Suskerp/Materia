import { html, nothing } from "lit";
import { t } from "../../utils/i18n.js";

/**
 * The alerts of a card. An alert is active when its `entity` has one of the states in
 * `state`. Without `state`, any state that is not idle counts. Without `entity`, the alert
 * is active while its text is not empty.
 */
export const AlertsMixin = (Base) =>
  class extends Base {
    /** Normalised alert list; `alert:` (singular) is accepted as one entry. */
    _alertList() {
      if (Array.isArray(this.config.alerts)) return this.config.alerts;
      return this.config.alert ? [this.config.alert] : [];
    }

    /** States that mean "nothing to report". */
    _idle(state) {
      return ["off", "idle", "unknown", "unavailable", "false", "0", "none", "", "ok", "docked"]
        .includes(String(state ?? "").toLowerCase());
    }

    _alertText(i, a) {
      if (a.text == null) return "";
      const v = this._isTemplate(a.text) ? this._tplResults?.[`alertText${i}`] : a.text;
      return v == null ? "" : String(v).trim();
    }

    /** The alerts that are active now, in the order of the list. */
    get _activeAlerts() {
      return this._alertList().map((a, i) => this._activeOne(a, i)).filter(Boolean);
    }

    _activeOne(a, i) {
      const text = this._alertText(i, a);
      if (!a.entity) return text ? { ...a, text } : null;
      const st = this.hass?.states[a.entity];
      if (!st) return null;
      const cur = String(st.state);
      if (a.state != null ? ![a.state].flat().map(String).includes(cur) : this._idle(cur)) return null;
      // Without a text: the state of the entity.
      return { ...a, text: text || (this.hass.formatEntityState?.(st) ?? cur) };
    }

    /** Resolve every alert entry's text template — call from updated(). */
    _resolveAlertTemplates() {
      if (!this.config) return;
      this._alertList().forEach((a, i) => {
        if (a.text != null) this._resolveTemplateValue(`alertText${i}`, a.text);
      });
    }

    /** `fault`: the first error, for the whole card. `note`: the first other alert, for the row.
     *  The alerts of the device (`found`) come before those of the user. */
    _shownAlerts(found = []) {
      const all = [...found, ...this._activeAlerts];
      const isError = (a) => (a.severity ?? "error") === "error";
      return { fault: all.find(isError) ?? null, note: all.find((a) => !isError(a)) ?? null };
    }

    _renderNote(note) {
      if (!note) return nothing;
      const color = (note.color ? `--mh-note-bg:${note.color};` : "") + (note.color_on ? `--mh-note-fg:${note.color_on};` : "");
      const open = () => this._handleAction({ entity: note.entity || this.config.entity, ...(note.tap_action || { action: "more-info" }) });
      return html`<div class="note ${note.severity === "warning" ? "warning" : ""}" role="status" style=${color} @click=${open}>
        <ha-icon .icon=${note.icon ?? "mdi:alert-circle-outline"}></ha-icon>
        <span class="note-text">${note.text}</span>
        ${note.reset
          ? html`<materia-button
              data-own-press
              .hass=${this.hass}
              .config=${{
                variant: "filled",
                size: "s",
                label: t("reset", this.hass),
                tap_action: { action: "perform-action", perform_action: "button.press", target: { entity_id: note.reset } },
              }}
              @click=${(e) => e.stopPropagation()}
            ></materia-button>`
          : html`<ha-icon icon="mdi:chevron-right"></ha-icon>`}
      </div>`;
    }
  };
