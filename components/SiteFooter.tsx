import { ArrowUpRight } from "@/components/icons";
import { PrivacyChoicesButton } from "@/components/PrivacyChoicesButton";
import { contactInfo as defaultContactInfo, getContactAddressLines, getContactLinks, type ContactInfo } from "@/data/contact";

export function SiteFooter({ contactInfo = defaultContactInfo }: { contactInfo?: ContactInfo }) {
  const contactLinks = getContactLinks(contactInfo);
  const contactAddressLines = getContactAddressLines(contactInfo);
  const visitAddress = [contactInfo.address.street, contactInfo.address.landmark, contactInfo.address.city, contactInfo.address.district, `${contactInfo.address.state} \u2013 ${contactInfo.address.postalCode}`].join(", ");
  return (
    <footer className="site-footer">
      <div className="footer-main section-wrap">
        <section className="footer-column footer-contact" aria-labelledby="footer-contact-title" data-reveal="fade-up" data-reveal-delay="2">
          <h2 className="footer-column-title" id="footer-contact-title">Get in Touch</h2>
          <dl className="footer-contact-list">
            <div>
              <dt>Phone</dt>
              <dd><a href={contactLinks.phone}>+{contactInfo.countryCallingCode} {contactInfo.phone}</a></dd>
            </div>
            <div>
              <dt>WhatsApp</dt>
              <dd><a href={contactLinks.whatsapp} target="_blank" rel="noreferrer">Message the studio</a></dd>
            </div>
            <div>
              <dt>Email</dt>
              <dd><a href={contactLinks.email}>{contactInfo.email}</a></dd>
            </div>
            <div>
              <dt>Office</dt>
              <dd><address>{contactAddressLines.join(", ")}</address></dd>
            </div>
          </dl>
        </section>

        <section className="footer-column footer-visit" aria-labelledby="footer-visit-title" data-reveal="fade-up" data-reveal-delay="3">
          <h2 className="footer-column-title" id="footer-visit-title">Visit Our Studio</h2>
          <address className="footer-visit-address">{visitAddress}</address>
          <p className="footer-hours-label">Business Hours</p>
          <p className="footer-hours">{contactInfo.businessHours.days}<br />{contactInfo.businessHours.hours}</p>
          <a className="footer-directions" href={contactInfo.googleMapsUrl} target="_blank" rel="noreferrer">
            Get Directions <ArrowUpRight />
          </a>
        </section>
      </div>

      <div className="footer-bottom section-wrap" data-reveal="fade-in">
        <span>&copy; 2026 {contactInfo.studioName}. All Rights Reserved. <PrivacyChoicesButton /></span>
        <span>Designed with attention to detail.</span>
      </div>
    </footer>
  );
}
