import type { Metadata } from "next";

export const SITE_NAME = "Arch Design Studio";
export const SITE_URL = "https://archdesignstudio.works";

const socialImage = {
  url: "/images/hero-building-photo.png",
  width: 1672,
  height: 941,
  alt: "Architecture and engineering visual for Arch Design Studio",
};

export function createPageMetadata(
  title: string,
  description: string,
  path: string,
  robots?: Metadata["robots"],
): Metadata {
  const fullTitle = `${title} | ${SITE_NAME}`;

  return {
    title: { absolute: fullTitle },
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      siteName: SITE_NAME,
      locale: "en_IN",
      url: path,
      title: fullTitle,
      description,
      images: [socialImage],
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
      images: [socialImage.url],
    },
    ...(robots ? { robots } : {}),
  };
}
