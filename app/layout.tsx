import type { Metadata } from "next";
import { AnalyticsConsent } from "@/components/AnalyticsConsent";
import { ScrollRevealObserver } from "@/components/ScrollRevealObserver";
import { SITE_NAME, SITE_URL } from "@/lib/seo";
import "./globals.css";

const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      name: SITE_NAME,
      url: SITE_URL,
      inLanguage: "en-IN",
      publisher: { "@id": `${SITE_URL}/#business` },
    },
    {
      "@type": "LocalBusiness",
      "@id": `${SITE_URL}/#business`,
      name: SITE_NAME,
      url: SITE_URL,
      telephone: "+919325302315",
      email: "contact@archdesignstudio.works",
      logo: `${SITE_URL}/images/brand/arch-design-studio-logo.png`,
      address: {
        "@type": "PostalAddress",
        streetAddress: "Wardha Road, in front of Bus Depot",
        addressLocality: "Arvi",
        addressRegion: "Wardha, Maharashtra",
        postalCode: "442201",
        addressCountry: "IN",
      },
      areaServed: [
        "Arvi, Maharashtra",
        "Wardha, Maharashtra",
        "Ashti, Maharashtra",
        "Amravati, Maharashtra",
      ],
      openingHoursSpecification: [
        {
          "@type": "OpeningHoursSpecification",
          dayOfWeek: [
            "https://schema.org/Monday",
            "https://schema.org/Tuesday",
            "https://schema.org/Wednesday",
            "https://schema.org/Thursday",
            "https://schema.org/Friday",
            "https://schema.org/Saturday",
            "https://schema.org/Sunday",
          ],
          opens: "10:00",
          closes: "21:00",
        },
      ],
    },
  ],
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Architecture & Engineering",
    template: `%s | ${SITE_NAME}`,
  },
  description:
    "Architecture, civil engineering, government projects, and construction support from Arch Design Studio in Arvi, Wardha, Maharashtra.",
  verification: {
    google: "ey3_Oe1miUn4f6VI5i-NAzFClPk6O0BUasZa-_lsLVw",
  },
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    locale: "en_IN",
    url: SITE_URL,
    title: "Architecture & Engineering in Arvi | Arch Design Studio",
    description:
      "Architecture, civil engineering, government projects, and construction support from Arch Design Studio in Arvi, Wardha, Maharashtra.",
    images: [
      {
        url: "/images/hero-building-photo.png",
        width: 1672,
        height: 941,
        alt: "Architecture and engineering visual for Arch Design Studio",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Architecture & Engineering in Arvi | Arch Design Studio",
    description:
      "Architecture, civil engineering, government projects, and construction support from Arch Design Studio in Arvi, Wardha, Maharashtra.",
    images: ["/images/hero-building-photo.png"],
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(structuredData).replace(/</g, "\\u003c"),
          }}
        />
        <ScrollRevealObserver />
        {children}
        <AnalyticsConsent />
      </body>
    </html>
  );
}
