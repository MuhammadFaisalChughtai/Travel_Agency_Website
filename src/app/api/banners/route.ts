import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { ensureHeroBannerTable, getActiveHeroBanners } from "@/lib/heroBanners";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const banners = await getActiveHeroBanners();
    return NextResponse.json(banners);
  } catch (error) {
    console.error("[GET /api/banners]", error);
    return NextResponse.json(
      { error: "Failed to fetch hero banners" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await ensureHeroBannerTable();
    const body = await request.json();

    if (!body.title || !body.image) {
      return NextResponse.json(
        { error: "Title and banner image/video URL are required." },
        { status: 400 }
      );
    }

    const banner = await prisma.heroBanner.create({
      data: {
        title: String(body.title).trim(),
        subtitle: String(body.subtitle || "").trim(),
        image: String(body.image).trim(),
        tabId: String(body.tabId || "all").trim(),
        sortOrder: Number.isFinite(Number(body.sortOrder))
          ? parseInt(String(body.sortOrder), 10)
          : 0,
        isActive: body.isActive !== false,
      },
    });

    return NextResponse.json(banner, { status: 201 });
  } catch (error) {
    console.error("[POST /api/banners]", error);
    return NextResponse.json(
      { error: "Failed to create hero banner" },
      { status: 500 }
    );
  }
}
