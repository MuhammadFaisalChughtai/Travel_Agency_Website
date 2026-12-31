import { HeroSection } from "@/components/home/HeroSection";
import { TrustpilotReviews } from "@/components/home/TrustpilotReviews";
import { HomeBlogSection } from "@/components/home/HomeBlogSection";
import { TrendingFlightsSection } from "@/components/flights/TrendingFlightsSection";
import { FlightDealsSection } from "@/components/flights/FlightDealsSection";
import { PackageCard } from "@/components/umrah/PackageCard";
import { prisma } from "@/lib/prisma";
import { getActiveHeroBanners, HeroBannerItem } from "@/lib/heroBanners";
import { AirlineMarquee } from "@/components/home/AirlineMarquee";
import { headers } from "next/headers";
import { getSiteConfig, formatPrice } from "@/lib/siteConfig";
import type { Metadata } from "next";
import dynamic from "next/dynamic";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

const UmrahBanner = dynamic(
  () => import("@/components/home/UmrahBanner").then((mod) => mod.UmrahBanner),
  { ssr: false }
);

export const metadata: Metadata = {
  title: "Terrific Travel Ltd | Holidays, Umrah & Flights from the UK",
  description:
    "Book unforgettable holidays, low-cost Umrah and Hajj packages, global flights, and premium transport with Terrific Travel Ltd. ATOL protected.",
  alternates: {
    canonical: "https://terrifictravel.co.uk",
  },
  openGraph: {
    title: "Terrific Travel Ltd | Holidays, Umrah & Flights from the UK",
    description:
      "Book unforgettable holidays, low-cost Umrah and Hajj packages, global flights, and premium transport with Terrific Travel Ltd. ATOL protected.",
    url: "https://terrifictravel.co.uk",
  },
  twitter: {
    title: "Terrific Travel Ltd | Holidays, Umrah & Flights from the UK",
    description:
      "Book unforgettable holidays, low-cost Umrah and Hajj packages, global flights, and premium transport with Terrific Travel Ltd. ATOL protected.",
  },
};

