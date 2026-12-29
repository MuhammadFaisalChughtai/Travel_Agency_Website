import type { Metadata } from "next";
import { headers } from "next/headers";
import { Plane } from "lucide-react";
import UniversalViewPage, {
  generateMetadata as viewGenerateMetadata,
} from "../../v/[slug]/page";
import { Hero } from "@/components/ui/Hero";
import { HolidayBookingForm } from "@/components/holiday/HolidayBookingForm";
import { HolidayInfoSection } from "@/components/holiday/HolidayInfoSection";
import { HolidayBlogSection } from "@/components/holiday/HolidayBlogSection";
import { FaqAccordion } from "@/components/holiday/FaqAccordion";
import { CategorizedPackagesSection } from "@/components/packages/CategorizedPackagesSection";
import {
  getEffectivePackageCategories,
  normalizeCategoryKey,
  getCategoryMeta,
} from "@/lib/packageCategories";
import { ensurePackageCategoriesColumn } from "@/lib/ensurePackageCategoriesColumn";
import { prisma } from "@/lib/prisma";
import { getSiteConfig, formatPrice } from "@/lib/siteConfig";

const HOLIDAY_SEASON_DESCRIPTIONS: Record<string, string> = {
  EASTER:
    "Book ATOL-protected Easter holiday packages from the UK. Family beach resorts, halal-friendly escapes, and city breaks with flights and hotels included.",
  SUMMER:
    "Discover sun-soaked Summer holiday packages from the UK for families and couples. Spain, Greece, Turkey, Maldives, Dubai & more with low deposits.",
  WINTER:
    "Escape the cold or chase the snow with Winter holiday packages from the UK — Dubai winter sun, Iceland Northern Lights, Swiss Alps & Maldives.",
  CHRISTMAS:
    "Celebrate the festive season with Christmas & New Year holiday packages from the UK. Handpicked luxury resorts, flights, and transfers included.",
  RAMADAN:
    "Peaceful halal-friendly Ramadan holiday packages from the UK to Istanbul, Dubai, Maldives, and Saudi Arabia with flexible flights and hotels.",
  EID:
    "Make memories together with Eid holiday packages from the UK for Eid-ul-Fitr and Eid-ul-Adha. Family-friendly luxury getaways with ATOL protection.",
};

function resolveHolidaySeason(slug: string) {
  const key = normalizeCategoryKey(slug);
  if (!key) return null;
  const meta = getCategoryMeta(key);
  if (!meta) return null;
  if (slug.toLowerCase() !== meta.slug) return null;
  return { key, meta };
}

export async function generateMetadata({
  params,
}: {
  params: { id: string };
}): Promise<Metadata> {
  const resolved = resolveHolidaySeason(params.id);
  if (resolved) {
    const { key, meta } = resolved;
    const title = `${meta.holidayLabel} 2026/27 from UK | Terrific Travel Ltd`;
    const description =
      HOLIDAY_SEASON_DESCRIPTIONS[key] ||
      `Tailored ${meta.holidayLabel} from the UK with return flights, hotels, and ATOL protection.`;
    const canonicalUrl = `https://terrifictravel.co.uk/holiday/${meta.slug}`;

    return {
      title,
      description,
      alternates: { canonical: canonicalUrl },
      openGraph: { title, description, url: canonicalUrl },
      twitter: { title, description },
    };
  }

  return viewGenerateMetadata({ params: { slug: params.id } });
}

export default async function HolidayDynamicPage({
  params,
  searchParams,
}: {
  params: { id: string };
  searchParams?: { stars?: string };
}) {
  const resolved = resolveHolidaySeason(params.id);
  if (!resolved) {
    return <UniversalViewPage params={{ slug: params.id }} />;
  }

  const { key, meta } = resolved;
  const headersList = headers();
  const domain = headersList.get("x-site-domain");
  const siteConfig = getSiteConfig(domain);

  await ensurePackageCategoriesColumn();

  const packages = await prisma.package.findMany({
    where: { type: "HOLIDAY" },
    orderBy: { createdAt: "desc" },
  });

  const formattedPackages = packages.map((pkg) => {
    let image = "";
    try {
      const images = JSON.parse(pkg.images);
      image = images[0] || "";
    } catch {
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
      categories: getEffectivePackageCategories(pkg),
    };
  });

  let blogs = await prisma.blog.findMany({
    where: { category: { contains: "Holiday" } },
    orderBy: { createdAt: "desc" },
    take: 3,
  });

  if (blogs.length < 3) {
    const existingIds = blogs.map((b) => b.id);
    const fallbackBlogs = await prisma.blog.findMany({
      where: { id: { notIn: existingIds } },
      take: 3 - blogs.length,
      orderBy: { createdAt: "desc" },
    });
    blogs = [...blogs, ...fallbackBlogs];
  }

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: "https://terrifictravel.co.uk" },
      { "@type": "ListItem", position: 2, name: "Holiday Packages", item: "https://terrifictravel.co.uk/holiday" },
      {
        "@type": "ListItem",
        position: 3,
        name: meta.holidayLabel,
        item: `https://terrifictravel.co.uk/holiday/${meta.slug}`,
      },
    ],
  };

  return (
    <div className="flex flex-col min-h-screen bg-[#f5f0eb]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />

      <Hero
        backgroundImage="https://images.unsplash.com/photo-1514282401047-d79a71a590e8?ixlib=rb-4.0.3&auto=format&fit=crop&w=2000&q=80"
        badgeText={meta.holidaySubtitle}
        badgeIcon={<Plane className="w-3.5 h-3.5 text-[#eed6c4]" />}
        title={
          <>
            {meta.shortLabel}{" "}
            <span className="text-[#eed6c4] font-black drop-shadow-[0_2px_10px_rgba(238,214,196,0.2)]">
              Holiday
            </span>{" "}
            Packages
          </>
        }
        description={
          HOLIDAY_SEASON_DESCRIPTIONS[key] ||
          "Discover the world's most breathtaking destinations. Handpicked holiday experiences tailored just for you."
        }
        showTrustpilot={true}
        trustpilotLabel="Travellers"
      />

      <HolidayBookingForm />

      <div className="py-8 bg-[#f5f0eb]">
        <CategorizedPackagesSection
          mode="HOLIDAY"
          theme="terrific"
          packages={formattedPackages}
          initialCategory={key}
          initialStars={searchParams?.stars}
        />
      </div>

      <HolidayInfoSection />
      <HolidayBlogSection blogs={blogs} />
      <FaqAccordion />
    </div>
  );
}
