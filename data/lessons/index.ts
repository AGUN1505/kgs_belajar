import { CREATORS_REALM_LESSONS } from "./creators-realm";
import { CSS_WORKSHOP_LESSONS } from "./css-workshop";
import { HTML_VILLAGE_LESSONS } from "./html-village";
import { LAYOUT_KINGDOM_LESSONS } from "./layout-kingdom";
import { RESPONSIVE_CITY_LESSONS } from "./responsive-city";

export { CREATORS_REALM_LESSONS } from "./creators-realm";
export { CSS_WORKSHOP_LESSONS } from "./css-workshop";
export { HTML_VILLAGE_LESSONS } from "./html-village";
export { LAYOUT_KINGDOM_LESSONS } from "./layout-kingdom";
export { RESPONSIVE_CITY_LESSONS } from "./responsive-city";

/**
 * Seluruh katalog Story Lesson secara berurutan (Dunia 1 -> Dunia 5).
 */
export const ALL_LESSONS = [
  ...HTML_VILLAGE_LESSONS,
  ...CSS_WORKSHOP_LESSONS,
  ...LAYOUT_KINGDOM_LESSONS,
  ...RESPONSIVE_CITY_LESSONS,
  ...CREATORS_REALM_LESSONS,
] as const;
