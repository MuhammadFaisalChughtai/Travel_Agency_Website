import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getLegacyRedirect } from "@/lib/redirects";

export async function middleware(request: NextRequest) {
  // Get hostname (e.g., 'terrifictravelltd.com', 'roadtoumrah.co.uk')
  const hostname =
    request.headers.get("x-forwarded-host") ||
    request.headers.get("host") ||
    "";

  // Clone the request headers
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-site-domain", hostname);

  const url = request.nextUrl.clone();

  // Redirect UUID-based pages to their friendly slugs at the middleware level (to bypass Next.js streaming 200 OK issue)
  if (url.pathname.startsWith("/v/")) {
    const slug = url.pathname.substring(3);
    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(slug);
    if (isUuid) {
      try {
        const resolveUrl = new URL(`/api/resolve-slug?id=${slug}`, request.url);
        const res = await fetch(resolveUrl);
        if (res.ok) {
          const data = await res.json();
          if (data.slug) {
            return NextResponse.redirect(new URL(`/v/${data.slug}`, request.url), {
              status: 308,
            });
          }
        }
      } catch (e) {
        console.error("Failed to resolve slug in middleware:", e);
      }
    }
  }

  // Skip rewriting if the path is intended for admin, api, login, password recovery, or static uploads/certificates/media
  if (
    url.pathname.startsWith("/admin") ||
    url.pathname.startsWith("/api") ||
    url.pathname.startsWith("/login") ||
    url.pathname.startsWith("/unsubscribe") ||
    url.pathname.startsWith("/forgot-password") ||
    url.pathname.startsWith("/reset-password") ||
    url.pathname.startsWith("/certificates") ||
    url.pathname.startsWith("/uploads") ||
    url.pathname.match(/\.(mp4|webm|ogg|mov|m4v|png|jpg|jpeg|svg|webp|gif|ico|woff2?|ttf|eot)$/i)
  ) {
    return NextResponse.next({
      request: {
        headers: requestHeaders,
      },
    });
  }

  // Support /flight as alias for /flights
  if (url.pathname === "/flight") {
    url.pathname = "/flights";
  }

  // Handle permanent redirects (301) for legacy / 404 URLs from Google Search Console
  const legacyRedirect = getLegacyRedirect(url.pathname);
  if (legacyRedirect) {
    return NextResponse.redirect(new URL(legacyRedirect, request.url), 301);
  }

  // Normalize trailing slashes (e.g. /flights/ -> /flights) to prevent duplicate crawled URLs in Google
  if (url.pathname.length > 1 && url.pathname.endsWith("/")) {
    url.pathname = url.pathname.slice(0, -1);
    return NextResponse.redirect(url, 308);
  }

  // Rewrite based on domain
  if (hostname.includes("roadtoumrah")) {
    url.pathname = `/road-to-umrah${url.pathname === "/" ? "" : url.pathname}`;
  } else {
    url.pathname = `/terrific-travel${url.pathname === "/" ? "" : url.pathname}`;
  }

  return NextResponse.rewrite(url, {
    request: {
      headers: requestHeaders,
    },
  });
}

export const config = {
  matcher: [
    // Skip all internal paths (_next) and static files, plus robots/sitemap and certificates/uploads/media
    "/((?!_next/static|_next/image|favicon\\.ico|robots\\.txt|sitemap\\.xml|certificates/.*|uploads/.*|.*\\.(?:svg|png|jpg|jpeg|gif|webp|pdf|ico|webmanifest|mp4|webm|ogg|mov|m4v|woff2?|ttf|eot)$).*)",
  ],
};