// Utility to shuffle an array
function shuffleArray(array: any[]) {
  const newArr = [...array];
  for (let i = newArr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [newArr[i], newArr[j]] = [newArr[j], newArr[i]];
  }
  return newArr;
}
export default async function Home() {
  const headersList = headers();
  const domain = headersList.get("x-site-domain");
  const siteConfig = getSiteConfig(domain);

  let rawTrendingFlights: any[] = [];
  let featuredUmrahPackages: any[] = [];
  let allFlights: any[] = [];
  let featuredHolidayPackages: any[] = [];
  let featuredHajjPackages: any[] = [];
  let latestBlogs: any[] = [];

  let allBlogs: any[] = [];
  let heroBanners: HeroBannerItem[] = [];

  try {
    heroBanners = await getActiveHeroBanners();
    if (siteConfig.allowedTabs.includes("flight")) {
      rawTrendingFlights = await (prisma as any).trendingFlight.findMany({
        orderBy: { createdAt: "desc" },
      });
      allFlights = await prisma.flight.findMany({
        where: { status: "AVAILABLE" },
        select: {
          id: true,
          airline: true,
          departure: true,
          departureCode: true,
          destination: true,
          country: true,
          slug: true,
          price: true,
          createdAt: true,
        },
        orderBy: { createdAt: "desc" },
      });
    }

    if (siteConfig.allowedTabs.includes("umrah")) {
      featuredUmrahPackages = await prisma.package.findMany({
        where: { type: { in: ["UMRAH", "Cruise_Umrah"] } },
        orderBy: { createdAt: "desc" },
        take: 6,
      });
    }

    if (siteConfig.allowedTabs.includes("holiday")) {
      featuredHolidayPackages = await prisma.package.findMany({
        where: { type: "HOLIDAY" },
        orderBy: { createdAt: "desc" },
        take: 6,
      });
    }

    allBlogs = await prisma.blog.findMany();
  } catch (dbError) {
    console.warn("Database connection warning (falling back to static defaults):", dbError);
  }

  const trendingFlights = rawTrendingFlights.map((flight: any) => ({
    ...flight,
    price: formatPrice(flight.price, siteConfig),
    originalPrice: formatPrice(flight.price * 1.25, siteConfig),
  }));

  const formattedUmrahPackages = featuredUmrahPackages.map((pkg: any) => {
    let image = "";
    try {
      const images = JSON.parse(pkg.images);
      image = images[0] || "";
    } catch (e) {
      image = pkg.images;
    }

    return {
      id: pkg.id,
      title: pkg.title,
      image,
      stars: pkg.stars || 3,
      price: formatPrice(pkg.price, siteConfig),
      detailsUrl: `/v/${pkg.slug || pkg.id}`,
      isSold: pkg.isSold,
      travelDates: pkg.travelDates,
    };
  });

  const formattedHolidayPackages = featuredHolidayPackages.map((pkg: any) => {
    let image = "";
    try {
      const images = JSON.parse(pkg.images);
      image = images[0] || "";
    } catch (e) {
      image = pkg.images;
    }

    return {
      id: pkg.id,
      title: pkg.title,
      image,
      stars: pkg.stars || 4,
      price: formatPrice(pkg.price, siteConfig),
      detailsUrl: `/v/${pkg.slug || pkg.id}`,
      isSold: pkg.isSold,
      travelDates: pkg.travelDates,
    };
  });

  // Group by category and take up to 6 random blogs per category
  const blogsByCategory: Record<string, any[]> = {};
  allBlogs.forEach((blog: any) => {
    if (!blogsByCategory[blog.category]) {
      blogsByCategory[blog.category] = [];
    }
    blogsByCategory[blog.category].push(blog);
  });

  // Shuffle and slice
  for (const cat in blogsByCategory) {
    blogsByCategory[cat] = shuffleArray(blogsByCategory[cat]).slice(0, 6);
  }

  return (
    <div className="flex flex-col min-h-screen">
      <HeroSection banners={heroBanners} />

      {/* Trending Flights Section */}
      {siteConfig.allowedTabs.includes("flight") &&
        trendingFlights.length > 0 && (
          <div className="bg-white">
            <TrendingFlightsSection routes={trendingFlights} />
          </div>
        )}

      {/* Flight Deals By Country Section */}
      {siteConfig.allowedTabs.includes("flight") && allFlights.length > 0 && (
        <FlightDealsSection flights={allFlights} />
      )}
      {/* Featured Holiday Packages Section */}
      {siteConfig.allowedTabs.includes("holiday") &&
        formattedHolidayPackages.length > 0 && (
          <section className="py-24 bg-slate-50">
            <div className="max-w-7xl mx-auto px-6 lg:px-8">
              <div className="text-center space-y-4 mb-16 flex flex-col items-center">
                <span className="inline-block px-4 py-1.5 rounded-full bg-[#eed6c4]/20 border border-[#eed6c4]/40 text-[#6b4f4f] text-[10px] md:text-[11px] font-extrabold uppercase tracking-[0.2em]">
                  Luxury Getaways
                </span>
                <h2 className="text-3xl md:text-4xl font-heading font-black text-[#483434] tracking-tight">
                  Featured Holiday Packages
                </h2>
                <p className="text-base text-slate-600 font-medium max-w-2xl mx-auto leading-relaxed">
                  Discover breathtaking destinations and handpicked luxury
                  holiday experiences.
                </p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {formattedHolidayPackages.map((pkg: any) => (
                  <PackageCard
                    key={pkg.id}
                    title={pkg.title}
                    image={pkg.image}
                    stars={pkg.stars}
                    price={pkg.price}
                    detailsUrl={pkg.detailsUrl}
                    isSold={pkg.isSold}
                  />
                ))}
              </div>
              <div className="flex justify-center mt-12">
                <Link
                  href="/holiday"
                  className="px-8 py-3.5 bg-[#6b4f4f] hover:bg-[#483434] text-[#fff3e4] text-xs font-extrabold uppercase tracking-widest transition-all duration-300 rounded-2xl shadow-md hover:shadow-lg border border-[#eed6c4]/30 flex items-center gap-2"
                >
                  <span>View All Holiday Packages</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </section>
        )}

      {/* Featured Packages Section */}
      {siteConfig.allowedTabs.includes("umrah") &&
        formattedUmrahPackages.length > 0 && (
          <>
            <UmrahBanner />
            <section className="py-24 bg-white">
            <div className="max-w-7xl mx-auto px-6 lg:px-8">
              <div className="text-center space-y-4 mb-16 flex flex-col items-center">
                <span className="inline-block px-4 py-1.5 rounded-full bg-[#eed6c4]/20 border border-[#eed6c4]/40 text-[#6b4f4f] text-[10px] md:text-[11px] font-extrabold uppercase tracking-[0.2em]">
                  Spiritual Journeys
                </span>
                <h2 className="text-3xl md:text-4xl font-heading font-black text-[#483434] tracking-tight">
                  Featured Umrah Packages
                </h2>
                <p className="text-base text-slate-600 font-medium max-w-2xl mx-auto leading-relaxed">
                  Explore our handpicked selection of premium spiritual journeys
                  at the lowest prices.
                </p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {formattedUmrahPackages.map((pkg: any) => (
                  <PackageCard
                    key={pkg.id}
                    title={pkg.title}
                    image={pkg.image}
                    stars={pkg.stars}
                    price={pkg.price}
                    detailsUrl={pkg.detailsUrl}
                    isSold={pkg.isSold}
                  />
                ))}
              </div>
              <div className="flex justify-center mt-12">
                <Link
                  href="/umrah"
                  className="px-8 py-3.5 bg-[#6b4f4f] hover:bg-[#483434] text-[#fff3e4] text-xs font-extrabold uppercase tracking-widest transition-all duration-300 rounded-2xl shadow-md hover:shadow-lg border border-[#eed6c4]/30 flex items-center gap-2"
                >
                  <span>View All Umrah Packages</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </section>
          </>
        )}

      {/* Blog Section grouped by Categories */}
      <HomeBlogSection blogsByCategory={blogsByCategory} />

      {/* Airline Partners */}
      {siteConfig.allowedTabs.includes("flight") && <AirlineMarquee />}

      {/* Trustpilot Reviews Section */}
      <TrustpilotReviews />
    </div>
  );
}
