/**
 * The states that the user chose, but that Home Assistant does not report yet.
 *
 * Some integrations read their device only every 10 seconds. A menu shows the new
 * option at once, and conditions (`visibility`, `disabled_when`) must agree with
 * that menu. The card that shows the choice also removes it here.
 */
const pending = new Map();
const hosts = new Set();

/** The state that the user chose for `entity`, or undefined. */
export const pendingState = (entity) => pending.get(entity)?.value;

/** Sets the choice of the card `owner`. Without a value, removes it. */
export function setPending(owner, entity, value) {
  const now = pending.get(entity);
  if (value == null) {
    if (now?.owner !== owner) return;
    pending.delete(entity);
  } else {
    pending.set(entity, { owner, value: String(value) });
  }
  for (const host of hosts) host.requestUpdate();
}

/** A Lit controller: updates its card when a choice starts or ends. */
export class PendingStates {
  constructor(host) {
    this._host = host;
    host.addController?.(this);
  }
  hostConnected() {
    hosts.add(this._host);
  }
  hostDisconnected() {
    hosts.delete(this._host);
  }
}
