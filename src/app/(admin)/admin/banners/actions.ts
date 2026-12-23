"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { ensureHeroBannerTable } from "@/lib/heroBanners";

async function requireAuth() {
  const session = await getServerSession(authOptions);
  if (!session) {
    throw new Error("Unauthorized");
  }
}

function revalidateAll() {
  revalidatePath("/admin/banners");
  revalidatePath("/");
  revalidatePath("/terrific-travel");
  revalidatePath("/road-to-umrah");
}

export async function createBanner(formData: FormData) {
  await requireAuth();
  await ensureHeroBannerTable();

  const title = ((formData.get("title") as string) || "").trim();
  const subtitle = ((formData.get("subtitle") as string) || "").trim();
  const image = ((formData.get("image") as string) || "").trim();
  const tabId = ((formData.get("tabId") as string) || "all").trim();
  const sortOrder = parseInt((formData.get("sortOrder") as string) || "0", 10) || 0;
  const isActive = formData.get("isActive") !== "false";

  if (!title || !image) {
    throw new Error("Title and Banner Image/Video URL are required.");
  }

  await prisma.heroBanner.create({
    data: {
      title,
      subtitle,
      image,
      tabId,
      sortOrder,
      isActive,
    },
  });

  revalidateAll();
}

export async function updateBanner(id: string, formData: FormData) {
  await requireAuth();
  await ensureHeroBannerTable();

  const title = ((formData.get("title") as string) || "").trim();
  const subtitle = ((formData.get("subtitle") as string) || "").trim();
  const image = ((formData.get("image") as string) || "").trim();
  const tabId = ((formData.get("tabId") as string) || "all").trim();
  const sortOrder = parseInt((formData.get("sortOrder") as string) || "0", 10) || 0;
  const isActive = formData.get("isActive") !== "false";

  if (!title || !image) {
    throw new Error("Title and Banner Image/Video URL are required.");
  }

  await prisma.heroBanner.update({
    where: { id },
    data: {
      title,
      subtitle,
      image,
      tabId,
      sortOrder,
      isActive,
    },
  });

  revalidateAll();
}

export async function toggleBannerActive(id: string, nextState: boolean) {
  await requireAuth();
  await ensureHeroBannerTable();

  await prisma.heroBanner.update({
    where: { id },
    data: { isActive: nextState },
  });

  revalidateAll();
}

export async function deleteBanner(id: string) {
  await requireAuth();
  await ensureHeroBannerTable();

  await prisma.heroBanner.delete({ where: { id } });
  revalidateAll();
}
