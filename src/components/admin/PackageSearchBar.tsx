"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Search, X } from "lucide-react";

interface PackageSearchBarProps {
  initialQuery?: string;
  initialType?: string;
}

export function PackageSearchBar({
  initialQuery = "",
  initialType = "",
}: PackageSearchBarProps) {
  const router = useRouter();
  const [query, setQuery] = useState(initialQuery);
  const [type, setType] = useState(initialType);

  useEffect(() => {
    setQuery(initialQuery);
  }, [initialQuery]);

  useEffect(() => {
    setType(initialType);
  }, [initialType]);

  const navigateWithFilters = (nextQuery: string, nextType: string) => {
    const params = new URLSearchParams();
    if (nextQuery.trim()) params.set("q", nextQuery.trim());
    if (nextType) params.set("type", nextType);
    const qs = params.toString();
    router.push(qs ? `/admin/packages?${qs}#packages-list` : "/admin/packages#packages-list");
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    navigateWithFilters(query, type);
  };

  const handleClear = () => {
    setQuery("");
    setType("");
    router.push("/admin/packages#packages-list");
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
          placeholder="Search by package name or paste URL / slug..."
          className="w-full pl-9 pr-8 py-2 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-400 focus:border-slate-400"
        />
        {query && (
          <button
            type="button"
            onClick={() => {
              setQuery("");
              navigateWithFilters("", type);
            }}
            aria-label="Clear search"
            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      <select
        value={type}
        onChange={(e) => {
          const val = e.target.value;
          setType(val);
          navigateWithFilters(query, val);
        }}
        className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-slate-400"
      >
        <option value="">All Types</option>
        <option value="UMRAH">Umrah</option>
        <option value="Cruise_Umrah">Cruise Umrah</option>
        <option value="HOLIDAY">Holiday</option>
        <option value="HAJJ">Hajj</option>
      </select>

      <div className="flex items-center gap-2">
        <button
          type="submit"
          className="px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold uppercase tracking-wider transition-colors whitespace-nowrap"
        >
          Search
        </button>
        {(initialQuery || initialType) && (
          <button
            type="button"
            onClick={handleClear}
            className="px-3 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-600 text-xs font-semibold transition-colors whitespace-nowrap"
          >
            Reset
          </button>
        )}
      </div>
    </form>
  );
}
