import { prisma } from "@/lib/prisma";

export interface HeroBannerItem {
  id: string;
  title: string;
  subtitle: string;
  image: string;
  tabId: string;
  sortOrder: number;
  isActive: boolean;
}

export const DEFAULT_HERO_BANNERS: HeroBannerItem[] = [
  {
    id: "default-flights",
    tabId: "flight",
    title: "Global Flight Deals",
    subtitle:
      "Seamless connections and exclusive fares to take you wherever your heart desires.",
    image:
      "https://images.unsplash.com/photo-1436491865332-7a61a109cc05?ixlib=rb-4.0.3&auto=format&fit=crop&w=2074&q=80",
    sortOrder: 0,
    isActive: true,
  },
  {
    id: "default-holidays",
    tabId: "holiday",
    title: "Premium Holiday Packages",
    subtitle:
      "Discover pristine beaches, bustling cities, and serene landscapes crafted just for you.",
    image:
      "https://images.unsplash.com/photo-1499793983690-e29da59ef1c2?ixlib=rb-4.0.3&auto=format&fit=crop&w=2070&q=80",
    sortOrder: 1,
    isActive: true,
  },
  {
    id: "default-honeymoon",
    tabId: "holiday",
    title: "Romantic Honeymoons",
    subtitle:
      "Begin your forever in the world's most romantic and breathtaking destinations.",
    image:
      "https://images.unsplash.com/photo-1454391304352-2bf4678b1a7a?ixlib=rb-4.0.3&auto=format&fit=crop&w=2070&q=80",
    sortOrder: 2,
    isActive: true,
  },
  {
    id: "default-umrah",
    tabId: "umrah",
    title: "Spiritual Umrah Journeys",
    subtitle:
      "Experience profound tranquility with our meticulously planned spiritual packages.",
    image:
      "https://images.unsplash.com/photo-1591604129939-f1efa4d9f7fa?ixlib=rb-4.0.3&auto=format&fit=crop&w=2070&q=80",
    sortOrder: 3,
    isActive: true,
  },
];

let ensureTablePromise: Promise<void> | null = null;

/**
 * Safely ensures the `HeroBanner` table exists in MySQL on production deploys.
 */
export function ensureHeroBannerTable(): Promise<void> {
  if (!ensureTablePromise) {
    ensureTablePromise = (async () => {
      try {
        await prisma.$executeRawUnsafe(`
          CREATE TABLE IF NOT EXISTS \`HeroBanner\` (
            \`id\` VARCHAR(191) NOT NULL,
            \`title\` VARCHAR(191) NOT NULL,
            \`subtitle\` TEXT NOT NULL,
            \`image\` TEXT NOT NULL,
            \`tabId\` VARCHAR(191) NOT NULL DEFAULT 'flight',
            \`sortOrder\` INT NOT NULL DEFAULT 0,
            \`isActive\` BOOLEAN NOT NULL DEFAULT true,
            \`createdAt\` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
            \`updatedAt\` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
            PRIMARY KEY (\`id\`)
          ) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
        `);
      } catch (err) {
        console.warn("[ensureHeroBannerTable] warning:", err);
        ensureTablePromise = null;
      }
    })();
  }
  return ensureTablePromise;
}

export async function getActiveHeroBanners(): Promise<HeroBannerItem[]> {
  try {
    await ensureHeroBannerTable();
    const banners = await (prisma as any).heroBanner.findMany({
      where: { isActive: true },
      orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
    });
    if (banners && banners.length > 0) {
      return banners;
    }
  } catch (err) {
    console.warn("[getActiveHeroBanners] falling back to defaults:", err);
  }
  return DEFAULT_HERO_BANNERS;
}

export async function seedDefaultBannersIfEmpty(): Promise<void> {
  await ensureHeroBannerTable();
  const count = await (prisma as any).heroBanner.count();
  if (count === 0) {
    for (const b of DEFAULT_HERO_BANNERS) {
      await (prisma as any).heroBanner.create({
        data: {
          title: b.title,
          subtitle: b.subtitle,
          image: b.image,
          tabId: b.tabId,
          sortOrder: b.sortOrder,
          isActive: b.isActive,
        },
      });
    }
  }
}
