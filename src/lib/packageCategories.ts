export type PackageCategoryKey =
  | "EASTER"
  | "CHRISTMAS"
  | "WINTER"
  | "SUMMER"
  | "RAMADAN"
  | "EID";

export interface PackageCategoryDefinition {
  key: PackageCategoryKey;
  slug: string;
  umrahSlug?: string;
  shortLabel: string;
  umrahShortLabel?: string;
  adminLabel?: string;
  umrahLabel: string;
  holidayLabel: string;
  umrahSubtitle: string;
  holidaySubtitle: string;
}

export const PACKAGE_CATEGORIES: PackageCategoryDefinition[] = [
  {
    key: "EASTER",
    slug: "easter",
    shortLabel: "Easter",
    umrahLabel: "Easter Umrah Packages",
    holidayLabel: "Easter Holiday Packages",
    umrahSubtitle: "Spring & Easter School Break",
    holidaySubtitle: "Spring & Easter Escapes",
  },
  {
    key: "SUMMER",
    slug: "summer",
    shortLabel: "Summer",
    umrahLabel: "Summer Umrah Packages",
    holidayLabel: "Summer Holiday Packages",
    umrahSubtitle: "Summer School Holidays",
    holidaySubtitle: "Sun-Soaked Summer Getaways",
  },
  {
    key: "WINTER",
    slug: "winter",
    shortLabel: "Winter",
    umrahLabel: "Winter Umrah Packages",
    holidayLabel: "Winter Holiday Packages",
    umrahSubtitle: "Cooler Weather Pilgrimage",
    holidaySubtitle: "Winter Sun & Snow Escapes",
  },
  {
    key: "CHRISTMAS",
    slug: "christmas",
    umrahSlug: "december",
    shortLabel: "Christmas",
    umrahShortLabel: "December",
    adminLabel: "Christmas / Dec",
    umrahLabel: "December Umrah Packages",
    holidayLabel: "Christmas Holiday Packages",
    umrahSubtitle: "December School Holidays",
    holidaySubtitle: "Festive & New Year Getaways",
  },
  {
    key: "RAMADAN",
    slug: "ramadan",
    shortLabel: "Ramadan",
    umrahLabel: "Ramadan Umrah Packages",
    holidayLabel: "Ramadan Holiday Packages",
    umrahSubtitle: "Blessed Month of Ramadan",
    holidaySubtitle: "Halal-Friendly Ramadan Breaks",
  },
  {
    key: "EID",
    slug: "eid",
    shortLabel: "Eid",
    umrahLabel: "Eid Umrah Packages",
    holidayLabel: "Eid Holiday Packages",
    umrahSubtitle: "Eid-ul-Fitr & Eid-ul-Adha",
    holidaySubtitle: "Eid Family Celebrations",
  },
];

export const VALID_CATEGORY_KEYS = new Set<PackageCategoryKey>(
  PACKAGE_CATEGORIES.map((c) => c.key)
);

export function normalizeCategoryKey(value?: string | null): PackageCategoryKey | null {
  if (!value) return null;
  const upper = value.trim().toUpperCase().replace(/[^A-Z]/g, "");
  if (upper === "RAMDHAN" || upper === "RAMAZAN") return "RAMADAN";
  if (upper === "XMAS" || upper === "CRISTMAS" || upper === "CRSITMIS" || upper === "DECEMBER" || upper === "DEC") return "CHRISTMAS";
  if (VALID_CATEGORY_KEYS.has(upper as PackageCategoryKey)) {
    return upper as PackageCategoryKey;
  }
  return null;
}

export function parsePackageCategories(raw?: string | null): PackageCategoryKey[] {
  if (!raw) return [];
  const trimmed = raw.trim();
  if (!trimmed) return [];

  try {
    const parsed = JSON.parse(trimmed);
    if (Array.isArray(parsed)) {
      const unique = new Set<PackageCategoryKey>();
      for (const item of parsed) {
        const key = normalizeCategoryKey(String(item));
        if (key) unique.add(key);
      }
      return Array.from(unique);
    }
  } catch {
    // Fallback to comma-separated string
  }

  const unique = new Set<PackageCategoryKey>();
  for (const part of trimmed.split(",")) {
    const key = normalizeCategoryKey(part);
    if (key) unique.add(key);
  }
  return Array.from(unique);
}

export function serializePackageCategories(
  input: string | string[] | null | undefined
): string {
  if (!input) return "[]";
  const rawList = Array.isArray(input)
    ? input
    : parsePackageCategories(input);
  const unique = new Set<PackageCategoryKey>();
  for (const item of rawList) {
    const key = normalizeCategoryKey(String(item));
    if (key) unique.add(key);
  }
  return JSON.stringify(Array.from(unique));
}

export function getCategoryMeta(key: PackageCategoryKey): PackageCategoryDefinition | undefined {
  return PACKAGE_CATEGORIES.find((c) => c.key === key);
}

/**
 * Returns explicit DB categories if set; otherwise infers accurate seasonal
 * categories from package title, slug, travelDates, destination, and type.
 *
 * Strictly isolates packages that explicitly mention a season/month so e.g.
 * a "Summer Umrah" package never leaks into Eid/Winter/Christmas/Easter tabs.
 */
