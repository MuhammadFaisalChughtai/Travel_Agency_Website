"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";

type Flight = {
  id: string;
  airline: string;
  departure?: string | null;
  departureCode?: string | null;
  destination: string;
  country: string | null;
  slug: string | null;
  price: number;
  month: string | null;
  createdAt: Date;
};

const COUNTRIES_PER_PAGE = 8;
const FLIGHTS_PER_PAGE = 5;

export function FlightDealsSection({ flights }: { flights: Flight[] }) {
  // Extract and group all countries sorted by count descending
  const allCountries = useMemo(() => {
    const counts = flights.reduce((acc, flight) => {
      const c = flight.country || "Other";
      acc[c] = (acc[c] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    return Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .map(([country]) => country);
  }, [flights]);

  const [countryPage, setCountryPage] = useState(1);
  const [activeCountry, setActiveCountry] = useState(allCountries[0] || "Other");
  const [flightPage, setFlightPage] = useState(1);

  const totalCountryPages = Math.max(
    1,
    Math.ceil(allCountries.length / COUNTRIES_PER_PAGE)
  );
  const paginatedCountries = allCountries.slice(
    (countryPage - 1) * COUNTRIES_PER_PAGE,
    countryPage * COUNTRIES_PER_PAGE
  );

  // All flights for the active country
  const countryFlights = useMemo(() => {
    return flights.filter((f) => (f.country || "Other") === activeCountry);
  }, [flights, activeCountry]);

  const totalFlightPages = Math.max(
    1,
    Math.ceil(countryFlights.length / FLIGHTS_PER_PAGE)
  );
  const displayedFlights = countryFlights.slice(
    (flightPage - 1) * FLIGHTS_PER_PAGE,
    flightPage * FLIGHTS_PER_PAGE
  );

  const handleSelectCountry = (country: string) => {
    setActiveCountry(country);
    setFlightPage(1);
  };

  const handleCountryPageChange = (nextPage: number) => {
    const clamped = Math.max(1, Math.min(nextPage, totalCountryPages));
    setCountryPage(clamped);
    const firstOnPage = allCountries[(clamped - 1) * COUNTRIES_PER_PAGE];
    if (firstOnPage) {
      setActiveCountry(firstOnPage);
      setFlightPage(1);
    }
  };

  if (flights.length === 0) return null;

  return (
    <section className="py-16 md:py-24 bg-[#f5f0eb]/30 relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-6 lg:px-8 relative z-10">
        {/* Header Area */}
        <div className="text-center md:text-left mb-12">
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

        <div className="flex flex-col lg:flex-row gap-8 items-start">
          {/* Sidebar / Country Filters (Left Side) */}
          <div className="w-full lg:w-64 flex-shrink-0 flex flex-col gap-2">
            {paginatedCountries.map((country) => {
              const isActive = activeCountry === country;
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
              {activeCountry} Flight Deals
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
                          {flight.departure && (
                            <span className="block text-xs font-medium text-slate-400 mt-0.5">
                              from {flight.departure}
                            </span>
                          )}
                        </Link>
                      </td>
                      <td className="py-5 text-center text-slate-500 text-sm font-medium">
                        {new Date(flight.createdAt).toLocaleDateString("en-GB")}
                      </td>
                      <td className="py-5 text-right">
                        <span className="text-slate-400 text-xs font-bold uppercase tracking-wider mr-1">
                          fr.
                        </span>
                        <span className="font-heading font-black text-xl text-[#382626]">
                          £{flight.price}
                        </span>
                      </td>
                    </tr>
                  ))}

                  {displayedFlights.length === 0 && (
                    <tr>
                      <td
                        colSpan={3}
                        className="py-12 text-center text-slate-500 text-sm"
                      >
                        No flights currently available for this country.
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
