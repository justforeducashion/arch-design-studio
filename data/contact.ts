export const contactInfo = {
  studioName: "Arch Design Studio",
  address: {
    building: "Arch Design Studio",
    street: "Wardha Road",
    landmark: "In front of Bus Depot",
    city: "Arvi",
    district: "Wardha",
    state: "Maharashtra",
    postalCode: "442201",
  },
  countryCallingCode: "91",
  phone: "9325302315",
  whatsapp: "9325302315",
  email: "contact@archdesignstudio.works",
  googleMapsUrl: "https://maps.app.goo.gl/ap6QRErMBdaKKJN49",
  businessHours: {
    days: "Monday \u2013 Sunday",
    hours: "10:00 AM \u2013 9:00 PM",
  },
} as const;

export type ContactInfo = {
  studioName: string;
  address: {
    building: string;
    street: string;
    landmark: string;
    city: string;
    district: string;
    state: string;
    postalCode: string;
  };
  countryCallingCode: string;
  phone: string;
  whatsapp: string;
  email: string;
  googleMapsUrl: string;
  businessHours: {
    days: string;
    hours: string;
  };
};

export function getContactLinks(info: ContactInfo) {
  const phone = info.phone.replace(/\D/g, "");
  const whatsapp = info.whatsapp.replace(/\D/g, "");
  const fullAddress = [info.address.building, info.address.street, info.address.landmark, info.address.city, info.address.district, info.address.state, info.address.postalCode].join(", ");
  return {
    phone: `tel:+${info.countryCallingCode}${phone}`,
    whatsapp: `https://wa.me/${info.countryCallingCode}${whatsapp}?text=${encodeURIComponent(`Hello ${info.studioName}, I would like to make an enquiry.`)}`,
    email: `mailto:${info.email}`,
    mapEmbed: `https://www.google.com/maps?q=${encodeURIComponent(fullAddress)}&output=embed`,
  };
}

export function getContactAddressLines(info: ContactInfo) {
  return [info.address.building, info.address.street, info.address.landmark, `${info.address.city}, ${info.address.district}`, `${info.address.state} ${info.address.postalCode}`];
}

export const contactLinks = getContactLinks(contactInfo);
export const contactAddressLines = getContactAddressLines(contactInfo);
