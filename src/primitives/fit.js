/** The smallest width of a card that is made to fit, in steps from its full width. */
const STEPS = 20;
const STEP = 0.025;

/**
 * Makes `card` narrower until `box` does not scroll, and no narrower than that. This only
 * works for a card that becomes lower when it becomes narrower, such as a map or a picture.
 * Any other card, and a card that is much too high, keeps its full width.
 *
 * It tries widths from wide to narrow and does not calculate one: the buttons below a map
 * can go to a second row in a narrow card, and then the height changes in a step.
 */
export function fitHeight(box, card) {
  const { style } = card;
  style.display = "block";
  style.maxWidth = "";
  style.marginInline = "auto";
  const fits = () => box.scrollHeight <= box.clientHeight;
  const full = card.offsetWidth;
  for (let i = 1; i <= STEPS && !fits(); i++) style.maxWidth = `${Math.floor(full * (1 - i * STEP))}px`;
  if (!fits()) style.maxWidth = "";
}
