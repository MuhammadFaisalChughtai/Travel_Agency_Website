"use server";

import { prisma } from "@/lib/prisma";
import { headers } from "next/headers";
import { getSiteConfig, formatPrice } from "@/lib/siteConfig";

function formatFlightRow(f: any, siteConfig: ReturnType<typeof getSiteConfig>) {
  return {
    id: f.id,
    slug: f.slug,
    airline: f.airline,
    airlineCode: f.airlineCode,
    departure: f.departure,
    departureCode: f.departureCode || "LHR",
    destination: f.destination,
    destinationCode: f.destinationCode || "DXB",
    country: f.country,
    price: formatPrice(f.price, siteConfig),
    baggage: f.baggage || "30kg Checked, 7kg Cabin",
    month: f.month,

    duration: f.duration || "7h 00m",
    isTransit: f.isTransit,
    transitAirport: f.transitAirport,
    transitDuration: f.transitDuration,

    isReturn: f.isReturn,
    returnAirline: f.returnAirline,
    returnAirlineCode: f.returnAirlineCode,
    returnDuration: f.returnDuration,
    returnIsTransit: f.returnIsTransit,
    returnTransitAirport: f.returnTransitAirport,
    returnTransitDuration: f.returnTransitDuration,
    returnBaggage: f.returnBaggage,
    returnAircraft: f.returnAircraft,
  };
}

export async function getMoreFlights(skip: number, take: number) {
  const headersList = headers();
  const domain = headersList.get("x-site-domain");
  const siteConfig = getSiteConfig(domain);

  const flightsData = await prisma.flight.findMany({
    where: { status: "AVAILABLE" },
    orderBy: { createdAt: "desc" },
    skip,
    take,
  });

  return flightsData.map((f) => formatFlightRow(f, siteConfig));
}

export async function searchFlightDeals(
  rawQuery: string,
  skip = 0,
  take = 6
) {
  const headersList = headers();
  const domain = headersList.get("x-site-domain");
  const siteConfig = getSiteConfig(domain);

  const query = (rawQuery || "").trim();

  const whereClause: any = { status: "AVAILABLE" };
  if (query) {
    whereClause.OR = [
      { destination: { contains: query } },
      { destinationCode: { contains: query } },
      { country: { contains: query } },
      { departure: { contains: query } },
      { departureCode: { contains: query } },
      { airline: { contains: query } },
      { month: { contains: query } },
    ];
  }

  const [flightsData, totalCount] = await Promise.all([
    prisma.flight.findMany({
      where: whereClause,
      orderBy: { createdAt: "desc" },
      skip,
      take,
    }),
    prisma.flight.count({ where: whereClause }),
  ]);

  return {
    flights: flightsData.map((f) => formatFlightRow(f, siteConfig)),
    totalCount,
  };
}
