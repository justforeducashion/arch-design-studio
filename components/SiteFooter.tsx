import Link from "next/link";
import { ArrowUpRight } from "@/components/icons";
import { contactInfo as defaultContactInfo, getContactAddressLines, getContactLinks, type ContactInfo } from "@/data/contact";

const footerLinks = [
  { label: "Home", href: "/#home" },
  { label: "About", href: "/#about" },
  { label: "Services", href: "/#services" },
  { label: "Projects", href: "/#projects" },
  { label: "Contact", href: "/contact" },
];

export function SiteFooter({ contactInfo = defaultContactInfo, description = "We bring ideas to life through thoughtful architecture, innovative design, and quality construction." }: { contactInfo?: ContactInfo; description?: string }) {
  const contactLinks = getContactLinks(contactInfo);
  const contactAddressLines = getContactAddressLines(contactInfo);
  const visitAddress = [contactInfo.address.street, contactInfo.address.landmark, contactInfo.address.city, contactInfo.address.district, `${contactInfo.address.state} \u2013 ${contactInfo.address.postalCode}`].join(", ");
  return (
    <footer className="site-footer">
      <div className="footer-main section-wrap">
        <section className="footer-column footer-introduction" data-reveal="fade-up">
          <h2 className="footer-studio-name">{contactInfo.studioName}</h2>
          <p className="footer-studio-disciplines">Architecture <i /> Engineering <i /> Construction</p>
          <p className="footer-intro-copy">
            {description}
          </p>
        </section>

        <nav className="footer-column footer-navigation" aria-label="Footer navigation" data-reveal="fade-up" data-reveal-delay="1">
          <h2 className="footer-column-title">Quick Links</h2>
          <ul className="footer-link-list">
            {footerLinks.map((item) => (
              <li key={item.label}><Link href={item.href}>{item.label}</Link></li>
            ))}
          </ul>
        </nav>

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
        <span>&copy; 2026 {contactInfo.studioName}. All Rights Reserved.</span>
        <span>Designed with attention to detail.</span>
      </div>
    </footer>
  );
}
