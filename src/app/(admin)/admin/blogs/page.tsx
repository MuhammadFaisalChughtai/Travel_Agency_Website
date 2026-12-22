import { prisma } from "@/lib/prisma";
import { deleteBlog } from "./actions";
import { BlogEditorForm } from "@/components/admin/BlogEditorForm";
import { AdminSearchBar } from "@/components/admin/AdminSearchBar";
import Link from "next/link";
import { Pagination } from "@/components/admin/Pagination";

const PAGE_SIZE = 10;

function extractSearchToken(rawQuery: string): string {
  const trimmed = rawQuery.trim();
  if (!trimmed) return "";

  try {
    if (/^https?:\/\//i.test(trimmed)) {
      const parsed = new URL(trimmed);
      const segments = parsed.pathname.split("/").filter(Boolean);
      if (segments.length > 0) {
        return decodeURIComponent(segments[segments.length - 1]);
      }
    }
  } catch {
    // ignore
  }

  if (trimmed.includes("/")) {
    const cleanPath = trimmed.split(/[?#]/)[0];
    const segments = cleanPath.split("/").filter(Boolean);
    if (segments.length > 0) {
      return decodeURIComponent(segments[segments.length - 1]);
    }
  }

  return trimmed;
}

export default async function AdminBlogsPage({
  searchParams,
}: {
  searchParams: { page?: string; q?: string };
}) {
  const page = parseInt(searchParams.page || "1") || 1;
  const skip = (page - 1) * PAGE_SIZE;
  const rawQuery = (searchParams.q || "").trim();
  const extractedToken = extractSearchToken(rawQuery);

  const whereClause: any = {};
  if (rawQuery) {
    const terms = Array.from(new Set([rawQuery, extractedToken].filter(Boolean)));
    whereClause.OR = terms.flatMap((term) => [
      { title: { contains: term } },
      { slug: { contains: term } },
      { category: { contains: term } },
      { id: { contains: term } },
    ]);
  }

  const [blogs, totalBlogs] = await Promise.all([
    prisma.blog.findMany({
      where: whereClause,
      orderBy: { createdAt: "desc" },
      skip,
      take: PAGE_SIZE,
    }),
    prisma.blog.count({ where: whereClause }),
  ]);

  const totalPages = Math.ceil(totalBlogs / PAGE_SIZE);

  return (
    <div>
      <div className="sm:flex sm:items-center">
        <div className="sm:flex-auto">
          <h1 className="text-2xl font-bold font-heading text-slate-900">Blogs</h1>
          <p className="mt-2 text-sm text-slate-700">
            Manage your blog posts here.
          </p>
        </div>
      </div>

      <div className="mt-8 bg-slate-50 p-6 shadow-sm border border-slate-200 sm:rounded-2xl">
        <h2 className="text-lg font-bold mb-6 font-heading text-slate-900 border-b pb-4">Add New Blog</h2>
        <BlogEditorForm />
      </div>

      <div id="blogs-list" className="mt-8 bg-white shadow-sm rounded-xl border border-slate-200 overflow-hidden scroll-mt-6">
        <div className="px-6 py-4 border-b border-slate-200 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <h2 className="text-lg font-bold text-slate-900 shrink-0">
            All Blogs{" "}
            <span className="text-slate-400 font-normal text-sm">
              ({totalBlogs})
            </span>
          </h2>
          <AdminSearchBar
            basePath="/admin/blogs"
            anchorId="blogs-list"
            initialQuery={rawQuery}
            placeholder="Search by blog title, category, or paste URL / slug..."
          />
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200">
            <thead className="bg-slate-50">
              <tr>
                <th className="py-3.5 pl-6 pr-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Title</th>
                <th className="px-3 py-3.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Category</th>
                <th className="px-3 py-3.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Date</th>
                <th className="px-3 py-3.5 text-right text-xs font-semibold text-slate-500 uppercase tracking-wider pr-6">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {blogs.map((blog: any) => (
                <tr key={blog.id} className="hover:bg-slate-50 transition-colors">
                  <td className="py-4 pl-6 pr-3 text-sm font-semibold text-slate-900">
                    <div className="line-clamp-1">{blog.title}</div>
                    {blog.slug && (
                      <span className="block text-[11px] text-slate-400 font-mono truncate max-w-md">
                        /v/{blog.slug}
                      </span>
                    )}
                  </td>
                  <td className="whitespace-nowrap px-3 py-4 text-sm text-slate-500">{blog.category}</td>
                  <td className="whitespace-nowrap px-3 py-4 text-sm text-slate-500">{blog.date}</td>
                  <td className="whitespace-nowrap px-3 py-4 text-sm text-right pr-6">
                    <div className="flex justify-end items-center gap-4">
                      <Link href={`/admin/blogs/${blog.id}`} className="text-indigo-600 hover:text-indigo-900 font-medium">Edit</Link>
                      {blog.slug && (
                        <a
                          href={`/v/${blog.slug}`}
                          target="_blank"
                          className="text-slate-600 hover:text-slate-900 font-medium"
                        >
                          Preview
                        </a>
                      )}
                      <form action={async () => {
                        "use server";
                        await deleteBlog(blog.id);
                      }}>
                        <button type="submit" className="text-red-600 hover:text-red-900 font-medium">Delete</button>
                      </form>
                    </div>
                  </td>
                </tr>
              ))}
              {blogs.length === 0 && (
                <tr>
                  <td colSpan={4} className="py-8 text-center text-sm text-slate-500">
                    {rawQuery
                      ? "No blogs matched your search. Try a different title, category, URL, or slug."
                      : "No blogs found."}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
          <Pagination
            currentPage={page}
            totalPages={totalPages}
            basePath="/admin/blogs"
            queryParams={{ q: rawQuery || undefined }}
          />
        </div>
      </div>
    </div>
  );
}
