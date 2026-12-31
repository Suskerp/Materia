/**
 * The config of the dashboard on the screen, for a card that uses the options
 * of a card on another page. All cards share one request and one subscription.
 */
const configs = new Map(); // dashboard -> promise of its config
const listeners = new Set();
let watching = false;

/** The dashboard in the address, or null for the default one. */
export function currentDashboard(path = globalThis.location?.pathname ?? "") {
  const dashboard = path.split("/")[1];
  return !dashboard || dashboard === "lovelace" ? null : dashboard;
}

/** Calls `listener` after each save of a dashboard. */
export function onDashboardSaved(listener) {
  listeners.add(listener);
}

function watch(connection) {
  if (watching) return;
  watching = true;
  connection
    .subscribeEvents(() => {
      configs.clear();
      for (const listener of listeners) listener();
    }, "lovelace_updated")
    .catch(() => {
      watching = false;
    });
}

/** The config, or null when Home Assistant does not give it. */
export function dashboardConfig(hass, dashboard = currentDashboard()) {
  if (!hass?.connection) return Promise.resolve(null);
  watch(hass.connection);
  let config = configs.get(dashboard);
  if (!config) {
    config = hass.connection.sendMessagePromise({ type: "lovelace/config", url_path: dashboard }).catch(() => null);
    configs.set(dashboard, config);
  }
  return config;
}
