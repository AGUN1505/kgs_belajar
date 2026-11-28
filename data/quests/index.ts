import { CREATORS_REALM_QUESTS } from "./creators-realm";
import { CSS_WORKSHOP_QUESTS } from "./css-workshop";
import { HTML_VILLAGE_QUESTS } from "./html-village";
import { LAYOUT_KINGDOM_QUESTS } from "./layout-kingdom";
import { RESPONSIVE_CITY_QUESTS } from "./responsive-city";

export { CREATORS_REALM_QUESTS } from "./creators-realm";
export { CSS_WORKSHOP_QUESTS } from "./css-workshop";
export { HTML_VILLAGE_QUESTS } from "./html-village";
export { LAYOUT_KINGDOM_QUESTS } from "./layout-kingdom";
export { RESPONSIVE_CITY_QUESTS } from "./responsive-city";

/**
 * Seluruh katalog Coding Quest (Dunia 1 Ch 1-5 -> Dunia 5 Ch 1-3).
 */
export const ALL_QUESTS = [
  ...HTML_VILLAGE_QUESTS,
  ...CSS_WORKSHOP_QUESTS,
  ...LAYOUT_KINGDOM_QUESTS,
  ...RESPONSIVE_CITY_QUESTS,
  ...CREATORS_REALM_QUESTS,
] as const;
