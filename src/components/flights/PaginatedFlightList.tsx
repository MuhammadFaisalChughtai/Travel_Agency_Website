"use client";

import { useState, useEffect, useRef } from "react";
import { FlightListCard } from "./FlightListCard";
import { getMoreFlights, searchFlightDeals } from "@/app/actions/flights";
import { Button } from "@/components/ui/Button";
import { Search, X } from "lucide-react";

interface PaginatedFlightListProps {
  initialFlights: any[];
  totalFlightsCount: number;
}

export function PaginatedFlightList({
  initialFlights,
  totalFlightsCount,
}: PaginatedFlightListProps) {
  const [flights, setFlights] = useState(initialFlights);
  const [totalCount, setTotalCount] = useState(totalFlightsCount);
  const [searchQuery, setSearchQuery] = useState("");
  const [isSearching, setIsSearching] = useState(false);
  const [loading, setLoading] = useState(false);
  const isFirstRender = useRef(true);

  // Debounced database search across all available flight deals
  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }

    const trimmed = searchQuery.trim();
    if (!trimmed) {
      setFlights(initialFlights);
      setTotalCount(totalFlightsCount);
      setIsSearching(false);
      return;
    }

    let cancelled = false;
    const timer = setTimeout(async () => {
      setIsSearching(true);
      try {
        const res = await searchFlightDeals(trimmed, 0, 6);
        if (!cancelled) {
          setFlights(res.flights);
          setTotalCount(res.totalCount);
        }
      } catch (err) {
        console.error("Failed to search flights:", err);
      } finally {
        if (!cancelled) setIsSearching(false);
      }
    }, 300);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [searchQuery, initialFlights, totalFlightsCount]);

  const handleLoadMore = async () => {
    setLoading(true);
    try {
      const trimmed = searchQuery.trim();
      if (trimmed) {
        const res = await searchFlightDeals(trimmed, flights.length, 6);
        setFlights((prev) => [...prev, ...res.flights]);
        setTotalCount(res.totalCount);
      } else {
        const newFlights = await getMoreFlights(flights.length, 6);
        setFlights((prev) => [...prev, ...newFlights]);
      }
    } catch (err) {
      console.error("Failed to load more flights:", err);
    } finally {
      setLoading(false);
    }
  };

  const hasMore = flights.length < totalCount;

  return (
    <div className="flex flex-col items-center w-full">
      {/* Search Bar for Top Flight Deals */}
      <div className="w-full max-w-xl mb-8">
        <div className="relative">
          <Search className="w-4 h-4 text-[#6b4f4f] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search destination, airport, country, or airline (e.g. Jeddah, Dubai, MAN)..."
            aria-label="Search top flight deals"
            className="w-full pl-11 pr-10 py-3.5 rounded-full bg-white border border-[#eed6c4] text-sm text-[#483434] placeholder:text-slate-400 shadow-sm focus:outline-none focus:ring-2 focus:ring-[#6b4f4f]/30 focus:border-[#6b4f4f] transition-all"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              aria-label="Clear flight search"
              className="absolute right-3.5 top-1/2 -translate-y-1/2 p-1 rounded-full text-slate-400 hover:text-[#483434] hover:bg-[#f5f0eb] transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
        {searchQuery.trim() && (
          <p className="text-center text-xs text-slate-500 mt-2">
            {isSearching
              ? "Searching flight deals..."
              : `Found ${totalCount} flight deal${totalCount === 1 ? "" : "s"} for "${searchQuery.trim()}"`}
          </p>
        )}
      </div>

      {flights.length === 0 ? (
        <div className="w-full max-w-lg bg-white rounded-2xl border border-[#eed6c4]/60 p-10 text-center space-y-3 shadow-sm">
          <p className="text-base font-heading font-bold text-[#483434]">
            No matching flight deals found
          </p>
          <p className="text-xs text-slate-500">
            Try searching another city, country, airport code, or airline — or clear your search to browse all deals.
          </p>
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              className="inline-flex items-center px-5 py-2 rounded-full bg-[#6b4f4f] hover:bg-[#483434] text-white text-xs font-bold uppercase tracking-wider transition-colors"
            >
              Clear Search
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-x-6 gap-y-4 w-full">
          {flights.map((flight) => (
            <FlightListCard key={flight.id} {...flight} />
          ))}
        </div>
      )}

      {hasMore && (
        <div className="mt-8">
          <Button
            onClick={handleLoadMore}
            disabled={loading}
            className="px-8 h-[50px] rounded-full bg-[#6b4f4f] hover:bg-[#483434] text-white text-[10px] font-extrabold uppercase tracking-widest transition-all duration-300 shadow-md"
          >
            {loading ? "Loading..." : "Load More Flights"}
          </Button>
        </div>
      )}
    </div>
  );
}
