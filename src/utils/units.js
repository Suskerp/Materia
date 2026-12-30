/**
 * The unit a power or energy reading is easiest to read in: W and Wh below a
 * thousand, kW and kWh from there. `small` says the reading is in the small
 * unit, where decimals say nothing.
 *
 * Any other unit, a missing reading and zero stay as they are: "0 kWh" is not
 * clearer as "0 Wh".
 *
 * @returns {{ factor: number, unit: string, small: boolean }}
 */
export function autoUnit(value, unit) {
  const m = /^(k?)(Wh?)$/.exec(unit ?? "");
  if (!m || !value || !Number.isFinite(value)) return { factor: 1, unit: unit ?? "", small: false };
  const from = m[1] ? 1000 : 1;
  // Rounded first, so 999.6 Wh is 1 kWh and never "1,000 Wh".
  const small = Math.round(Math.abs(value) * from) < 1000;
  return { factor: from / (small ? 1 : 1000), unit: small ? m[2] : `k${m[2]}`, small };
}
