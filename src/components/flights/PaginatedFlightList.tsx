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
      {/* Highlighted Search Bar for Top Flight Deals */}
      <div className="w-full max-w-2xl mb-10">
        <div className="rounded-2xl bg-[#fff3e4] border-2 border-[#6b4f4f]/40 p-2 shadow-lg shadow-[#483434]/10 focus-within:border-[#483434] focus-within:ring-4 focus-within:ring-[#eed6c4]/60 transition-all">
          <div className="relative flex items-center bg-white rounded-xl border border-[#eed6c4]">
            <span className="ml-2.5 flex items-center justify-center w-9 h-9 rounded-lg bg-[#483434] text-[#fff3e4] shrink-0">
              <Search className="w-4 h-4" />
            </span>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search destination, airport, country, or airline (e.g. Jeddah, Dubai, MAN)..."
              aria-label="Search top flight deals"
              className="w-full px-3.5 py-3.5 bg-transparent text-sm sm:text-base font-semibold text-[#382626] placeholder:text-[#6b4f4f]/65 placeholder:font-medium focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                aria-label="Clear flight search"
                className="mr-2.5 p-1.5 rounded-lg bg-[#f5f0eb] text-[#483434] hover:bg-[#eed6c4] transition-colors shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
          <div className="flex flex-wrap items-center justify-center gap-1.5 pt-2.5 pb-1 px-1">
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#6b4f4f] mr-1">
              Popular:
            </span>
            {["Jeddah", "Riyadh", "Dubai", "Islamabad", "Istanbul", "Lagos"].map((city) => (
              <button
                key={city}
                type="button"
                onClick={() => setSearchQuery(city)}
                className={`px-2.5 py-1 rounded-full text-[11px] font-bold border transition-all ${
                  searchQuery.toLowerCase() === city.toLowerCase()
                    ? "bg-[#483434] text-[#fff3e4] border-[#483434]"
                    : "bg-white text-[#483434] border-[#eed6c4] hover:border-[#6b4f4f] hover:bg-[#f5f0eb]"
                }`}
              >
                {city}
              </button>
            ))}
          </div>
        </div>
        {searchQuery.trim() && (
          <p className="text-center text-xs font-semibold text-[#6b4f4f] mt-2.5">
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
