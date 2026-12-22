"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Search, X } from "lucide-react";

interface FlightSearchBarProps {
  initialQuery?: string;
  initialTrip?: string;
}

export function FlightSearchBar({
  initialQuery = "",
  initialTrip = "",
}: FlightSearchBarProps) {
  const router = useRouter();
  const [query, setQuery] = useState(initialQuery);
  const [trip, setTrip] = useState(initialTrip);

  useEffect(() => {
    setQuery(initialQuery);
  }, [initialQuery]);

  useEffect(() => {
    setTrip(initialTrip);
  }, [initialTrip]);

  const navigateWithFilters = (nextQuery: string, nextTrip: string) => {
    const params = new URLSearchParams();
    if (nextQuery.trim()) params.set("q", nextQuery.trim());
    if (nextTrip) params.set("trip", nextTrip);
    const qs = params.toString();
    router.push(qs ? `/admin/flights?${qs}#flights-list` : "/admin/flights#flights-list");
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    navigateWithFilters(query, trip);
  };

  const handleClear = () => {
    setQuery("");
    setTrip("");
    router.push("/admin/flights#flights-list");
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
          placeholder="Search by airline, destination, or paste URL / slug..."
          className="w-full pl-9 pr-8 py-2 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-400 focus:border-slate-400"
        />
        {query && (
          <button
            type="button"
            onClick={() => {
              setQuery("");
              navigateWithFilters("", trip);
            }}
            aria-label="Clear search"
            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      <select
        value={trip}
        onChange={(e) => {
          const val = e.target.value;
          setTrip(val);
          navigateWithFilters(query, val);
        }}
        className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-slate-400"
      >
        <option value="">All Flights</option>
        <option value="return">Return</option>
        <option value="oneway">One Way</option>
      </select>

      <div className="flex items-center gap-2">
        <button
          type="submit"
          className="px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold uppercase tracking-wider transition-colors whitespace-nowrap"
        >
          Search
        </button>
        {(initialQuery || initialTrip) && (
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
