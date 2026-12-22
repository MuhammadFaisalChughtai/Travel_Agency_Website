import { Hero } from "@/components/ui/Hero";
import { Award } from "lucide-react";
import { UmrahBookingForm } from "@/components/umrah/UmrahBookingForm";
import { UmrahInfoSection } from "@/components/umrah/UmrahInfoSection";
import { UmrahBlogSection } from "@/components/umrah/UmrahBlogSection";
import { FaqAccordion } from "@/components/umrah/FaqAccordion";
import { CategorizedPackagesSection } from "@/components/packages/CategorizedPackagesSection";
import { getEffectivePackageCategories } from "@/lib/packageCategories";
import { ensurePackageCategoriesColumn } from "@/lib/ensurePackageCategoriesColumn";
import { prisma } from "@/lib/prisma";
import { headers } from "next/headers";
import { getSiteConfig, formatPrice } from "@/lib/siteConfig";

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Umrah Packages | Terrific Travel Ltd",
  description:
    "Affordable Umrah packages from the UK for families, groups, and individuals. Our all-inclusive deals cover flights, hotels, visas, and transport.",
  openGraph: {
    title: "Umrah Packages | Terrific Travel Ltd",
    description:
      "Affordable Umrah packages from the UK for families, groups, and individuals. Our all-inclusive deals cover flights, hotels, visas, and transport.",
    url: "https://terrifictravel.co.uk/umrah",
  },
  alternates: {
    canonical: "https://terrifictravel.co.uk/umrah",
  },
  twitter: {
    title: "Umrah Packages | Terrific Travel Ltd",
    description:
      "Affordable Umrah packages from the UK for families, groups, and individuals. Our all-inclusive deals cover flights, hotels, visas, and transport.",
  },
};

export default async function UmrahPage({
  searchParams,
}: {
  searchParams?: { category?: string; stars?: string };
}) {
  const headersList = headers();
  const domain = headersList.get("x-site-domain");
  const siteConfig = getSiteConfig(domain);

  await ensurePackageCategoriesColumn();

  const allPackages = await prisma.package.findMany({
    where: { type: "UMRAH" },
    orderBy: { createdAt: "desc" },
  });

  const formattedUmrahPackages = allPackages.map((pkg) => {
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
      stars: pkg.stars || 3,
      price: formatPrice(pkg.price, siteConfig),
      detailsUrl: `/v/${pkg.slug || pkg.id}`,
      isSold: pkg.isSold,
      travelDates: pkg.travelDates,
      categories: getEffectivePackageCategories(pkg),
    };
  });

  const rawCruisePackages = await prisma.package.findMany({
    where: { type: "Cruise_Umrah" },
    orderBy: { createdAt: "desc" },
  });

  const cruisePackages = rawCruisePackages.map((pkg) => {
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
      stars: pkg.stars || 5,
      price: formatPrice(pkg.price, siteConfig),
      detailsUrl: `/v/${pkg.slug || pkg.id}`,
      isSold: pkg.isSold,
      travelDates: pkg.travelDates,
      categories: getEffectivePackageCategories(pkg),
    };
  });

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

  return (
    <div className="flex flex-col min-h-screen bg-background">
      {/* Hero Banner */}
      <Hero
        backgroundImage="https://images.unsplash.com/photo-1591604129939-f1efa4d9f7fa?ixlib=rb-4.0.3&auto=format&fit=crop&w=2000&q=80"
        badgeText="Sacred Journeys 2026"
        badgeIcon={<Award className="w-3.5 h-3.5 text-[#eed6c4]" />}
        title={
          <>
            Elite{" "}
            <span className="text-[#eed6c4] font-black drop-shadow-[0_2px_10px_rgba(238,214,196,0.2)]">
              Umrah
            </span>{" "}
            Packages
          </>
        }
        description="Experience spiritual fulfillment with bespoke travel curation, premium accommodations steps from the Haram, and VIP logistics."
        showTrustpilot={true}
      />

      {/* Floating Booking Form */}
      <UmrahBookingForm />

      <div className="py-8 bg-background">
        <CategorizedPackagesSection
          mode="UMRAH"
          theme="terrific"
          packages={formattedUmrahPackages}
          cruisePackages={cruisePackages}
          initialCategory={searchParams?.category}
          initialStars={searchParams?.stars}
        />
      </div>

      {/* Information Section */}
      <UmrahInfoSection />

      {/* Blog Guides and Journals Section */}
      <UmrahBlogSection blogs={blogs} />

      {/* FAQs Section */}
      <FaqAccordion />
    </div>
  );
}
