/**
 * Map of legacy URLs (e.g. from previous WordPress / Travolo installation)
 * to currently active, valid pages in the database.
 */
export const EXACT_REDIRECTS: Record<string, string> = {
  // Umrah & Hajj Packages
  "/trip/luxury-umrah-package-7-nights": "/v/7-nights-5-star-umrah",
  "/trip/luxury-umrah-package-10-nights": "/v/10-nights-5-star-deluxe-umrah-package",
  "/trip/luxury-umrah-package-5-nights": "/v/7-nights-5-star-umrah",
  "/luxury-umrah-packages": "/v/7-nights-5-star-umrah",
  "/trip/premium-umrah-packages-10-nights-2": "/v/10-nights-4-star-umrah",
  "/trip/premium-umrah-packages-7-nights": "/v/7-nights-4-star-umrah",
  "/trip/premium-umrah-packages-5-nights": "/v/7-nights-4-star-umrah",
  "/premium-umrah-packages": "/v/7-nights-4-star-umrah",
  "/trip/december-group-umrah-package": "/v/10-day-private-4-star-umrah-dec",
  "/trip/september-group-umrah-package": "/v/umrah-packages-2026",
  "/trip/november-group-umrah-package": "/v/umrah-packages-2026",
  "/trip/easter-umrah-package": "/v/umrah-packages-2026",
  "/trip/umrah-2026-package": "/v/umrah-packages-2026",
  "/trip/ramadan-2nd-ashra-group-umrah-package": "/v/10-day-ramadan-first-ashra-umrah",
  "/trip/ramadan-last-ashra-group-umrah-package": "/v/10-day-ramadan-first-ashra-umrah",
  "/group-umrah-packages": "/v/3-star-family-umrah",
  "/umrah-packages": "/umrah",
  "/trip-tag/premium": "/umrah",
  "/trip/umrah-with-pakistan-trip": "/v/daily-flights-from-pakistan-to-london-with-pia-your-gateway-to-the-uk",
  "/trip/umrah-with-pakistan-trip/inquires@terrifictravel.co.uk": "/v/daily-flights-from-pakistan-to-london-with-pia-your-gateway-to-the-uk",
  "/trip/umrah-with-dubai-holidays": "/v/cheap-family-holidays-to-dubai",

  // Hajj Packages
  "/trip/platinum-hajj-package": "/v/vip-non-shifting-hajj-package",
  "/trip/executive-hajj-package": "/v/vip-non-shifting-hajj-package",
  "/trip/gold-hajj-package": "/v/standard-shifting-hajj-package",
  "/trip/gold-hajj-package/inquires@terrifictravel.co.uk": "/v/standard-shifting-hajj-package",
  "/hajj-packages": "/hajj",

  // Holiday / Stopover Tours
  "/trip/istanbul-stopover-package-2": "/v/istanbul-city-break-package",
  "/trip/istanbul-stopover-package-3-nights-4-days": "/v/istanbul-city-break-package",
  "/trip/istanbul-stopover-package-5-nights-6-days": "/v/istanbul-city-break-package",
  "/trip/dubai-stopover-package-2-days-1-night": "/v/dubai-city-break",
  "/trip/dubai-stopover-package-3-nights-4-days": "/v/dubai-city-break",
  "/trip/dubai-stopover-package-5-nights-6-days": "/v/dubai-city-break",
  "/destinations/dubai": "/v/dubai-city-break",
  "/destinations/turkiye": "/v/istanbul-city-break-package",
  "/destinations/turkiye/istanbul": "/v/istanbul-city-break-package",
  "/trip/egypt-stopover-package-02-days": "/holiday",
  "/trip/egypt-stopover-package-04-days-3-nights": "/holiday",
  "/trip/egypt-stopover-package-6-days-5-nights": "/holiday",
  "/destinations/egypt": "/holiday",
  "/trip/morocco-stopover-package-2-days-1-night": "/holiday",
  "/trip/morocco-stopover-package-3-nights-4-days": "/holiday",
  "/trip/morocco-stopover-package-5-nights-6-days": "/holiday",
  "/destinations/morocco": "/holiday",
  "/destinations/nepal": "/holiday",
  "/destinations/annapurna-region": "/holiday",
  "/destinations/colombo-srilanka/inquires@terrifictravel.co.uk": "/holiday",
  "/trip/taif-saudi-tour": "/v/best-places-visit-makkah-madinah-ziyarat",
  "/trip/masjid-aqsa-package": "/holiday",
  "/destinations/saudi-arabia": "/umrah",

  // General Categories & Flights
  "/birmingham-travel-packages": "/holiday",
  "/packages": "/holiday",
  "/tours": "/holiday",
  "/flights-inquiry": "/flights",

  // Informative / Guides
  "/how-to-book-kiswah-factory-appointment": "/v/best-places-visit-makkah-madinah-ziyarat",
  "/famous-places-to-visit-in-makkah-and-madinah": "/v/best-places-visit-makkah-madinah-ziyarat",
  "/how-to-perform-umrah": "/v/step-by-step-guide-how-to-perform-umrah",
  "/v/umrah-packages-from-london": "/umrah",

  // Legacy /blog/... URLs from previous WordPress blog structure that caused 5xx errors in Google Search Console
  "/blog/how-to-perform-umrah-step-by-step-complete-guide-2026-2027": "/v/step-by-step-guide-how-to-perform-umrah",
  "/how-to-perform-umrah-step-by-step-complete-guide-2026-2027": "/v/step-by-step-guide-how-to-perform-umrah",
  "/blog/complete-makkah-ziyarat-distances-route-guide": "/v/best-places-visit-makkah-madinah-ziyarat",
  "/complete-makkah-ziyarat-distances-route-guide": "/v/best-places-visit-makkah-madinah-ziyarat",
  "/blog/taif-ziyarat-distances-route-overview": "/v/best-places-visit-makkah-madinah-ziyarat",
  "/taif-ziyarat-distances-route-overview": "/v/best-places-visit-makkah-madinah-ziyarat",
  "/blog/ultimate-madinah-ziyarat-places-guide": "/v/best-places-visit-makkah-madinah-ziyarat",
  "/ultimate-madinah-ziyarat-places-guide": "/v/best-places-visit-makkah-madinah-ziyarat",
  "/blog/a-complete-guide-to-performing-hajj-steps-and-insights": "/hajj",
  "/a-complete-guide-to-performing-hajj-steps-and-insights": "/hajj",
  "/blog/booking-hajj-from-nasuk-a-guide-for-british-passport-holders": "/hajj",
  "/booking-hajj-from-nasuk-a-guide-for-british-passport-holders": "/hajj",
  "/blog/understanding-the-difference-between-shifting-and-non-shifting-hajj-packages": "/hajj",
  "/understanding-the-difference-between-shifting-and-non-shifting-hajj-packages": "/hajj",
  "/blog/essential-travel-documents-saudi-arabia": "/visa",
  "/essential-travel-documents-saudi-arabia": "/visa",
  "/blog/saudi-stopover-transit-visa": "/visa",
  "/saudi-stopover-transit-visa": "/visa",
  "/blog/standard-airline-baggage-policies-2026": "/v/understanding-airline-baggage-allowances",
  "/standard-airline-baggage-policies-2026": "/v/understanding-airline-baggage-allowances",
  "/blog/a-complete-guide-to-umrah-everything-you-need-to-know-before-your-spiritual-journey": "/v/step-by-step-guide-how-to-perform-umrah",
  "/a-complete-guide-to-umrah-everything-you-need-to-know-before-your-spiritual-journey": "/v/step-by-step-guide-how-to-perform-umrah",
};

