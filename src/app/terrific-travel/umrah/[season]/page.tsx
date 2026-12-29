import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { headers } from "next/headers";
import { Award } from "lucide-react";
import { Hero } from "@/components/ui/Hero";
import { UmrahBookingForm } from "@/components/umrah/UmrahBookingForm";
import { UmrahInfoSection } from "@/components/umrah/UmrahInfoSection";
import { UmrahBlogSection } from "@/components/umrah/UmrahBlogSection";
import { FaqAccordion } from "@/components/umrah/FaqAccordion";
import { CategorizedPackagesSection } from "@/components/packages/CategorizedPackagesSection";
import {
  PACKAGE_CATEGORIES,
  getEffectivePackageCategories,
  normalizeCategoryKey,
  getCategoryMeta,
} from "@/lib/packageCategories";
import { ensurePackageCategoriesColumn } from "@/lib/ensurePackageCategoriesColumn";
import { prisma } from "@/lib/prisma";
import { getSiteConfig, formatPrice } from "@/lib/siteConfig";

const SEASON_DESCRIPTIONS: Record<string, string> = {
  EASTER:
    "Book all-inclusive Easter Umrah packages from the UK (London, Manchester & Birmingham) with return flights, Makkah & Madinah hotels, Umrah visa, and private transfers. ATOL protected.",
  SUMMER:
    "Affordable Summer Umrah packages from the UK tailored for families during school holidays. Includes return flights, 3★, 4★ & 5★ Haram-view hotels, visas, and ground transport.",
  WINTER:
    "Experience pleasant weather with our Winter Umrah packages from the UK. All-inclusive 3-star, 4-star, and 5-star packages with flexible dates, direct flights, and ATOL protection.",
  CHRISTMAS:
    "Book December Umrah packages from the UK for the December school & winter break. Return flights, visa processing, hotels near Haram, and 24/7 UK support included.",
  RAMADAN:
    "Perform Umrah in the blessed month with our Ramadan Umrah packages from the UK (1st, 2nd & Last Ashra). Includes flights, visa, Suhoor/Iftar hotel options, and Ziyarat.",
  EID:
    "Celebrate Eid-ul-Fitr or Eid-ul-Adha in Makkah and Madinah with our all-inclusive Eid Umrah packages from the UK. Flights, visa, hotels, and transfers included.",
};

function resolveSeason(slug: string) {
  const key = normalizeCategoryKey(slug);
  if (!key) return null;
  const meta = getCategoryMeta(key);
  if (!meta) return null;
  const canonicalSlug = meta.umrahSlug || meta.slug;
  if (slug.toLowerCase() !== canonicalSlug && slug.toLowerCase() !== meta.slug) {
    return null;
  }
  return { key, meta, canonicalSlug };
}

export async function generateMetadata({
  params,
}: {
  params: { season: string };
}): Promise<Metadata> {
  const resolved = resolveSeason(params.season);
  if (!resolved) {
    return { title: "Umrah Packages | Terrific Travel Ltd" };
  }

  const { key, meta, canonicalSlug } = resolved;
  const title = `${meta.umrahLabel} 2026/27 from UK | Terrific Travel Ltd`;
  const description =
    SEASON_DESCRIPTIONS[key] ||
    `All-inclusive ${meta.umrahLabel} from the UK with flights, hotels, visas, and ATOL protection.`;
  const canonicalUrl = `https://terrifictravel.co.uk/umrah/${canonicalSlug}`;

  return {
    title,
    description,
    alternates: { canonical: canonicalUrl },
    openGraph: {
      title,
      description,
      url: canonicalUrl,
    },
    twitter: {
      title,
      description,
    },
  };
}

export default async function SeasonalUmrahPage({
  params,
  searchParams,
}: {
  params: { season: string };
  searchParams?: { stars?: string };
}) {
  const resolved = resolveSeason(params.season);
  if (!resolved) {
    notFound();
  }

  const { key, meta, canonicalSlug } = resolved;

  const headersList = headers();
  const domain = headersList.get("x-site-domain");
  const siteConfig = getSiteConfig(domain);

  await ensurePackageCategoriesColumn();

  const [allPackages, rawCruisePackages] = await Promise.all([
    prisma.package.findMany({
      where: { type: "UMRAH" },
      orderBy: { createdAt: "desc" },
    }),
    prisma.package.findMany({
      where: { type: "Cruise_Umrah" },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  const mapPkg = (pkg: any, fallbackStars: number) => {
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
      stars: pkg.stars || fallbackStars,
      price: formatPrice(pkg.price, siteConfig),
      detailsUrl: `/v/${pkg.slug || pkg.id}`,
      isSold: pkg.isSold,
      travelDates: pkg.travelDates,
      categories: getEffectivePackageCategories(pkg),
    };
  };

  const formattedUmrahPackages = allPackages.map((p) => mapPkg(p, 3));
  const cruisePackages = rawCruisePackages.map((p) => mapPkg(p, 5));

  let blogs = await prisma.blog.findMany({
    where: { category: { contains: "Umrah" } },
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

  const displayName = meta.umrahShortLabel || meta.shortLabel;
  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: "https://terrifictravel.co.uk" },
      { "@type": "ListItem", position: 2, name: "Umrah Packages", item: "https://terrifictravel.co.uk/umrah" },
      {
        "@type": "ListItem",
        position: 3,
        name: meta.umrahLabel,
        item: `https://terrifictravel.co.uk/umrah/${canonicalSlug}`,
      },
    ],
  };

  return (
    <div className="flex flex-col min-h-screen bg-background">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />

      <Hero
        backgroundImage="https://images.unsplash.com/photo-1591604129939-f1efa4d9f7fa?ixlib=rb-4.0.3&auto=format&fit=crop&w=2000&q=80"
        badgeText={meta.umrahSubtitle}
        badgeIcon={<Award className="w-3.5 h-3.5 text-[#eed6c4]" />}
        title={
          <>
            {displayName}{" "}
            <span className="text-[#eed6c4] font-black drop-shadow-[0_2px_10px_rgba(238,214,196,0.2)]">
              Umrah
            </span>{" "}
            Packages
          </>
        }
        description={
          SEASON_DESCRIPTIONS[key] ||
          "All-inclusive Umrah packages from the UK with return flights, hotels near the Haram, visa processing, and ATOL protection."
        }
        showTrustpilot={true}
      />

      <UmrahBookingForm />

      <div className="py-8 bg-background">
        <CategorizedPackagesSection
          mode="UMRAH"
          theme="terrific"
          packages={formattedUmrahPackages}
          cruisePackages={cruisePackages}
          initialCategory={key}
          initialStars={searchParams?.stars}
        />
      </div>

      <UmrahInfoSection />
      <UmrahBlogSection blogs={blogs} />
      <FaqAccordion />
    </div>
  );
}
