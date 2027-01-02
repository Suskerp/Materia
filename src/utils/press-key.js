/** Enter and Space on a card, or on a part of it, do the same as a tap. A key on a
 *  button inside it is for that button. */
export const pressKey = (run) => (ev) => {
  if (ev.target !== ev.currentTarget || (ev.key !== "Enter" && ev.key !== " ")) return;
  ev.preventDefault();
  if (!ev.repeat) run(ev);
};
