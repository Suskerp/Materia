/** The smallest width of a card that is made to fit, as a part of its full width. */
const SMALLEST = 0.5;

/**
 * Makes `card` narrower until `box` does not scroll. This only works for a card that
 * becomes lower when it becomes narrower, such as a map or a picture. Any other card,
 * and a card that is much too high, keeps its full width.
 */
export function fitHeight(box, card) {
  const { style } = card;
  style.display = "block";
  style.maxWidth = "";
  style.marginInline = "auto";
  const over = () => box.scrollHeight - box.clientHeight;
  const full = card.offsetWidth;
  let width = full;
  let height = card.offsetHeight;
  let perPixel = height / width;
  for (let i = 0; i < 4 && over() > 0; i++) {
    const next = Math.floor(width - over() / perPixel);
    if (!(next >= full * SMALLEST)) break;
    style.maxWidth = `${next}px`;
    perPixel = (height - card.offsetHeight) / (width - next);
    if (!(perPixel > 0.1)) break;
    width = next;
    height = card.offsetHeight;
  }
  if (over() > 0) style.maxWidth = "";
}