/**
 * Returns a clean target redirect path if the incoming pathname matches a legacy route,
 * or null if no redirect is required.
 */
export function getLegacyRedirect(rawPath: string): string | null {
  if (!rawPath) return null;

  let path = rawPath.trim();
  try {
    path = decodeURIComponent(path);
  } catch (e) {
    // ignore decode errors
  }

  // Normalize path: trim whitespace, strip trailing slash (except root)
  path = path.trim();
  if (path.endsWith("/") && path.length > 1) {
    path = path.slice(0, -1);
  }

  // 1. Exact match lookup
  if (EXACT_REDIRECTS[path]) {
    return EXACT_REDIRECTS[path];
  }

  const lower = path.toLowerCase();
  if (EXACT_REDIRECTS[lower]) {
    return EXACT_REDIRECTS[lower];
  }

  // 2. Pattern-based legacy fallbacks
  // Old WordPress theme or API assets
  if (lower.startsWith("/wp-content") || lower.startsWith("/wp-json")) {
    return "/";
  }

  // Malformed crawler query fragments
  if (lower.includes("attr_identifier") || lower === "/$" || lower.startsWith("/)")) {
    return "/";
  }

  // Destination directory fallbacks
  if (lower.startsWith("/destinations")) {
    return "/holiday";
  }

  // Trip tag fallbacks
  if (lower.startsWith("/trip-tag")) {
    return "/umrah";
  }

  // Legacy /blog/:slug routes -> redirect to canonical /v/:slug
  if (lower.startsWith("/blog/") && lower.length > 6) {
    const blogSlug = lower.replace("/blog/", "").trim();
    if (blogSlug) {
      return `/v/${blogSlug}`;
    }
  }

  // Old database CUID IDs (e.g. /v/cmpgxqsbm000114dpublff065)
  if (/^\/v\/c[a-z0-9]{20,30}$/i.test(path)) {
    return "/umrah";
  }

  // Legacy trip URL fallback
  if (lower.startsWith("/trip/")) {
    return "/umrah";
  }

  return null;
}