export function getEffectivePackageCategories(pkg: {
  id?: string | null;
  title?: string | null;
  slug?: string | null;
  destination?: string | null;
  travelDates?: string | null;
  duration?: string | null;
  stars?: number | null;
  type?: string | null;
  categories?: string | null;
}): PackageCategoryKey[] {
  const explicit = parsePackageCategories(pkg.categories);
  if (explicit.length > 0) {
    return explicit;
  }

  const titleAndSlug = [pkg.id || "", pkg.title || "", pkg.slug || ""]
    .join(" ")
    .toLowerCase();
  const datesText = (pkg.travelDates || "").toLowerCase();
  const destText = (pkg.destination || "").toLowerCase();
  const combined = `${titleAndSlug} ${datesText}`;

  const explicitSeasonMatches = new Set<PackageCategoryKey>();

  // 1. Strict seasonal / month detection from title, slug, id, and travelDates
  if (/\bramadan\b|\bramdhan\b|\bramazan\b|\bashra\b/.test(combined)) {
    explicitSeasonMatches.add("RAMADAN");
  }
  if (/\beid\b|\bshawwal\b/.test(combined)) {
    explicitSeasonMatches.add("EID");
  }
  if (/\beaster\b|\bapril\b|\bspring\b/.test(combined)) {
    explicitSeasonMatches.add("EASTER");
  }
  if (/\bchristmas\b|\bxmas\b|\bfestive\b|\bdecember\b|\bdec\b|cmdec/.test(combined)) {
    explicitSeasonMatches.add("CHRISTMAS");
    explicitSeasonMatches.add("WINTER");
  }
  if (/\bwinter\b|\bnovember\b|\bnov\b|\bjanuary\b|\bjan\b|\bfebruary\b|\bfeb\b/.test(combined)) {
    explicitSeasonMatches.add("WINTER");
  }
  if (/\bsummer\b|\bjune\b|\bjuly\b|\baugust\b|\baug\b|cmaug/.test(combined)) {
    explicitSeasonMatches.add("SUMMER");
  }

  // If the package explicitly belongs to specific season(s), return ONLY those!
  if (explicitSeasonMatches.size > 0) {
    return Array.from(explicitSeasonMatches);
  }

  // 2. For Holiday packages without explicit seasonal title, match by destination climate/type
  const isHoliday = pkg.type === "HOLIDAY";
  if (isHoliday) {
    const holidayCats = new Set<PackageCategoryKey>();
    if (/\biceland\b|\bnorthern lights\b|\bswiss\b|\balps\b|\bswitzerland\b/.test(`${titleAndSlug} ${destText}`)) {
      holidayCats.add("WINTER");
      holidayCats.add("CHRISTMAS");
    }
    if (/\bspain\b|\bcosta del sol\b|\bmalaga\b|\bgreece\b|\bsantorini\b|\bmykonos\b|\bbahamas\b|\bbali\b/.test(`${titleAndSlug} ${destText}`)) {
      holidayCats.add("SUMMER");
      holidayCats.add("EASTER");
    }
    if (/\bdubai\b|\bmaldives\b|\bnew york\b/.test(`${titleAndSlug} ${destText}`)) {
      holidayCats.add("WINTER");
      holidayCats.add("CHRISTMAS");
      holidayCats.add("EID");
    }
    if (/\bistanbul\b|\bturkey\b/.test(`${titleAndSlug} ${destText}`)) {
      holidayCats.add("EASTER");
      holidayCats.add("SUMMER");
      holidayCats.add("EID");
      holidayCats.add("RAMADAN");
    }
    if (/\bsaudi\b|\bjeddah\b|\bmedina\b|\bmecca\b|\bmadinah\b|\bmakkah\b/.test(`${titleAndSlug} ${destText}`)) {
      holidayCats.add("RAMADAN");
      holidayCats.add("EID");
      holidayCats.add("WINTER");
      holidayCats.add("EASTER");
    }
    if (holidayCats.size > 0) {
      return Array.from(holidayCats);
    }
    return ["EASTER", "SUMMER", "WINTER", "CHRISTMAS", "EID"];
  }

  // 3. For generic/flexible Umrah & Cruise Umrah packages (no specific season in title/slug)
  // Categorize sensibly by package profile so each seasonal tab shows distinct, relevant offerings
  const umrahCats = new Set<PackageCategoryKey>();
  const stars = pkg.stars || 4;
  const isFamily = /\bfamily\b|\b7[- ]?night|\b7[- ]?day|\b10[- ]?night|\b10[- ]?day/.test(titleAndSlug);
  const isLongStay = /\b12[- ]?night|\b14[- ]?night|\b14[- ]?day|\b15[- ]?day|\b16[- ]?day|\b17[- ]?day/.test(titleAndSlug);
  const isCruise = pkg.type === "Cruise_Umrah" || /\bcruise\b/.test(titleAndSlug);
  const isLastMinuteOrCheap = /\blast[- ]?minute\b|\bcheap|\baffordable\b|\bbudget\b/.test(titleAndSlug);

  if (isCruise) {
    umrahCats.add("WINTER");
    umrahCats.add("CHRISTMAS");
    umrahCats.add("EASTER");
    if (isLongStay) umrahCats.add("EID");
  } else {
    if (isFamily) {
      umrahCats.add("EASTER");
      umrahCats.add("SUMMER");
    }
    if (isLongStay || stars === 5) {
      umrahCats.add("RAMADAN");
      umrahCats.add("EID");
    }
    if (stars >= 4 && !isLastMinuteOrCheap) {
      umrahCats.add("WINTER");
      umrahCats.add("CHRISTMAS");
    }
    if (isLastMinuteOrCheap) {
      umrahCats.add("EASTER");
      umrahCats.add("WINTER");
    }
  }

  // Ensure every generic package belongs to at least one season
  if (umrahCats.size === 0) {
    umrahCats.add("EASTER");
    umrahCats.add("WINTER");
  }

  return Array.from(umrahCats);
}
