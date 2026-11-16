import { ContactSection } from "@/components/ContactSection";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { getSiteContent } from "@/lib/public-content";

export const instant = false;

export default async function ContactPage() {
  const content = await getSiteContent();
  return (
    <>
      <SiteHeader />
      <main>
      <ContactSection contactInfo={content.contact} />
      </main>
    <SiteFooter contactInfo={content.contact} description={content.footerDescription} />
    </>
  );
}
