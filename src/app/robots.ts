import { MetadataRoute } from "next";
import { headers } from "next/headers";

export const dynamic = 'force-dynamic';

export default function robots(): MetadataRoute.Robots {
  const headersList = headers();
  const host = (headersList.get("x-forwarded-host") || headersList.get("host") || "").toLowerCase();

  // If request is made to any internal service/API/admin subdomains, completely disallow crawling
  const isServiceSubdomain =
    host.startsWith("cdn.") ||
    host.startsWith("crm.") ||
    host.startsWith("api.") ||
    host.startsWith("n8n.") ||
    host.startsWith("opensign.") ||
    host.includes("cdn.terrifictravel.co.uk") ||
    host.includes("crm.terrifictravel.co.uk") ||
    host.includes("api.terrifictravel.co.uk") ||
    host.includes("n8n.terrifictravel.co.uk") ||
    host.includes("opensign.terrifictravel.co.uk");

  if (isServiceSubdomain) {
    return {
      rules: {
        userAgent: "*",
        disallow: ["/"],
      },
    };
  }

  if (host.includes("roadtoumrah")) {
    return {
      rules: {
        userAgent: "*",
        allow: ["/"],
        disallow: [
          "/admin",
          "/admin/",
          "/api",
          "/api/",
          "/login",
          "/forgot-password",
          "/reset-password",
          "/_next/static/media/",
          "/*?*travolo*",
        ],
      },
      sitemap: "https://roadtoumrah.co.uk/sitemap.xml",
    };
  }

  return {
    rules: {
      userAgent: "*",
      allow: ["/"],
      disallow: [
        "/admin",
        "/admin/",
        "/api",
        "/api/",
        "/login",
        "/forgot-password",
        "/reset-password",
        "/_next/static/media/",
        "/*?*travolo*",
      ],
    },
    sitemap: "https://terrifictravel.co.uk/sitemap.xml",
  };
}
