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
  shortLabel: string;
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
    shortLabel: "Christmas",
    umrahLabel: "Christmas Umrah Packages",
    holidayLabel: "Christmas Holiday Packages",
    umrahSubtitle: "December & Festive Break",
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
  if (upper === "XMAS" || upper === "CRISTMAS" || upper === "CRSITMIS") return "CHRISTMAS";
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
 * Returns explicit DB categories if set; otherwise infers sensible seasonal
 * categories from package title, slug, travelDates, destination, and type so
 * all existing packages are categorized immediately.
 */
export function getEffectivePackageCategories(pkg: {
  title?: string | null;
  slug?: string | null;
  destination?: string | null;
  travelDates?: string | null;
  type?: string | null;
  categories?: string | null;
}): PackageCategoryKey[] {
  const explicit = parsePackageCategories(pkg.categories);
  if (explicit.length > 0) {
    return explicit;
  }

  const haystack = [
    pkg.title || "",
    pkg.slug || "",
    pkg.travelDates || "",
    pkg.destination || "",
  ]
    .join(" ")
    .toLowerCase();

  const inferred = new Set<PackageCategoryKey>();

  const isRamadanExplicit =
    /\bramadan\b|\bramdhan\b|\bramazan\b|\bashra\b/.test(haystack);
  const isEidExplicit = /\beid\b/.test(haystack);
  const isEasterExplicit = /\beaster\b|\bapril\b|\bspring\b/.test(haystack);
  const isChristmasExplicit =
    /\bchristmas\b|\bxmas\b|\bdec\b|\bdecember\b|\bfestive\b/.test(haystack);
  const isWinterExplicit =
    /\bwinter\b|\bnov\b|\bnovember\b|\bjan\b|\bjanuary\b|\bfeb\b|\bfebruary\b|\biceland\b|\bnorthern lights\b|\bswiss\b|\balps\b|\bdubai\b/.test(
      haystack
    );
  const isSummerExplicit =
    /\bsummer\b|\bjun\b|\bjune\b|\bjul\b|\bjuly\b|\baug\b|\baugust\b|\bspain\b|\bgreece\b|\bsantorini\b|\bmykonos\b|\bbahamas\b|\bbali\b|\bmaldives\b|\bistanbul\b/.test(
      haystack
    );

  if (isRamadanExplicit) {
    inferred.add("RAMADAN");
    inferred.add("EID");
  }
  if (isEidExplicit) inferred.add("EID");
  if (isEasterExplicit) inferred.add("EASTER");
  if (isChristmasExplicit) {
    inferred.add("CHRISTMAS");
    inferred.add("WINTER");
  }
  if (isWinterExplicit) inferred.add("WINTER");
  if (isSummerExplicit) inferred.add("SUMMER");

  const isFlexible =
    /\bflexible\b|\bthroughout\b|\byear[- ]?round\b|\ball year\b|\b2026\b|\b2027\b/.test(
      haystack
    ) || !(pkg.travelDates || "").trim();

  const isUmrah =
    pkg.type === "UMRAH" || pkg.type === "Cruise_Umrah";

  // If package has flexible/year-round availability and wasn't locked exclusively to Ramadan
  if (isFlexible && !isRamadanExplicit) {
    if (isUmrah) {
      // Flexible Umrah packages are bookable across all key seasons
      inferred.add("EASTER");
      inferred.add("SUMMER");
      inferred.add("WINTER");
      inferred.add("CHRISTMAS");
      inferred.add("RAMADAN");
      inferred.add("EID");
    } else {
      // Flexible Holiday packages
      if (inferred.size === 0) {
        inferred.add("EASTER");
        inferred.add("SUMMER");
        inferred.add("WINTER");
        inferred.add("CHRISTMAS");
        inferred.add("RAMADAN");
        inferred.add("EID");
      } else {
        // Warm / year-round destinations are also great for Easter, Eid & Ramadan breaks
        if (
          /\bdubai\b|\bsaudi\b|\bjeddah\b|\bmedina\b|\bmecca\b|\bistanbul\b|\bmaldives\b|\bbali\b/.test(
            haystack
          )
        ) {
          inferred.add("EASTER");
          inferred.add("EID");
          inferred.add("RAMADAN");
          inferred.add("WINTER");
          inferred.add("CHRISTMAS");
        } else {
          inferred.add("EASTER");
          inferred.add("EID");
        }
      }
    }
  }

  // Fallback so no package is ever uncategorized
  if (inferred.size === 0) {
    inferred.add("EASTER");
    inferred.add("SUMMER");
    inferred.add("WINTER");
    inferred.add("CHRISTMAS");
    inferred.add("EID");
    if (isUmrah) inferred.add("RAMADAN");
  }

  return Array.from(inferred);
}
