import { Hero } from "@/components/ui/Hero";
import { Plane } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { HolidayBookingForm } from "@/components/holiday/HolidayBookingForm";
import { HolidayInfoSection } from "@/components/holiday/HolidayInfoSection";
import { HolidayBlogSection } from "@/components/holiday/HolidayBlogSection";
import { FaqAccordion } from "@/components/holiday/FaqAccordion";
import { CategorizedPackagesSection } from "@/components/packages/CategorizedPackagesSection";
import { getEffectivePackageCategories } from "@/lib/packageCategories";
import { ensurePackageCategoriesColumn } from "@/lib/ensurePackageCategoriesColumn";
import { headers } from "next/headers";
import { getSiteConfig, formatPrice } from "@/lib/siteConfig";

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Holiday Packages | Terrific Travel Ltd",
  description:
    "Discover the world's most breathtaking destinations. Handpicked luxury holiday experiences tailored just for you.",
  openGraph: {
    title: "Holiday Packages | Terrific Travel Ltd",
    description: "Discover the world's most breathtaking destinations. Handpicked luxury holiday experiences tailored just for you.",
    url: "https://terrifictravel.co.uk/holiday",
  },
  alternates: {
    canonical: "https://terrifictravel.co.uk/holiday",
  },
  twitter: {
    title: "Holiday Packages | Terrific Travel Ltd",
    description: "Discover the world's most breathtaking destinations. Handpicked luxury holiday experiences tailored just for you.",
  },
};



export default async function PackagesPage({
  searchParams,
}: {
  searchParams?: { category?: string; stars?: string };
}) {
  const headersList = headers();
  const domain = headersList.get("x-site-domain");
  const siteConfig = getSiteConfig(domain);

  await ensurePackageCategoriesColumn();

  let packages = await prisma.package.findMany({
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

  return (
    <div className="flex flex-col min-h-screen bg-[#f5f0eb]">
      {/* Hero Banner */}
      <Hero
        backgroundImage="https://images.unsplash.com/photo-1514282401047-d79a71a590e8?ixlib=rb-4.0.3&auto=format&fit=crop&w=2000&q=80"
        badgeText="Bespoke Travel Curation"
        badgeIcon={<Plane className="w-3.5 h-3.5 text-[#eed6c4]" />}
        title={
          <>
            Tailored{" "}
            <span className="text-[#eed6c4] font-black drop-shadow-[0_2px_10px_rgba(238,214,196,0.2)]">
              Holiday
            </span>{" "}
            Packages
          </>
        }
        description="Discover the world's most breathtaking destinations. Handpicked holiday experiences tailored just for you."
        showTrustpilot={true}
        trustpilotLabel="Travellers"
      />

      {/* Floating Booking Form */}
      <HolidayBookingForm />

      <div className="py-8 bg-[#f5f0eb]">
        <CategorizedPackagesSection
          mode="HOLIDAY"
          theme="terrific"
          packages={formattedPackages}
          initialCategory={searchParams?.category}
          initialStars={searchParams?.stars}
        />
      </div>

      {/* Information Section */}
      <HolidayInfoSection />

      {/* Blog Guides and Journals Section */}
      <HolidayBlogSection blogs={blogs} />

      {/* FAQs Section */}
      <FaqAccordion />
    </div>
  );
}
