import { MetadataRoute } from "next";
import { headers } from "next/headers";
import { prisma } from "@/lib/prisma";
import { PACKAGE_CATEGORIES } from "@/lib/packageCategories";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const headersList = headers();
  const host =
    headersList.get("x-forwarded-host") || headersList.get("host") || "";

  const isRoadToUmrah = host.includes("roadtoumrah");
  const isTerrificCom = host.includes("terrifictravelltd.com");
  const baseUrl = isRoadToUmrah
    ? "https://roadtoumrah.co.uk"
    : isTerrificCom
      ? "https://terrifictravelltd.com"
      : "https://terrifictravel.co.uk";

  // Static routes specific to each domain
  const routePaths = isRoadToUmrah
    ? [
        "",
        "/about",
        "/contact",
        "/blog",
        "/hajj",
        "/umrah",
        "/transport",
        "/visa",
        "/pay-later",
        "/book",
      ]
    : [
        "",
        "/about",
        "/contact",
        "/blog",
        "/flights",
        "/hajj",
        "/holiday",
        "/umrah",
        "/transport",
        "/visa",
        "/pay-later",
        "/book",
      ];

  const staticRoutes: MetadataRoute.Sitemap = routePaths.map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: route === "" ? "daily" : "weekly",
    priority: route === "" ? 1.0 : 0.85,
  }));

  // Dedicated seasonal SEO landing pages
  const seasonalRoutes: MetadataRoute.Sitemap = [
    ...PACKAGE_CATEGORIES.map((cat) => ({
      url: `${baseUrl}/umrah/${cat.umrahSlug || cat.slug}`,
      lastModified: new Date(),
      changeFrequency: "weekly" as const,
      priority: 0.85,
    })),
    ...(!isRoadToUmrah
      ? PACKAGE_CATEGORIES.map((cat) => ({
          url: `${baseUrl}/holiday/${cat.slug}`,
          lastModified: new Date(),
          changeFrequency: "weekly" as const,
          priority: 0.85,
        }))
      : []),
  ];

  // Dynamic routes from database
  const [packages, blogs, flights, visas, transports] = await Promise.all([
    prisma.package.findMany({
      where: isRoadToUmrah
        ? { type: { in: ["UMRAH", "Cruise_Umrah", "HAJJ"] } }
        : undefined,
      select: { slug: true, id: true, createdAt: true },
    }),
    prisma.blog.findMany({
      select: { slug: true, id: true, updatedAt: true },
    }),
    !isRoadToUmrah
      ? prisma.flight.findMany({
          where: { status: "AVAILABLE", slug: { not: null } },
          select: { slug: true, createdAt: true },
        })
      : Promise.resolve([]),
    prisma.visaService.findMany({
      where: { slug: { not: null } },
      select: { slug: true, updatedAt: true },
    }),
    prisma.transportService.findMany({
      where: { slug: { not: null } },
      select: { slug: true, updatedAt: true },
    }),
  ]);

  const seenUrls = new Set<string>([
    ...staticRoutes.map((r) => r.url),
    ...seasonalRoutes.map((r) => r.url),
  ]);

  const dynamicRoutes: MetadataRoute.Sitemap = [];

  const pushUnique = (
    slug: string | null | undefined,
    lastModified: Date,
    changeFrequency: "weekly" | "monthly",
    priority: number
  ) => {
    const cleanSlug = (slug || "").trim();
    if (!cleanSlug) return;
    const url = `${baseUrl}/v/${cleanSlug}`;
    if (seenUrls.has(url)) return;
    seenUrls.add(url);
    dynamicRoutes.push({ url, lastModified, changeFrequency, priority });
  };

  for (const pkg of packages) {
    pushUnique(pkg.slug || pkg.id, pkg.createdAt, "weekly", 0.75);
  }
  for (const blog of blogs) {
    pushUnique(blog.slug || blog.id, blog.updatedAt, "monthly", 0.65);
  }
  for (const flight of flights) {
    pushUnique(flight.slug, flight.createdAt, "weekly", 0.7);
  }
  for (const visa of visas) {
    pushUnique(visa.slug, visa.updatedAt, "monthly", 0.65);
  }
  for (const transport of transports) {
    pushUnique(transport.slug, transport.updatedAt, "monthly", 0.6);
  }

  return [...staticRoutes, ...seasonalRoutes, ...dynamicRoutes];
}
