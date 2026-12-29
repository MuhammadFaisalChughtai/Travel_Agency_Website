"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import { ChevronRight, ChevronDown } from "lucide-react";

type Flight = {
  id: string;
  airline: string;
  destination: string;
  country: string | null;
  slug: string | null;
  price: number;
  month: string | null;
  createdAt: Date;
};

const INITIAL_COUNTRIES = 8;
const COUNTRIES_STEP = 6;
const INITIAL_FLIGHTS = 5;
const FLIGHTS_STEP = 5;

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

  const [activeCountry, setActiveCountry] = useState(allCountries[0] || "Other");
  const [visibleCountriesCount, setVisibleCountriesCount] = useState(INITIAL_COUNTRIES);
  const [visibleFlightsCount, setVisibleFlightsCount] = useState(INITIAL_FLIGHTS);

  const visibleCountries = allCountries.slice(0, visibleCountriesCount);
  const hasMoreCountries = visibleCountriesCount < allCountries.length;

  // All flights for the active country
  const countryFlights = useMemo(() => {
    return flights.filter((f) => (f.country || "Other") === activeCountry);
  }, [flights, activeCountry]);

  const displayedFlights = countryFlights.slice(0, visibleFlightsCount);
  const hasMoreFlights = visibleFlightsCount < countryFlights.length;

  const handleSelectCountry = (country: string) => {
    setActiveCountry(country);
    setVisibleFlightsCount(INITIAL_FLIGHTS);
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
            {visibleCountries.map((country) => {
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
                  <span>{country} Flights</span>
                  {isActive && <ChevronRight className="w-4 h-4 text-[#eed6c4]" />}
                </button>
              );
            })}

            {hasMoreCountries && (
              <button
                type="button"
                onClick={() =>
                  setVisibleCountriesCount((prev) =>
                    Math.min(prev + COUNTRIES_STEP, allCountries.length)
                  )
                }
                className="mt-2 w-full flex items-center justify-center gap-1.5 px-4 py-3 rounded-xl border border-[#eed6c4] bg-white text-[#6b4f4f] hover:bg-[#fff3e4] hover:text-[#483434] text-xs font-extrabold uppercase tracking-wider transition-all shadow-sm"
              >
                <span>Load More Countries</span>
                <span className="text-[10px] opacity-75">
                  (+{allCountries.length - visibleCountriesCount})
                </span>
                <ChevronDown className="w-3.5 h-3.5" />
              </button>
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
                          {flight.destination}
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
                <div>
                  {hasMoreFlights && (
                    <button
                      type="button"
                      onClick={() =>
                        setVisibleFlightsCount((prev) =>
                          Math.min(prev + FLIGHTS_STEP, countryFlights.length)
                        )
                      }
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-[#6b4f4f]/30 bg-[#fff3e4] text-[#483434] text-[10px] font-extrabold uppercase tracking-widest hover:bg-[#eed6c4]/50 transition-all duration-300"
                    >
                      <span>Load More Deals</span>
                      <span className="opacity-75 font-semibold">
                        ({displayedFlights.length} of {countryFlights.length})
                      </span>
                      <ChevronDown className="w-3.5 h-3.5" />
                    </button>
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
