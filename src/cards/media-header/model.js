import { menuRows, entityRows } from "../../elements/menu-list/model.js";

/** The players in the power menu, else this player alone. */
export function powerPlayers({ entity, power_menu: menu }) {
  const players = entityRows(menuRows(menu?.items, entity)).filter((row) => row.entity.startsWith("media_player."));
  return players.length ? players : entity ? [{ entity }] : [];
}

/** The name of a player without the zone at its end: "Receiver Kitchen" gives "Receiver". */
export function withoutZone(name, zone) {
  const end = ` ${zone}`;
  return zone && name.length > end.length && name.toLowerCase().endsWith(end.toLowerCase()) ? name.slice(0, -end.length) : name;
}
