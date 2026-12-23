import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { Edit2, Trash2, Eye, EyeOff } from "lucide-react";
import { BannerEditorForm } from "@/components/admin/BannerEditorForm";
import { deleteBanner, toggleBannerActive } from "./actions";
import { seedDefaultBannersIfEmpty } from "@/lib/heroBanners";

export const dynamic = "force-dynamic";

export default async function AdminBannersPage({
  searchParams,
}: {
  searchParams: { editId?: string };
}) {
  await seedDefaultBannersIfEmpty();

  const banners = await prisma.heroBanner.findMany({
    orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
  });

  const bannerToEdit = searchParams.editId
    ? banners.find((b) => b.id === searchParams.editId)
    : undefined;

  return (
    <div>
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold font-heading text-slate-900">
          Homepage Hero Banners
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Manage the dynamic hero carousel banners shown on the homepage. Upload
          images/videos directly or paste any image link.
        </p>
      </div>

      {/* Add / Edit Banner Form */}
      <div
        id="banner-form"
        className={`rounded-xl border p-8 mb-10 shadow-sm ${
          bannerToEdit
            ? "bg-blue-50/70 border-blue-200"
            : "bg-white border-slate-200"
        }`}
      >
        <div className="flex items-center justify-between mb-1">
          <h2 className="text-lg font-bold text-slate-900">
            {bannerToEdit
              ? `Editing Banner: ${bannerToEdit.title}`
              : "Add New Hero Banner"}
          </h2>
          {bannerToEdit && (
            <a
              href="/admin/banners"
              className="text-xs text-slate-600 hover:text-slate-900 font-semibold border border-slate-300 rounded-lg px-3 py-1.5 bg-white transition-colors"
            >
              ✕ Cancel Edit
            </a>
          )}
        </div>
        <p className="text-xs text-slate-400 mb-6">
          Fields marked * are required. Changes go live immediately.
        </p>
        <BannerEditorForm
          key={bannerToEdit?.id || "new"}
          initialData={bannerToEdit}
        />
      </div>

      {/* Banners List */}
      <div className="bg-white shadow-sm rounded-xl border border-slate-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-900">
            All Hero Banners{" "}
            <span className="text-slate-400 font-normal text-sm">
              ({banners.length})
            </span>
          </h2>
        </div>

        {banners.length === 0 ? (
          <div className="py-16 text-center text-slate-400 text-sm">
            No banners configured yet. Add your first banner above.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-6">
            {banners.map((banner) => {
              const isVideo = /\.(mp4|webm|ogg|mov)(\?|$)/i.test(banner.image);
              return (
                <div
                  key={banner.id}
                  className={`rounded-2xl border overflow-hidden shadow-sm flex flex-col ${
                    banner.isActive
                      ? "border-slate-200 bg-white"
                      : "border-slate-200 bg-slate-50 opacity-75"
                  }`}
                >
                  {/* Thumbnail */}
                  <div className="relative h-44 bg-slate-900 overflow-hidden">
                    {isVideo ? (
                      <video
                        src={banner.image}
                        muted
                        loop
                        autoPlay
                        playsInline
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <img
                        src={banner.image}
                        alt={banner.title}
                        className="w-full h-full object-cover"
                      />
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />
                    <div className="absolute top-3 left-3 flex items-center gap-2">
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-black/60 text-white backdrop-blur-sm">
                        Order #{banner.sortOrder}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-white/90 text-slate-800">
                        {banner.tabId}
                      </span>
                    </div>
                    <div className="absolute top-3 right-3">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider ${
                          banner.isActive
                            ? "bg-emerald-500 text-white"
                            : "bg-slate-600 text-white"
                        }`}
                      >
                        {banner.isActive ? "Live" : "Hidden"}
                      </span>
                    </div>
                    <div className="absolute bottom-3 left-4 right-4 text-white">
                      <h3 className="font-heading font-black text-base line-clamp-1">
                        {banner.title}
                      </h3>
                      <p className="text-xs text-white/85 line-clamp-2 mt-0.5">
                        {banner.subtitle}
                      </p>
                    </div>
                  </div>

                  {/* URL & Actions */}
                  <div className="px-4 py-3 flex items-center justify-between gap-3 border-t border-slate-100">
                    <span
                      title={banner.image}
                      className="text-[11px] text-slate-400 font-mono truncate max-w-[200px]"
                    >
                      {banner.image}
                    </span>

                    <div className="flex items-center gap-3 shrink-0">
                      <form
                        action={async () => {
                          "use server";
                          await toggleBannerActive(banner.id, !banner.isActive);
                        }}
                      >
                        <button
                          type="submit"
                          className="text-slate-600 hover:text-slate-900 text-xs font-semibold flex items-center gap-1"
                        >
                          {banner.isActive ? (
                            <>
                              <EyeOff className="w-3.5 h-3.5" />
                              Hide
                            </>
                          ) : (
                            <>
                              <Eye className="w-3.5 h-3.5" />
                              Show
                            </>
                          )}
                        </button>
                      </form>

                      <Link
                        href={`/admin/banners?editId=${banner.id}#banner-form`}
                        className="text-blue-600 hover:text-blue-800 text-xs font-semibold flex items-center gap-1"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                        Edit
                      </Link>

                      <form
                        action={async () => {
                          "use server";
                          await deleteBanner(banner.id);
                        }}
                      >
                        <button
                          type="submit"
                          className="text-red-500 hover:text-red-700 text-xs font-semibold flex items-center gap-1"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          Delete
                        </button>
                      </form>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
