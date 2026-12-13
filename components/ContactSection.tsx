import Image from "next/image";
import { ArrowUpRight } from "@/components/icons";
import { contactInfo as defaultContactInfo, getContactAddressLines, getContactLinks, type ContactInfo } from "@/data/contact";

function ContactIcon({ kind }: { kind: "location" | "phone" | "mail" | "hours" }) {
  const paths = {
    location: <><path d="M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0Z" /><circle cx="12" cy="10" r="2.2" /></>,
    phone: <path d="M7.2 4.5 9.7 4l1.5 3.6-1.8 1.5a13 13 0 0 0 5.5 5.5l1.5-1.8 3.6 1.5-.5 2.5a2 2 0 0 1-2.2 1.6A15.5 15.5 0 0 1 5.6 6.7a2 2 0 0 1 1.6-2.2Z" />,
    mail: <><rect x="3.5" y="5.5" width="17" height="13" rx="1.5" /><path d="m4.5 7 7.5 6 7.5-6" /></>,
    hours: <><circle cx="12" cy="12" r="8.5" /><path d="M12 7v5l3.2 2" /></>,
  };

  return <svg className="contact-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[kind]}</svg>;
}

function WhatsAppIcon() {
  return <svg className="contact-button-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M20 11.5a8 8 0 0 1-11.8 7L4 20l1.5-4A8 8 0 1 1 20 11.5Z" /><path d="M9 8.5c.3 2.7 2.1 4.5 4.8 5" /></svg>;
}

export function ContactSection({
  contactInfo = defaultContactInfo,
  headingLevel = "h2",
  headingText = "Visit the studio",
}: {
  contactInfo?: ContactInfo;
  headingLevel?: "h1" | "h2";
  headingText?: string;
}) {
  const contactLinks = getContactLinks(contactInfo);
  const contactAddressLines = getContactAddressLines(contactInfo);
  const Heading = headingLevel;
  return (
    <section className="contact-section section-wrap" id="contact" aria-labelledby="contact-title">
      <div className="contact-heading" data-reveal="fade-up">
        <p className="eyebrow">Contact</p>
        <Heading id="contact-title">{headingText}<span className="heading-period">.</span></Heading>
      </div>

      <div className="contact-layout">
        <div className="contact-information">
          <div className="contact-detail contact-detail-address" data-reveal="fade-up">
            <ContactIcon kind="location" />
            <div>
              <h3>Office address</h3>
              <address>{contactAddressLines.map((line) => <span key={line}>{line}</span>)}</address>
            </div>
          </div>

          <a className="contact-detail" href={contactLinks.phone} data-reveal="fade-up" data-reveal-delay="1">
            <ContactIcon kind="phone" />
            <span><span className="contact-detail-label">Call the studio</span><span className="contact-detail-value">+{contactInfo.countryCallingCode} {contactInfo.phone}</span></span>
          </a>

          <a className="contact-detail" href={contactLinks.email} data-reveal="fade-up" data-reveal-delay="2">
            <ContactIcon kind="mail" />
            <span><span className="contact-detail-label">Email</span><span className="contact-detail-value">{contactInfo.email}</span></span>
          </a>

          <div className="contact-detail" data-reveal="fade-up" data-reveal-delay="3">
            <ContactIcon kind="hours" />
            <span><span className="contact-detail-label">Business hours</span><span className="contact-detail-value">{contactInfo.businessHours.days}<br />{contactInfo.businessHours.hours}</span></span>
          </div>

          <div className="contact-actions" data-reveal="fade-up" data-reveal-delay="4">
            <a className="button button-secondary contact-action" href={contactLinks.whatsapp} target="_blank" rel="noreferrer">
              <WhatsAppIcon /> WhatsApp enquiry
            </a>
          </div>
        </div>

        <div className="contact-map-panel" data-reveal="scale">
          <div className="contact-map-frame">
            <iframe
              className="contact-map-embed"
              src={contactLinks.mapEmbed}
              title={`${contactInfo.studioName} on Google Maps`}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              aria-hidden="true"
              tabIndex={-1}
            />
            <a className="contact-map-overlay" href={contactInfo.googleMapsUrl} target="_blank" rel="noreferrer" aria-label={`Open ${contactInfo.studioName} in Google Maps`} />
            <Image className="contact-map-marker" src="/images/brand/arch-design-studio-map-pin.png" alt="ARCH DESIGN STUDIO map pin" width={640} height={640} />
          </div>
          <a className="contact-map-directions button button-primary" href={contactInfo.googleMapsUrl} target="_blank" rel="noreferrer">
            Get Directions <ArrowUpRight />
          </a>
        </div>
      </div>
    </section>
  );
}
