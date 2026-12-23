"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Upload, Link2, CheckCircle, AlertCircle } from "lucide-react";

interface BannerEditorFormProps {
  initialData?: {
    id: string;
    title: string;
    subtitle: string;
    image: string;
    tabId: string;
    sortOrder: number;
    isActive: boolean;
  };
}

export function BannerEditorForm({ initialData }: BannerEditorFormProps) {
  const router = useRouter();

  const [title, setTitle] = useState(initialData?.title || "");
  const [subtitle, setSubtitle] = useState(initialData?.subtitle || "");
  const [tabId, setTabId] = useState(initialData?.tabId || "all");
  const [sortOrder, setSortOrder] = useState(
    initialData?.sortOrder !== undefined ? String(initialData.sortOrder) : "0"
  );
  const [isActive, setIsActive] = useState(initialData?.isActive ?? true);

  const [mediaMode, setMediaMode] = useState<"upload" | "link">(
    initialData?.image ? "link" : "upload"
  );
  const [imageUrl, setImageUrl] = useState(initialData?.image || "");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState(initialData?.image || "");

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const isVideo = /\.(mp4|webm|ogg|mov)(\?|$)/i.test(previewUrl);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
      setPreviewUrl(URL.createObjectURL(file));
      setFeedback(null);
    }
  };

  const handleUrlChange = (val: string) => {
    setImageUrl(val);
    setImageFile(null);
    setPreviewUrl(val.trim());
    setFeedback(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setFeedback(null);

    try {
      let finalMediaUrl = imageUrl.trim();

      if (mediaMode === "upload" && imageFile) {
        const fd = new FormData();
        fd.append("file", imageFile);
        const res = await fetch("/api/upload", { method: "POST", body: fd });
        const data = await res.json();
        if (!res.ok || !data.url) {
          throw new Error(data.error || "File upload failed.");
        }
        finalMediaUrl = data.url;
      }

      if (!finalMediaUrl) {
        throw new Error("Please upload a banner image/video or paste a valid URL.");
      }

      const formData = new FormData();
      formData.append("title", title);
      formData.append("subtitle", subtitle);
      formData.append("image", finalMediaUrl);
      formData.append("tabId", tabId);
      formData.append("sortOrder", sortOrder);
      formData.append("isActive", String(isActive));

      if (initialData?.id) {
        const { updateBanner } = await import("@/app/(admin)/admin/banners/actions");
        await updateBanner(initialData.id, formData);
        setFeedback({ type: "success", text: "Banner updated successfully!" });
        router.push("/admin/banners");
        router.refresh();
      } else {
        const { createBanner } = await import("@/app/(admin)/admin/banners/actions");
        await createBanner(formData);
        setTitle("");
        setSubtitle("");
        setTabId("all");
        setSortOrder("0");
        setIsActive(true);
        setImageUrl("");
        setImageFile(null);
        setPreviewUrl("");
        setFeedback({ type: "success", text: "Banner added successfully!" });
        router.refresh();
      }
    } catch (err: any) {
      setFeedback({
        type: "error",
        text: err.message || "Failed to save banner.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 max-w-4xl">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-1">
            Banner Headline (Title) *
          </label>
          <input
            required
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Global Flight Deals"
            className="block w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-slate-400"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1">
              Show On Section
            </label>
            <select
              value={tabId}
              onChange={(e) => setTabId(e.target.value)}
              className="block w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-slate-400"
            >
              <option value="all">All Sites / Tabs</option>
              <option value="flight">Flights</option>
              <option value="holiday">Holidays</option>
              <option value="umrah">Umrah</option>
              <option value="hajj">Hajj</option>
              <option value="visa">Visa</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1">
              Slide Order
            </label>
            <input
              type="number"
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value)}
              placeholder="0"
              className="block w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-slate-400"
            />
          </div>
        </div>
      </div>

      <div>
        <label className="block text-sm font-semibold text-slate-700 mb-1">
          Banner Subtitle *
        </label>
        <input
          required
          type="text"
          value={subtitle}
          onChange={(e) => setSubtitle(e.target.value)}
          placeholder="e.g. Seamless connections and exclusive fares to take you wherever your heart desires."
          className="block w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-slate-400"
        />
      </div>

      {/* Upload OR Paste Link Selector */}
      <div className="p-5 rounded-xl border border-slate-200 bg-slate-50/70 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <label className="block text-sm font-semibold text-slate-800">
              Banner Image or Video *
            </label>
            <p className="text-xs text-slate-500">
              Upload an image/video directly from your computer or paste an external URL.
            </p>
          </div>

          <div className="inline-flex rounded-lg bg-slate-200/80 p-1">
            <button
              type="button"
              onClick={() => setMediaMode("upload")}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-bold transition-all ${
                mediaMode === "upload"
                  ? "bg-white text-slate-900 shadow-sm"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <Upload className="w-3.5 h-3.5" />
              Upload File
            </button>
            <button
              type="button"
              onClick={() => setMediaMode("link")}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-bold transition-all ${
                mediaMode === "link"
                  ? "bg-white text-slate-900 shadow-sm"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <Link2 className="w-3.5 h-3.5" />
              Paste Link
            </button>
          </div>
        </div>

        {mediaMode === "upload" ? (
          <div>
            <input
              type="file"
              accept="image/*,video/mp4,video/webm"
              onChange={handleFileChange}
              className="block w-full text-sm text-slate-600 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-xs file:font-bold file:bg-slate-900 file:text-white hover:file:bg-slate-700 cursor-pointer"
            />
            <p className="text-xs text-slate-400 mt-1.5">
              Recommended: landscape image (1920×1080 or wider, JPG/PNG/WebP) or muted MP4 video loop.
            </p>
          </div>
        ) : (
          <div>
            <input
              type="text"
              value={imageUrl}
              onChange={(e) => handleUrlChange(e.target.value)}
              placeholder="https://images.unsplash.com/... or /uploads/banner.jpg"
              className="block w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-slate-400"
            />
            <p className="text-xs text-slate-400 mt-1.5">
              Paste any direct image URL (Unsplash, CDN, `/uploads/...`) or `.mp4` video link.
            </p>
          </div>
        )}

        {/* Live Preview */}
        {previewUrl && (
          <div className="relative rounded-xl overflow-hidden border border-slate-200 h-48 bg-slate-900">
            {isVideo ? (
              <video
                src={previewUrl}
                muted
                loop
                autoPlay
                playsInline
                className="w-full h-full object-cover"
              />
            ) : (
              <img
                src={previewUrl}
                alt="Banner preview"
                className="w-full h-full object-cover"
              />
            )}
            <div className="absolute inset-0 bg-gradient-to-b from-black/30 via-transparent to-black/70 flex flex-col items-center justify-center text-center p-4">
              <p className="text-white font-heading font-black text-xl drop-shadow">
                {title || "Banner Headline Preview"}
              </p>
              <p className="text-white/90 text-xs mt-1 max-w-md drop-shadow">
                {subtitle || "Banner subtitle preview will appear here."}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Active Checkbox */}
      <label className="inline-flex items-center gap-2.5 cursor-pointer">
        <input
          type="checkbox"
          checked={isActive}
          onChange={(e) => setIsActive(e.target.checked)}
          className="w-4 h-4 rounded border-slate-300 text-slate-900 focus:ring-slate-500"
        />
        <span className="text-sm font-semibold text-slate-700">
          Active (Display on live website)
        </span>
      </label>

      {feedback && (
        <div
          className={`flex items-center gap-2 rounded-lg px-4 py-3 text-sm font-semibold ${
            feedback.type === "success"
              ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
              : "bg-red-50 text-red-700 border border-red-200"
          }`}
        >
          {feedback.type === "success" ? (
            <CheckCircle className="w-4 h-4 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 shrink-0" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      <div className="flex items-center gap-3">
        <button
          type="submit"
          disabled={isSubmitting}
          className="rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-sm font-bold px-6 py-2.5 transition-colors disabled:opacity-60 shadow-sm"
        >
          {isSubmitting
            ? "Saving..."
            : initialData?.id
              ? "Update Banner"
              : "Add Banner"}
        </button>
        {initialData?.id && (
          <a
            href="/admin/banners"
            className="rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-sm font-semibold px-4 py-2.5 transition-colors"
          >
            Cancel
          </a>
        )}
      </div>
    </form>
  );
}
