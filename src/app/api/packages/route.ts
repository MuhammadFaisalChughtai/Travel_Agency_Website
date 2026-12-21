import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { ensurePackageCategoriesColumn } from "@/lib/ensurePackageCategoriesColumn";
import {
  getEffectivePackageCategories,
  normalizeCategoryKey,
  serializePackageCategories,
} from "@/lib/packageCategories";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    await ensurePackageCategoriesColumn();
    const { searchParams } = new URL(request.url);
    const type = searchParams.get("type"); // HOLIDAY, UMRAH, HAJJ, Cruise_Umrah
    const categoryParam = searchParams.get("category");
    const starsParam = searchParams.get("stars");

    const whereClause: any = {};
    if (type) whereClause.type = type;
    if (starsParam) {
      const parsedStars = parseInt(starsParam, 10);
      if (!Number.isNaN(parsedStars)) {
        whereClause.stars = parsedStars;
      }
    }

    const packages = await prisma.package.findMany({
      where: Object.keys(whereClause).length > 0 ? whereClause : undefined,
      orderBy: { createdAt: "desc" },
    });

    const normalizedCategory = normalizeCategoryKey(categoryParam);
    const enriched = packages
      .map((pkg) => ({
        ...pkg,
        effectiveCategories: getEffectivePackageCategories(pkg),
      }))
      .filter((pkg) =>
        normalizedCategory
          ? pkg.effectiveCategories.includes(normalizedCategory)
          : true,
      );

    return NextResponse.json(enriched);
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to fetch packages" },
      { status: 500 },
    );
  }
}

import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";

export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await ensurePackageCategoriesColumn();
    const body = await request.json();

    if (!body.title) {
      return NextResponse.json({ error: "Title is required" }, { status: 400 });
    }

    const slug = body.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)+/g, "");

    const existingPackage = await prisma.package.findUnique({
      where: { slug },
    });

    if (existingPackage) {
      return NextResponse.json(
        {
          error:
            "A package with this name already exists. Please insert a different name.",
        },
        { status: 400 },
      );
    }

    const newPackage = await prisma.package.create({
      data: {
        title: body.title,
        slug: slug,
        type: body.type,
        destination: body.destination,
        duration: body.duration,
        price: parseFloat(body.price),
        description: body.description,
        includedServices: body.includedServices, // should be JSON string
        images: body.images || "[]",
        travelDates: body.travelDates,
        availability: body.availability ?? true,
        stars: body.stars ? parseInt(body.stars, 10) : 3,
        categories: serializePackageCategories(body.categories),
      },
    });
    return NextResponse.json(newPackage, { status: 201 });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: "Failed to create package" },
      { status: 500 },
    );
  }
}
