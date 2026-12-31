import { html, css, nothing } from "lit";
import { t } from "./i18n.js";
import { sortRamp } from "./ramp.js";
import { findColor } from "./palette.js";

/** One object, so the selector keeps its identity (and focus) across renders. */
const LIMIT = { number: { min: 0, max: 100, step: 1, mode: "box", unit_of_measurement: "%" } };
const VALUE = { number: { step: "any", mode: "box" } };

const palette = (key) => findColor(`var(--md-sys-cust-color-${key})`).value;
/** What a new list starts from: low is cool, high is warm. */
const START = [
  { below: 30, color: palette("weather-rain") },
  { below: 60, color: palette("scale-yellow") },
  { below: 85, color: palette("weather-sun") },
  { color: palette("scale-orange") },
];

export const rampStyles = css`
  .ramp-title {
    display: flex;
    align-items: center;
    justify-content: space-between;
    font-size: 14px;
  }
  .ramp-row {
    display: flex;
    align-items: flex-end;
    gap: 8px;
    margin-bottom: 8px;
  }
  .ramp-row materia-color-picker {
    flex: 1;
    min-width: 0;
  }
  .ramp-row ha-selector {
    width: 112px;
  }
`;

/**
 * The editor of a `ramp`: a color for each limit. The step without a limit is
 * the color for all higher values. `commit(steps)` gets the sorted list.
 *
 * @param byValue the limits are values of the entity, not percentages
 * @param title key of the title
 * @param extra a control between the title and the list
 */
export function rampField(editor, { ramp, commit, byValue = false, title, extra = nothing }) {
  const steps = Array.isArray(ramp) ? ramp : [];
  const set = (next) => commit(sortRamp(next));
  const update = (index, change) =>
    set(steps.map((step, i) => {
      if (i !== index) return step;
      const next = { ...step, ...change };
      if (next.below == null || next.below === "") delete next.below;
      return next;
    }));
  return html`
    <div class="ramp-title">
      <span>${t(title, editor.hass)}</span>
      <ha-icon-button
        .label=${t("e_ramp_add", editor.hass)}
        @click=${() => set(steps.length ? [{ below: 10, color: steps[0].color }, ...steps] : START)}
      >
        <ha-icon icon="mdi:plus"></ha-icon>
      </ha-icon-button>
    </div>
    ${steps.length ? extra : nothing}
    ${steps.map(
      (step, i) => html`
        <div class="ramp-row">
          <materia-color-picker
            .hass=${editor.hass}
            .value=${step.color || ""}
            @value-changed=${(e) => {
              e.stopPropagation();
              update(i, { color: e.detail.value });
            }}
          ></materia-color-picker>
          <ha-selector
            .hass=${editor.hass}
            .selector=${byValue ? VALUE : LIMIT}
            .label=${t("e_ramp_to", editor.hass)}
            .value=${step.below}
            .required=${false}
            @value-changed=${(e) => {
              e.stopPropagation();
              update(i, { below: e.detail.value });
            }}
          ></ha-selector>
          <ha-icon-button .label=${t("e_ramp_remove", editor.hass)} @click=${() => set(steps.filter((_, n) => n !== i))}>
            <ha-icon icon="mdi:delete"></ha-icon>
          </ha-icon-button>
        </div>
      `
    )}
  `;
}
