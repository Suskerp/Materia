import { scopeContext } from "../primitives/sheet.js";
import { resolveAttributes } from "./media.js";

/**
 * The attribute map a media element reads its player with: its own
 * `attributes:`, else the enclosing art scope's, else today's names.
 */
export function attributeMapOf(el) {
  const ctx = el.isConnected ? scopeContext(el) : {};
  const map = resolveAttributes(el.config?.attributes, ctx.attributes);
  return typeof ctx.live === "boolean" ? { ...map, live_state: ctx.live } : map;
}
