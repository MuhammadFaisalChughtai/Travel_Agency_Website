"use client";

import React, { useState, useMemo, useEffect } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight, Search, X } from "lucide-react";
import { useSiteConfig } from "@/components/SiteProvider";
import { formatPrice } from "@/lib/siteConfig";

type Flight = {
  id: string;
  airline: string;
  departure?: string | null;
  departureCode?: string | null;
  destination: string;
  country: string | null;
  slug: string | null;
  price: number;
  month?: string | null;
  createdAt: Date;
};

const COUNTRIES_PER_PAGE = 8;
const FLIGHTS_PER_PAGE = 5;

export function FlightDealsSection({ flights }: { flights: Flight[] }) {
  const siteConfig = useSiteConfig();
  const [searchQuery, setSearchQuery] = useState("");
  const trimmedQuery = searchQuery.trim().toLowerCase();

  // Filter flights when searching by destination, country, departure airport, or airline
  const matchingFlights = useMemo(() => {
    if (!trimmedQuery) return flights;
    return flights.filter((f) => {
      const haystack = [
        f.destination,
        f.country || "",
        f.departure || "",
        f.departureCode || "",
        f.airline || "",
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(trimmedQuery);
    });
  }, [flights, trimmedQuery]);

  // Extract and group countries from matching flights sorted by count descending
  const allCountries = useMemo(() => {
    const counts = matchingFlights.reduce((acc, flight) => {
      const c = flight.country || "Other";
      acc[c] = (acc[c] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    return Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .map(([country]) => country);
  }, [matchingFlights]);

  const [countryPage, setCountryPage] = useState(1);
  const [activeCountry, setActiveCountry] = useState(allCountries[0] || "Other");
  const [flightPage, setFlightPage] = useState(1);
  const [selectedCountryDuringSearch, setSelectedCountryDuringSearch] =
    useState<string | null>(null);

  // Reset pagination ONLY when search query changes
  useEffect(() => {
    setCountryPage(1);
    setFlightPage(1);
    setSelectedCountryDuringSearch(null);
    if (allCountries.length > 0) {
      setActiveCountry((prev) =>
        allCountries.includes(prev) ? prev : allCountries[0]
      );
    }
  }, [trimmedQuery, allCountries]);

  const totalCountryPages = Math.max(
    1,
    Math.ceil(allCountries.length / COUNTRIES_PER_PAGE)
  );
  const paginatedCountries = allCountries.slice(
    (countryPage - 1) * COUNTRIES_PER_PAGE,
    countryPage * COUNTRIES_PER_PAGE
  );

  // When searching, show all matching deals directly unless user picks a specific country;
  // when not searching, show deals for the active country.

  const tableFlights = useMemo(() => {
    if (trimmedQuery && !selectedCountryDuringSearch) {
      return matchingFlights;
    }
    const targetCountry = selectedCountryDuringSearch || activeCountry;
    return matchingFlights.filter(
      (f) => (f.country || "Other") === targetCountry
    );
  }, [matchingFlights, trimmedQuery, selectedCountryDuringSearch, activeCountry]);

  const totalFlightPages = Math.max(
    1,
    Math.ceil(tableFlights.length / FLIGHTS_PER_PAGE)
  );
  const displayedFlights = tableFlights.slice(
    (flightPage - 1) * FLIGHTS_PER_PAGE,
    flightPage * FLIGHTS_PER_PAGE
  );

  const handleSelectCountry = (country: string) => {
    setActiveCountry(country);
    if (trimmedQuery) {
      setSelectedCountryDuringSearch(country);
    }
    setFlightPage(1);
  };

  const handleCountryPageChange = (nextPage: number) => {
    const clamped = Math.max(1, Math.min(nextPage, totalCountryPages));
    setCountryPage(clamped);
    const firstOnPage = allCountries[(clamped - 1) * COUNTRIES_PER_PAGE];
    if (firstOnPage) {
      setActiveCountry(firstOnPage);
      if (trimmedQuery) setSelectedCountryDuringSearch(firstOnPage);
      setFlightPage(1);
    }
  };

  if (flights.length === 0) return null;

  const tableHeading =
    trimmedQuery && !selectedCountryDuringSearch
      ? `Search Results for "${searchQuery.trim()}" (${tableFlights.length})`
      : `${selectedCountryDuringSearch || activeCountry} Flight Deals`;

  return (
    <section className="py-16 md:py-24 bg-[#f5f0eb]/30 relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-6 lg:px-8 relative z-10">
        {/* Header Area + Search Input */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div className="text-center md:text-left">
            <span className="inline-block px-4 py-1.5 rounded-full bg-[#eed6c4]/20 border border-[#eed6c4]/40 text-[#6b4f4f] text-[10px] md:text-[11px] font-extrabold uppercase tracking-[0.2em] mb-4">
              Special Offers
            </span>
            <h2 className="text-3xl md:text-4xl font-heading font-black text-[#483434] mb-3 tracking-tight">
              Flight Deals From Major UK Airports
            </h2>
            <p className="text-slate-600 text-sm md:text-base font-medium max-w-2xl">
              Looking for cheap flights or last minute deals from London?
            </p>
          </div>

          {/* Highlighted Destination / Country / Airport Search */}
          <div className="w-full md:w-96 lg:w-[420px] shrink-0">
            <div className="rounded-2xl bg-[#fff3e4] border-2 border-[#6b4f4f]/40 p-1.5 shadow-lg shadow-[#483434]/10 focus-within:border-[#483434] focus-within:ring-4 focus-within:ring-[#eed6c4]/60 transition-all">
              <div className="relative flex items-center bg-white rounded-xl border border-[#eed6c4]">
                <span className="ml-2 flex items-center justify-center w-8 h-8 rounded-lg bg-[#483434] text-[#fff3e4] shrink-0">
                  <Search className="w-4 h-4" />
                </span>
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search destination, country, or airport..."
                  aria-label="Search flight deals by destination, country, or airport"
                  className="w-full px-3 py-3 bg-transparent text-sm font-semibold text-[#382626] placeholder:text-[#6b4f4f]/65 placeholder:font-medium focus:outline-none"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    aria-label="Clear flight search"
                    className="mr-2 p-1.5 rounded-lg bg-[#f5f0eb] text-[#483434] hover:bg-[#eed6c4] transition-colors shrink-0"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-col lg:flex-row gap-8 items-start">
          {/* Sidebar / Country Filters (Left Side) */}
          <div className="w-full lg:w-64 flex-shrink-0 flex flex-col gap-2">
            {trimmedQuery && selectedCountryDuringSearch && (
              <button
                type="button"
                onClick={() => {
                  setSelectedCountryDuringSearch(null);
                  setFlightPage(1);
                }}
                className="w-full flex items-center justify-between px-5 py-3 rounded-xl text-xs font-extrabold uppercase tracking-wider bg-[#fff3e4] text-[#483434] border border-[#eed6c4] hover:bg-[#eed6c4]/40 transition-colors"
              >
                <span>All Matching ({matchingFlights.length})</span>
              </button>
            )}

            {paginatedCountries.map((country) => {
              const isActive = trimmedQuery
                ? selectedCountryDuringSearch === country
                : activeCountry === country;
              return (
                <button
                  key={country}
                  type="button"
                  onClick={() => handleSelectCountry(country)}
                  className={`w-full flex items-center justify-between px-5 py-4 rounded-xl text-sm font-bold transition-all duration-300 ${
                    isActive
                      ? "bg-[#483434] text-white shadow-lg shadow-[#483434]/20"
                      : "bg-transparent text-[#6b4f4f] hover:bg-[#eed6c4]/20"
                  }`}
                >
                  <span className="truncate">{country} Flights</span>
                  {isActive && (
                    <ChevronRight className="w-4 h-4 shrink-0 text-[#eed6c4]" />
                  )}
                </button>
              );
            })}

            {paginatedCountries.length === 0 && (
              <div className="px-4 py-6 rounded-xl bg-white/70 border border-[#eed6c4]/50 text-center text-xs text-slate-500">
                No matching countries found.
              </div>
            )}

            {/* Left / Right Pagination for Countries */}
            {totalCountryPages > 1 && (
              <div className="mt-3 pt-3 border-t border-[#eed6c4]/50 flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => handleCountryPageChange(countryPage - 1)}
                  disabled={countryPage === 1}
                  aria-label="Previous destinations"
                  className="inline-flex items-center justify-center w-9 h-9 rounded-xl border border-[#eed6c4] bg-white text-[#483434] hover:bg-[#fff3e4] disabled:opacity-40 disabled:cursor-not-allowed transition-colors shadow-sm"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <span className="text-xs font-bold text-[#6b4f4f]">
                  {countryPage} / {totalCountryPages}
                </span>
                <button
                  type="button"
                  onClick={() => handleCountryPageChange(countryPage + 1)}
                  disabled={countryPage === totalCountryPages}
                  aria-label="Next destinations"
                  className="inline-flex items-center justify-center w-9 h-9 rounded-xl border border-[#eed6c4] bg-white text-[#483434] hover:bg-[#fff3e4] disabled:opacity-40 disabled:cursor-not-allowed transition-colors shadow-sm"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>

          {/* Table Area (Right Side) */}
          <div className="flex-grow w-full bg-white border border-[#eed6c4]/40 rounded-2xl p-8 shadow-sm">
            <h3 className="text-2xl font-heading font-black text-[#382626] mb-6">
              {tableHeading}
            </h3>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[500px]">
                <thead>
                  <tr className="text-[#6b4f4f] text-xs font-extrabold uppercase tracking-widest border-b-2 border-[#eed6c4]">
                    <th className="pb-4 text-left w-1/3">Destination</th>
                    <th className="pb-4 text-center w-1/3">Deal Found</th>
                    <th className="pb-4 text-right w-1/3">Fare</th>
                  </tr>
                </thead>
                <tbody>
                  {displayedFlights.map((flight, idx) => (
                    <tr
                      key={flight.id}
                      className={`group transition-colors hover:bg-[#f5f0eb]/50 ${
                        idx !== displayedFlights.length - 1
                          ? "border-b border-[#eed6c4]/30"
                          : ""
                      }`}
                    >
                      <td className="py-5">
                        <Link
                          href={`/v/${flight.slug || flight.id}`}
                          className="text-[#6b4f4f] font-bold text-base hover:text-[#483434] transition-colors block"
                        >
                          <span>{flight.destination}</span>
                          {(flight.departure || flight.airline) && (
                            <span className="block text-xs font-medium text-slate-400 mt-0.5">
                              {flight.departure ? `from ${flight.departure}` : ""}
                              {flight.departure && flight.airline ? " · " : ""}
                              {flight.airline ? flight.airline : ""}
                            </span>
                          )}
                        </Link>
                      </td>
                      <td className="py-5 text-center text-slate-500 text-sm font-medium">
                        {new Date(flight.createdAt).toLocaleDateString("en-GB")}
                      </td>
                      <td className="py-5 text-right">
                        <Link
                          href={`/v/${flight.slug || flight.id}`}
                          className="inline-flex items-baseline gap-1 hover:opacity-80 transition-opacity"
                        >
                          <span className="text-slate-400 text-xs font-bold uppercase tracking-wider">
                            fr.
                          </span>
                          <span className="font-heading font-black text-xl text-[#382626]">
                            {formatPrice(flight.price, siteConfig)}
                          </span>
                        </Link>
                      </td>
                    </tr>
                  ))}

                  {displayedFlights.length === 0 && (
                    <tr>
                      <td
                        colSpan={3}
                        className="py-12 text-center text-slate-500 text-sm"
                      >
                        {trimmedQuery
                          ? `No flight deals found for "${searchQuery.trim()}". Try another destination, country, or UK airport.`
                          : "No flights currently available for this country."}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {displayedFlights.length > 0 && (
              <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  {totalFlightPages > 1 && (
                    <>
                      <button
                        type="button"
                        onClick={() => setFlightPage((p) => Math.max(1, p - 1))}
                        disabled={flightPage === 1}
                        aria-label="Previous deals"
                        className="inline-flex items-center justify-center w-9 h-9 rounded-full border border-[#eed6c4] bg-white text-[#483434] hover:bg-[#fff3e4] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                      >
                        <ChevronLeft className="w-4 h-4" />
                      </button>
                      <span className="text-xs font-bold text-[#6b4f4f] px-1">
                        {flightPage} / {totalFlightPages}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setFlightPage((p) => Math.min(totalFlightPages, p + 1))
                        }
                        disabled={flightPage === totalFlightPages}
                        aria-label="Next deals"
                        className="inline-flex items-center justify-center w-9 h-9 rounded-full border border-[#eed6c4] bg-white text-[#483434] hover:bg-[#fff3e4] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </>
                  )}
                </div>

                <Link
                  href="/flights"
                  className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#382626] text-white text-[10px] font-extrabold uppercase tracking-widest hover:bg-[#6b4f4f] transition-all duration-300 shadow-md hover:shadow-lg hover:-translate-y-0.5 group ml-auto"
                >
                  View All Flights
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
