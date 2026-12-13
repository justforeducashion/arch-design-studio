import { createPageMetadata } from "@/lib/seo";
import { ContactSection } from "@/components/ContactSection";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { getSiteContent } from "@/lib/public-content";

export const metadata = createPageMetadata(
  "Contact the Studio in Arvi",
  "Contact Arch Design Studio in Arvi, Wardha, Maharashtra, to discuss architecture, civil engineering, or construction support. Call, email, or request directions.",
  "/contact",
);

export default async function ContactPage() {
  const content = await getSiteContent();
  return (
    <>
      <SiteHeader />
      <main>
        <ContactSection
          contactInfo={content.contact}
          headingLevel="h1"
          headingText="Contact Arch Design Studio"
        />
      </main>
      <SiteFooter contactInfo={content.contact} />
    </>
  );
}
