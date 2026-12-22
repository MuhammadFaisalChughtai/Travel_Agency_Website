"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Search, X } from "lucide-react";

interface AdminSearchBarProps {
  basePath: string;
  anchorId?: string;
  initialQuery?: string;
  placeholder?: string;
}

export function AdminSearchBar({
  basePath,
  anchorId,
  initialQuery = "",
  placeholder = "Search by name or paste URL / slug...",
}: AdminSearchBarProps) {
  const router = useRouter();
  const [query, setQuery] = useState(initialQuery);

  useEffect(() => {
    setQuery(initialQuery);
  }, [initialQuery]);

  const navigate = (nextQuery: string) => {
    const hash = anchorId ? `#${anchorId}` : "";
    const trimmed = nextQuery.trim();
    if (trimmed) {
      const params = new URLSearchParams({ q: trimmed });
      router.push(`${basePath}?${params.toString()}${hash}`);
    } else {
      router.push(`${basePath}${hash}`);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    navigate(query);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 w-full lg:w-auto"
    >
      <div className="relative flex-1 sm:w-80 md:w-96">
        <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={placeholder}
          className="w-full pl-9 pr-8 py-2 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-400 focus:border-slate-400"
        />
        {query && (
          <button
            type="button"
            onClick={() => {
              setQuery("");
              navigate("");
            }}
            aria-label="Clear search"
            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      <div className="flex items-center gap-2">
        <button
          type="submit"
          className="px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold uppercase tracking-wider transition-colors whitespace-nowrap"
        >
          Search
        </button>
        {initialQuery && (
          <button
            type="button"
            onClick={() => {
              setQuery("");
              navigate("");
            }}
            className="px-3 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-600 text-xs font-semibold transition-colors whitespace-nowrap"
          >
            Reset
          </button>
        )}
      </div>
    </form>
  );
}
