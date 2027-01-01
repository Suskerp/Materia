/**
 * Lit controller for the hourly forecast of a weather entity. It asks again when the request
 * fails: two times by itself, and after that when the weather entity has a new state.
 *
 *   list    null until the first answer, then the forecast
 *   failed  true after a failed request
 *
 * `entity()` gives the weather entity, or null for no forecast.
 */
export class HourlyForecastController {
  constructor(host, entity) {
    this.list = null;
    this.failed = false;
    this._host = host;
    this._entity = entity;
    this._retries = 0;
    host.addController(this);
  }

  /** Starts again, for example with another config. */
  reset() {
    this._retries = 0;
    this._asked = undefined;
  }

  hostConnected() {
    this._subscribe();
  }

  hostUpdated() {
    this._subscribe();
  }

  hostDisconnected() {
    this._stop();
    // Home Assistant moves cards after an edit: then the card asks again.
    this._asked = undefined;
  }

  get _state() {
    return `${this._host.hass?.states[this._entity()]?.state}`;
  }

  _subscribe() {
    const { hass } = this._host;
    const entity = this._entity() || null;
    if (!hass || !this._host.isConnected) return;
    if (this._gaveUp && this._gaveUp !== this._state) this.reset();
    if (entity === this._asked) return;
    this._stop();
    this._asked = entity;
    this._gaveUp = null;
    this.list = null;
    this.failed = false;
    if (!entity) return;
    const request = hass.connection.subscribeMessage(
      (event) => {
        this.list = event?.forecast || [];
        this._host.requestUpdate();
      },
      { type: "weather/subscribe_forecast", forecast_type: "hourly", entity_id: entity }
    );
    this._request = request;
    request.catch(() => this._onFailed(request));
  }

  _onFailed(request) {
    if (this._request !== request) return;
    this._request = null;
    this.failed = true;
    this._host.requestUpdate();
    if (!this._host.isConnected) return;
    if (this._retries >= 2) {
      this._gaveUp = this._state;
      return;
    }
    this._retries += 1;
    this._timer = setTimeout(() => {
      this._asked = undefined;
      this._subscribe();
    }, this._retries * 1500);
  }

  _stop() {
    clearTimeout(this._timer);
    this._request?.then((stop) => stop?.()).catch(() => {});
    this._request = null;
  }
}
