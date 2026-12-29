import type { Metadata } from "next";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { FloatingActions } from "@/components/layout/FloatingActions";
import { CookieConsent } from "@/components/layout/CookieConsent";
import { getSiteConfig } from "@/lib/siteConfig";
import { SiteProvider } from "@/components/SiteProvider";
import { PayLaterBanner } from "@/components/layout/PayLaterBanner";
import { TawkToWidget } from "@/components/layout/TawkToWidget";

export const metadata: Metadata = {
  metadataBase: new URL("https://terrifictravel.co.uk"),
  title: "Terrific Travel Ltd | Discover the World",
  description:
    "Book unforgettable holidays, Umrah, Hajj packages, flights, and premium transport with Terrific Travel Ltd.",
  icons: "/terrific_favicon.png",
  openGraph: {
    title: "Terrific Travel Ltd | Discover the World",
    description: "Book unforgettable holidays, Umrah, Hajj packages, flights, and premium transport with Terrific Travel Ltd.",
    url: "https://terrifictravel.co.uk",
    siteName: "Terrific Travel",
    locale: "en_GB",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Terrific Travel Ltd | Discover the World",
    description: "Book unforgettable holidays, Umrah, Hajj packages, flights, and premium transport with Terrific Travel Ltd.",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const siteConfig = getSiteConfig("terrifictravel.co.uk");

  const organizationSchema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "TravelAgency",
        "@id": "https://terrifictravel.co.uk/#organization",
        name: "Terrific Travel Ltd",
        url: "https://terrifictravel.co.uk",
        logo: "https://terrifictravel.co.uk/Logo.svg",
        image: "https://terrifictravel.co.uk/Logo.svg",
        description:
          "ATOL & IATA accredited UK travel agency offering affordable Umrah packages, Hajj packages, global flights, luxury holidays, visa services, and private airport transfers.",
        telephone: "+44 1215 291630",
        email: "inquires@terrifictravel.co.uk",
        priceRange: "££",
        areaServed: {
          "@type": "Country",
          name: "United Kingdom",
        },
        address: {
          "@type": "PostalAddress",
          streetAddress: "Office 1, 11 Walford Road",
          addressLocality: "Birmingham",
          postalCode: "B11 1NP",
          addressCountry: "GB",
        },
        contactPoint: [
          {
            "@type": "ContactPoint",
            telephone: "+44 1215 291630",
            contactType: "customer service",
            areaServed: "GB",
            availableLanguage: ["English", "Urdu", "Arabic"],
          },
        ],
      },
      {
        "@type": "WebSite",
        "@id": "https://terrifictravel.co.uk/#website",
        url: "https://terrifictravel.co.uk",
        name: "Terrific Travel Ltd",
        publisher: {
          "@id": "https://terrifictravel.co.uk/#organization",
        },
        inLanguage: "en-GB",
      },
    ],
  };

  return (
    <SiteProvider config={siteConfig}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationSchema) }}
      />
      <div className="flex min-h-screen flex-col">
        <Navbar />
        <PayLaterBanner />
        <main className="flex-1">{children}</main>
        <Footer />
        <FloatingActions />
        <CookieConsent />
        <TawkToWidget propertyId="658f9a8d0ff6374032ba772c" widgetId="1hisf7f6b" />
      </div>
    </SiteProvider>
  );
}
