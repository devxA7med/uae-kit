export { validateEmiratesId, isEmiratesId, formatEmiratesId, type EmiratesIdParts } from "./emirates-id.js";
export { validateUaeIban, isUaeIban, type UaeIbanParts } from "./iban.js";
export { validateTrn, isTrn, type TrnParts } from "./trn.js";
export { validateUaeMobile, isUaeMobile, UAE_MOBILE_PREFIXES, type UaeMobileParts, type MobileOptions } from "./mobile.js";
export { calculateGratuity, type GratuityInput, type GratuityResult } from "./gratuity.js";
export { isUaeWeekend, addUaeWorkingDays, uaeDayOfWeek, type WeekendRule, type WorkweekOptions } from "./workweek.js";
export type { Result } from "./internal.js";
