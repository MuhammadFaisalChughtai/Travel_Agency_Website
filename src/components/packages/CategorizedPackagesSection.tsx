"use client";

import { useMemo, useState, useEffect } from "react";
import {
  LayoutGrid,
  Sun,
  Snowflake,
  Gift,
  Moon,
  Star,
  Calendar,
  CalendarDays,
  Compass,
  RotateCcw,
  Award,
} from "lucide-react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { PackageCarousel as TerrificCarousel } from "@/components/umrah/PackageCarousel";
import { PackageCarousel as RoadToUmrahCarousel } from "@/components/roadtoumrah/umrah/PackageCarousel";
import {
  PACKAGE_CATEGORIES,
  PackageCategoryKey,
  normalizeCategoryKey,
  getCategoryMeta,
} from "@/lib/packageCategories";

const TerrificCruiseGrid = dynamic(
  () =>
    import("@/components/umrah/CruisePackagesGrid").then(
      (mod) => mod.CruisePackagesGrid
    ),
  { ssr: false }
);

const RoadToUmrahCruiseGrid = dynamic(
  () =>
    import("@/components/roadtoumrah/umrah/CruisePackagesGrid").then(
      (mod) => mod.CruisePackagesGrid
    ),
  { ssr: false }
);

export interface CategorizedPackageItem {
  id: string;
  title: string;
  image: string;
  stars: number;
  price: string;
  detailsUrl: string;
  isSold?: boolean;
  travelDates?: string;
  categories: PackageCategoryKey[];
}

interface CategorizedPackagesSectionProps {
  mode: "UMRAH" | "HOLIDAY";
  theme?: "terrific" | "roadtoumrah";
  packages: CategorizedPackageItem[];
  cruisePackages?: CategorizedPackageItem[];
  initialCategory?: string;
  initialStars?: string;
}

const CATEGORY_ICONS: Record<PackageCategoryKey, React.ComponentType<{ className?: string }>> = {
  EASTER: Calendar,
  SUMMER: Sun,
  WINTER: Snowflake,
  CHRISTMAS: Gift,
  RAMADAN: Moon,
  EID: Award,
};

