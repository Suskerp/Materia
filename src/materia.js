/**
 * Materia — Material You card collection for Home Assistant
 *
 * Entry point: imports all cards and elements, injects fonts,
 * and logs the version to the console.
 */

// Shared
import { injectFonts } from "./styles/shared.js";
import { registerMateriaIcons } from "./utils/icons.js";

// Materia's own icons (materia:slats-half, ...), before any card asks for one.
registerMateriaIcons();

// Primitives
import "./primitives/slider.js";
import "./primitives/drag-confirm.js";
import "./primitives/calendar.js";
import "./primitives/sheet.js";
import "./primitives/panels.js";

// Cards
import "./cards/card/index.js";
import "./cards/room/index.js";
import "./cards/climate/index.js";
import "./cards/humidifier/index.js";
import "./cards/weather/index.js";
import "./cards/weather-tile/index.js";
import "./cards/weather-hero/index.js";
import "./cards/forecast-daily/index.js";
import "./cards/forecast-hourly/index.js";
import "./cards/weather-metric/index.js";
import "./cards/weather-glance/index.js";
import "./cards/alerts/index.js";
import "./cards/attention/index.js";
import "./cards/list/index.js";
import "./cards/switch/index.js";
import "./cards/glance-tile/index.js";
import "./cards/hero/index.js";
import "./cards/vacuum-hero/index.js";
import "./cards/chips/index.js";
import "./cards/bar-select/index.js";
import "./cards/carousel/index.js";
import "./cards/climate-panel/index.js";
import "./cards/icon-row/index.js";
import "./cards/lock/index.js";
import "./cards/schedule/index.js";
import "./cards/weekly-scheduler/index.js";
import "./cards/time-input/index.js";
import "./cards/select-hero/index.js";
import "./cards/heading/index.js";
import "./cards/doorbell/index.js";
import "./cards/tabs/index.js";
import "./cards/expander/index.js";
import "./cards/level/index.js";
import "./cards/alarm/index.js";
import "./cards/confirm/index.js";
import "./cards/bars/index.js";
import "./cards/art-scope/index.js";
import "./cards/panel-host/index.js";
import "./cards/stack/index.js";
import "./cards/media-header/index.js";
import "./cards/volume/index.js";
import "./cards/tile-grid/index.js";
import "./cards/switcher/index.js";
import "./cards/toggle-chip/index.js";
import "./cards/spacer/index.js";

// Elements (native Lit)
import "./elements/badge/index.js";
import "./elements/button-group/index.js";
import "./elements/button/index.js";
import "./elements/checkbox/index.js";
import "./elements/pill/index.js";
import "./elements/menu/index.js";
import "./elements/split-button/index.js";
import "./elements/media-progress/index.js";
import "./elements/media/index.js";
import "./elements/clock/index.js";
import "./elements/volume-ring/index.js";
import "./elements/menu-list/index.js";
import "./elements/media-source/index.js";

// Inject Figtree font globally
injectFonts();

// Version info
const VERSION = "__MATERIA_VERSION__";
console.info(
  `%c MATERIA %c v${VERSION} `,
  "color: white; background: #6750A4; font-weight: bold; padding: 2px 6px; border-radius: 4px 0 0 4px;",
  "color: #6750A4; background: #E8DEF8; font-weight: bold; padding: 2px 6px; border-radius: 0 4px 4px 0;"
);
