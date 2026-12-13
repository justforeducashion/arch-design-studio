import type { Metadata } from "next";
import { AnalyticsConsent } from "@/components/AnalyticsConsent";
import { ScrollRevealObserver } from "@/components/ScrollRevealObserver";
import { contactInfo } from "@/data/contact";
import { SITE_NAME, SITE_URL } from "@/lib/seo";
import "./globals.css";

const phoneNumber = `+${contactInfo.countryCallingCode}${contactInfo.phone.replace(/\D/g, "")}`;
const officeAddress = contactInfo.address;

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
      name: contactInfo.studioName,
      url: SITE_URL,
      telephone: phoneNumber,
      email: contactInfo.email,
      logo: `${SITE_URL}/images/brand/arch-design-studio-logo.png`,
      address: {
        "@type": "PostalAddress",
        streetAddress: `${officeAddress.street}, ${officeAddress.landmark}`,
        addressLocality: officeAddress.city,
        addressRegion: `${officeAddress.district}, ${officeAddress.state}`,
        postalCode: officeAddress.postalCode,
        addressCountry: "IN",
      },
      areaServed: ["Arvi, Maharashtra", "Wardha, Maharashtra"],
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