export function CategorizedPackagesSection({
  mode,
  theme = "terrific",
  packages,
  cruisePackages = [],
  initialCategory,
  initialStars,
}: CategorizedPackagesSectionProps) {
  const [selectedCategory, setSelectedCategory] = useState<PackageCategoryKey | "ALL">(() => {
    return normalizeCategoryKey(initialCategory) || "ALL";
  });

  const [selectedStars, setSelectedStars] = useState<string>(() => {
    if (initialStars && ["3", "4", "5", "CRUISE"].includes(initialStars.toUpperCase())) {
      return initialStars.toUpperCase();
    }
    return "ALL";
  });

  // Sync URL query params when filters change
  useEffect(() => {
    if (typeof window === "undefined") return;
    const url = new URL(window.location.href);
    if (selectedCategory === "ALL") {
      url.searchParams.delete("category");
    } else {
      const catMeta = getCategoryMeta(selectedCategory);
      const querySlug =
        mode === "UMRAH" && catMeta?.umrahSlug
          ? catMeta.umrahSlug
          : selectedCategory.toLowerCase();
      url.searchParams.set("category", querySlug);
    }
    if (selectedStars === "ALL") {
      url.searchParams.delete("stars");
    } else {
      url.searchParams.set("stars", selectedStars.toLowerCase());
    }
    window.history.replaceState({}, "", url.toString());
  }, [selectedCategory, selectedStars]);

  // Also react if user clicks a navbar dropdown link that changes initialCategory prop
  useEffect(() => {
    const normalized = normalizeCategoryKey(initialCategory);
    setSelectedCategory(normalized || "ALL");
  }, [initialCategory]);

  const isRoad = theme === "roadtoumrah";
  const Carousel = isRoad ? RoadToUmrahCarousel : TerrificCarousel;
  const CruiseGrid = isRoad ? RoadToUmrahCruiseGrid : TerrificCruiseGrid;

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {
      ALL: packages.length + cruisePackages.length,
    };
    for (const cat of PACKAGE_CATEGORIES) {
      const regularCount = packages.filter((p) => p.categories.includes(cat.key)).length;
      const cruiseCount = cruisePackages.filter((p) => p.categories.includes(cat.key)).length;
      counts[cat.key] = regularCount + cruiseCount;
    }
    return counts;
  }, [packages, cruisePackages]);

  const filteredRegular = useMemo(() => {
    return packages.filter((pkg) => {
      const catMatch =
        selectedCategory === "ALL" || pkg.categories.includes(selectedCategory);
      if (!catMatch) return false;
      if (selectedStars === "CRUISE") return false;
      if (selectedStars !== "ALL") {
        return pkg.stars === parseInt(selectedStars, 10);
      }
      return true;
    });
  }, [packages, selectedCategory, selectedStars]);

  const filteredCruise = useMemo(() => {
    if (selectedStars !== "ALL" && selectedStars !== "CRUISE") return [];
    return cruisePackages.filter(
      (pkg) =>
        selectedCategory === "ALL" || pkg.categories.includes(selectedCategory)
    );
  }, [cruisePackages, selectedCategory, selectedStars]);

  const availableStarTiers = useMemo(() => {
    const set = new Set<number>();
    packages.forEach((p) => {
      if (p.stars) set.add(p.stars);
    });
    return [3, 4, 5].filter((s) => set.has(s));
  }, [packages]);

  const activeCategoryMeta =
    selectedCategory !== "ALL" ? getCategoryMeta(selectedCategory) : null;

  const activeDisplayShort = activeCategoryMeta
    ? mode === "UMRAH" && activeCategoryMeta.umrahShortLabel
      ? activeCategoryMeta.umrahShortLabel
      : activeCategoryMeta.shortLabel
    : "";
  const seasonPrefix = activeDisplayShort ? `${activeDisplayShort} ` : "";
  const sectionBaseName = mode === "UMRAH" ? "Umrah Packages" : "Holiday Packages";

  const activePillClass = isRoad
    ? "bg-[#064e3b] text-white border-[#064e3b] shadow-md"
    : "bg-[#6b4f4f] text-[#fff3e4] border-[#6b4f4f] shadow-md";

  const inactivePillClass = isRoad
    ? "bg-white text-[#064e3b] border-[#064e3b]/20 hover:border-[#064e3b]/50 hover:bg-[#064e3b]/5"
    : "bg-white text-[#483434] border-[#eed6c4] hover:border-[#6b4f4f]/50 hover:bg-[#fff3e4]/60";

  const starActiveClass = isRoad
    ? "bg-[#d4af37] text-[#064e3b] border-[#d4af37] font-black"
    : "bg-[#483434] text-[#fff3e4] border-[#483434] font-black";

  const starInactiveClass = isRoad
    ? "bg-white/80 text-[#064e3b] border-[#064e3b]/20 hover:bg-[#064e3b]/5"
    : "bg-white/80 text-[#6b4f4f] border-[#eed6c4] hover:bg-[#fff3e4]";

  const totalMatching = filteredRegular.length + filteredCruise.length;

  const threeStar = filteredRegular.filter((p) => p.stars === 3);
  const fourStar = filteredRegular.filter((p) => p.stars === 4);
  const fiveStar = filteredRegular.filter((p) => p.stars === 5);

  return (
    <div id="packages-catalog" className="py-6">
      {/* Category & Star Filter Panel */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-8">
        <div
          className={`rounded-3xl p-5 sm:p-6 border shadow-sm ${
            isRoad
              ? "bg-white/90 border-[#d4af37]/30"
              : "bg-white/90 border-[#eed6c4]/70"
          }`}
        >
          <div className="text-center mb-4">
            <span
              className={`inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.2em] px-3 py-1 rounded-full ${
                isRoad
                  ? "bg-[#064e3b]/10 text-[#064e3b]"
                  : "bg-[#fff3e4] text-[#6b4f4f] border border-[#eed6c4]/60"
              }`}
            >
              <Compass className="w-3 h-3" />
              Browse By Season &amp; Occasion
            </span>
          </div>

          {/* Seasonal Category Pills */}
          <div className="flex flex-wrap items-center justify-center gap-2">
            <button
              type="button"
              onClick={() => setSelectedCategory("ALL")}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-bold border transition-all duration-200 ${
                selectedCategory === "ALL" ? activePillClass : inactivePillClass
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span>{mode === "UMRAH" ? "All Umrah" : "All Holidays"}</span>
              <span
                className={`text-[10px] px-1.5 py-0.5 rounded-full ${
                  selectedCategory === "ALL"
                    ? "bg-white/20 text-current"
                    : "bg-black/5 text-current"
                }`}
              >
                {categoryCounts.ALL}
              </span>
            </button>

            {PACKAGE_CATEGORIES.map((cat) => {
              const Icon =
                mode === "UMRAH" && cat.key === "CHRISTMAS"
                  ? CalendarDays
                  : CATEGORY_ICONS[cat.key];
              const isActive = selectedCategory === cat.key;
              const shortText =
                mode === "UMRAH" && cat.umrahShortLabel
                  ? cat.umrahShortLabel
                  : cat.shortLabel;
              const label =
                mode === "UMRAH"
                  ? `${shortText} Umrah`
                  : `${shortText} Holidays`;
              const count = categoryCounts[cat.key] || 0;

              return (
                <button
                  key={cat.key}
                  type="button"
                  onClick={() => setSelectedCategory(cat.key)}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-bold border transition-all duration-200 ${
                    isActive ? activePillClass : inactivePillClass
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{label}</span>
                  <span
                    className={`text-[10px] px-1.5 py-0.5 rounded-full ${
                      isActive
                        ? "bg-white/20 text-current"
                        : "bg-black/5 text-current"
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Star Rating Sub-filter */}
          {(availableStarTiers.length > 1 || cruisePackages.length > 0) && (
            <div className="mt-4 pt-4 border-t border-black/5 flex flex-wrap items-center justify-center gap-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 mr-1">
                Filter Rating:
              </span>
              <button
                type="button"
                onClick={() => setSelectedStars("ALL")}
                className={`px-3 py-1.5 rounded-full text-xs border transition-all ${
                  selectedStars === "ALL" ? starActiveClass : starInactiveClass
                }`}
              >
                All Ratings
              </button>
              {availableStarTiers.map((tier) => (
                <button
                  key={tier}
                  type="button"
                  onClick={() => setSelectedStars(String(tier))}
                  className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs border transition-all ${
                    selectedStars === String(tier)
                      ? starActiveClass
                      : starInactiveClass
                  }`}
                >
                  <Star className="w-3 h-3 fill-current" />
                  <span>{tier} Star</span>
                </button>
              ))}
              {cruisePackages.length > 0 && (
                <button
                  type="button"
                  onClick={() => setSelectedStars("CRUISE")}
                  className={`px-3 py-1.5 rounded-full text-xs border transition-all ${
                    selectedStars === "CRUISE" ? starActiveClass : starInactiveClass
                  }`}
                >
                  Cruise Umrah
                </button>
              )}
              {(selectedCategory !== "ALL" || selectedStars !== "ALL") && (
                <button
                  type="button"
                  onClick={() => {
                    setSelectedCategory("ALL");
                    setSelectedStars("ALL");
                  }}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-semibold text-slate-500 hover:text-slate-800 transition-colors"
                >
                  <RotateCcw className="w-3 h-3" />
                  Reset
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Empty state if a specific combination has 0 packages */}
      {totalMatching === 0 ? (
        <div className="max-w-2xl mx-auto px-4 py-12 text-center">
          <div className="bg-white rounded-3xl p-8 border border-[#eed6c4]/60 shadow-sm">
            <h3 className="text-xl font-heading font-black text-[#483434] mb-2">
              No {seasonPrefix}
              {selectedStars !== "ALL" && selectedStars !== "CRUISE"
                ? `${selectedStars} Star `
                : ""}
              {sectionBaseName} listed right now
            </h3>
            <p className="text-sm text-slate-600 mb-6">
              Our travel specialists can build a bespoke{" "}
              <strong>
                {seasonPrefix}
                {sectionBaseName}
              </strong>{" "}
              itinerary tailored to your preferred dates and budget.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory("ALL");
                  setSelectedStars("ALL");
                }}
                className={`px-5 py-2.5 rounded-full text-xs font-bold uppercase tracking-wider border transition-all ${activePillClass}`}
              >
                View All {sectionBaseName}
              </button>
              <Link
                href="/contact"
                className="px-5 py-2.5 rounded-full text-xs font-bold uppercase tracking-wider border border-[#6b4f4f]/30 text-[#483434] hover:bg-[#fff3e4] transition-all"
              >
                Request Custom Quote
              </Link>
            </div>
          </div>
        </div>
      ) : mode === "UMRAH" ? (
        <div>
          {/* 3 Star Umrah */}
          {threeStar.length > 0 && (
            <Carousel
              key={`umrah-3-${selectedCategory}-${selectedStars}`}
              title={`3 Star ${seasonPrefix}Umrah Packages`}
              subtitle={activeCategoryMeta ? activeCategoryMeta.umrahSubtitle : "All-Inclusive"}
              packages={threeStar}
            />
          )}

          {/* 4 Star Umrah */}
          {fourStar.length > 0 && (
            <div className="mt-8 bg-accent-light py-8 border-y border-accent/20">
              <Carousel
                key={`umrah-4-${selectedCategory}-${selectedStars}`}
                title={`4 Star ${seasonPrefix}Umrah Packages`}
                subtitle={activeCategoryMeta ? activeCategoryMeta.umrahSubtitle : "All-Inclusive"}
                packages={fourStar}
              />
            </div>
          )}

          {/* 5 Star Umrah */}
          {fiveStar.length > 0 && (
            <div className="mt-8 py-8 bg-background">
              <Carousel
                key={`umrah-5-${selectedCategory}-${selectedStars}`}
                title={`5 Star ${seasonPrefix}Umrah Packages`}
                subtitle={
                  activeCategoryMeta
                    ? activeCategoryMeta.umrahSubtitle
                    : "Premium All-Inclusive"
                }
                packages={fiveStar}
              />
            </div>
          )}

          {/* Cruise Umrah */}
          {filteredCruise.length > 0 && (
            <div
              className={`mt-16 py-12 bg-background border-t ${
                isRoad ? "border-[#d4af37]/40" : "border-[#eed6c4]/40"
              }`}
            >
              <div className="max-w-7xl mx-auto px-6 lg:px-8 mb-10 text-center">
                <span
                  className={`inline-block px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-[0.2em] mb-3 border ${
                    isRoad
                      ? "bg-[#064e3b]/10 text-[#064e3b] border-[#d4af37]/40"
                      : "bg-[#fff3e4] text-[#6b4f4f] border-[#eed6c4]/40"
                  }`}
                >
                  Luxury Cruises
                </span>
                <h3
                  className={`text-3xl font-heading font-black tracking-tight ${
                    isRoad ? "text-[#064e3b]" : "text-[#483434]"
                  }`}
                >
                  {seasonPrefix}Cruise Umrah Packages
                </h3>
                <div
                  className={`h-[2px] w-12 mx-auto mt-3 rounded-full ${
                    isRoad ? "bg-[#064e3b]/30" : "bg-[#6b4f4f]/30"
                  }`}
                ></div>
              </div>
              <CruiseGrid packages={filteredCruise} />
            </div>
          )}
        </div>
      ) : (
        <div>
          {/* HOLIDAY MODE */}
          <Carousel
            key={`holiday-${selectedCategory}-${selectedStars}`}
            title={
              selectedStars !== "ALL"
                ? `${selectedStars} Star ${seasonPrefix}Holiday Packages`
                : activeCategoryMeta
                  ? activeCategoryMeta.holidayLabel
                  : "Featured Holiday Packages"
            }
            subtitle={
              activeCategoryMeta
                ? activeCategoryMeta.holidaySubtitle
                : "Curated Seasonal Escapes"
            }
            packages={filteredRegular}
          />
        </div>
      )}
    </div>
  );
}
