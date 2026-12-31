/* The slide distance, in percent for an option from 0 to 1 (no Lit, no DOM: node-testable).
 * The name of the field is `<option>:%`. */

export const slideField = (option, field) => ({
  name: `${option}:%`,
  label: "ed_btn_confirm_threshold",
  sub: true,
  selector: { number: { min: 20, max: 100, step: 5, mode: "slider", unit_of_measurement: "%" } },
  ...field,
});

/** The value in percent. Without a value, the cards use 0.55. */
export const slideData = (config, option) => ({ [`${option}:%`]: Math.round(Number(config?.[option] ?? 0.55) * 100) });

/** The change of the field as [option, value], or null for another field. */
export const slideChange = (name, value) => (name.endsWith(":%") ? [name.slice(0, -2), value == null || value === "" ? undefined : value / 100] : null);
