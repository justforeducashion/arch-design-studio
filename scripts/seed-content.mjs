import { neon } from "@neondatabase/serverless";
import { stat, readFile } from "node:fs/promises";
import { imageSize } from "image-size";

if (!process.env.DATABASE_URL_UNPOOLED && !process.env.DATABASE_URL) throw new Error("DATABASE_URL is required.");
const sql = neon(process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL);

const entries = [
  ...[
    ["Architecture & Design", "Spaces shaped around people and place.", "/images/service-architecture-photo.png", "Contemporary stone building in a landscaped courtyard"],
    ["Civil Engineering", "Thoughtful planning, from ground to structure.", "/images/service-civil-photo.png", "Concrete flyover above a finished road"],
    ["Government Projects", "Practical design for public spaces and services.", "/images/service-government-photo.png", "Pale-stone civic building with a shaded entrance"],
    ["Construction Support", "Clear coordination through every project stage.", "/images/service-construction-photo.png", "Concrete building structure during construction"],
  ].map(([title, description, image, alt], i) => ({ type: "expertise", slug: `expertise-${i + 1}`, title, description, imageKey: image, displayOrder: i, data: { image, alt } })),
  ...[
    ["Institutional Building", "ARCHITECTURE", "Illustrative sample of public-facing institutional architecture. Project details pending.", "/images/projects/institutional-building.png", "Modern institutional building with a stone facade and landscaped entrance"],
    ["Residential Architecture", "ARCHITECTURE", "Illustrative sample of contemporary residential design. Project details pending.", "/images/projects/residential-architecture.jpg", "Contemporary apartment building with repeating balconies and windows"],
    ["Civil Engineering", "CIVIL ENGINEERING", "Illustrative sample showing structural engineering during construction. Project details pending.", "/images/projects/civil-engineering.png", "Concrete structural frame under construction with a tower crane"],
    ["Road Infrastructure", "PUBLIC WORKS", "Illustrative sample of a completed road and bridge corridor. Project details pending.", "/images/projects/road-infrastructure.png", "New asphalt road running beside a concrete flyover and greenery"],
    ["Water Infrastructure", "WATER INFRASTRUCTURE", "Illustrative sample of a municipal water treatment facility. Project details pending.", "/images/projects/water-infrastructure.jpg", "Aerial view of two circular water treatment tanks"],
    ["Commercial Building", "ARCHITECTURE", "Illustrative sample of contemporary commercial architecture. Project details pending.", "/images/projects/commercial-building.png", "Contemporary glass and pale-stone commercial building"],
  ].map(([title, category, description, image, alt], i) => ({ type: "project", slug: `project-${i + 1}`, title, description, imageKey: image, displayOrder: i, data: { number: String(i + 1).padStart(2, "0"), category, image, alt, imageSource: i === 1 ? "https://unsplash.com/photos/modern-apartment-building-exterior-with-numerous-windows-and-balconies-lC2Atn-fmow" : i === 4 ? "https://unsplash.com/photos/an-aerial-view-of-two-large-black-tanks-dbePDzNQFec" : undefined } })),
  {
    type: "founder", slug: "founder-profile", title: "Akbar Khan",
    description: "With a bachelor's degree in Architecture and expertise in architecture and design, the founder brings a practical approach to shaping considered spaces and public works.",
    imageKey: "/images/founder.png", displayOrder: 0,
    data: { role: "Civil Engineer | Architecture & Design | PWD Contractor", credentials: ["Bachelor's degree in Architecture", "Architecture & Design", "PWD Contractor"], alt: "Portrait of Akbar Khan" },
  },
  { type: "about", slug: "studio-introduction", title: "About the Studio", description: "Thoughtful architecture and dependable engineering for the places where people live, work and come together.", displayOrder: 0, data: { heading: "Engineering Spaces. Building Communities." } },
  {
    type: "award", slug: "architecture-education-milestone", title: "Award & Recognition",
    description: "A proud academic milestone celebrating the foundation of architectural knowledge and professional development.",
    imageKey: "/images/architecture-convocation.png", displayOrder: 0,
    data: { eyebrow: "Academic milestone", lead: "A Milestone in Architectural Education", alt: "Studio founder receiving a Bachelor of Architecture certificate during a convocation handshake" },
  },
  {
    type: "contact", slug: "studio-contact", title: "ARCH DESIGN STUDIO", description: "Studio contact details.", displayOrder: 0,
    data: { studioName: "Arch Design Studio", address: { building: "Arch Design Studio", street: "Wardha Road", landmark: "In front of Bus Depot", city: "Arvi", district: "Wardha", state: "Maharashtra", postalCode: "442201" }, countryCallingCode: "91", phone: "9325302315", whatsapp: "9325302315", email: "contact@archdesignstudio.works", googleMapsUrl: "https://maps.app.goo.gl/ap6QRErMBdaKKJN49", businessHours: { days: "Monday – Sunday", hours: "10:00 AM – 9:00 PM" } },
  },
  {
    type: "website_setting", slug: "impact-statistics", title: "Studio at a Glance", description: "Provisional studio figures.", displayOrder: 5,
    data: { eyebrow: "Our Impact", statistics: [{ value: 6, suffix: "+", label: "YEARS IN PRACTICE" }, { value: 250, suffix: "+", label: "PROJECTS DELIVERED" }, { value: 5, suffix: "M+", label: "SQ. FT. CONSTRUCTED" }, { value: 1, suffix: "", label: "STATE OPERATING" }] },
  },
  ...["Home", "Our Expertise", "Founder", "Award & Recognition", "Studio at a Glance", "Completed Projects", "Why Choose Us", "Contact"].map((title, i) => ({ type: "homepage_section", slug: `section-${i + 1}`, title, description: "Homepage section display settings.", displayOrder: i, data: { sectionId: ["home", "services", "about", "awards", "impact", "projects", "why", "contact"][i] } })),
  { type: "website_setting", slug: "footer", title: "Footer", description: "We bring ideas to life through thoughtful architecture, innovative design, and quality construction.", displayOrder: 0, data: { disciplines: ["Architecture", "Engineering", "Construction"], signature: "Designed with attention to detail." } },
  ...[
    ["Quality Execution", "Care and consistency at every stage."],
    ["Integrated Expertise", "Architecture and engineering, aligned."],
    ["Contextual & Sustainable Design", "Solutions shaped for their setting."],
    ["End-to-End Project Support", "A steady hand from start to finish."],
  ].map(([title, description], i) => ({ type: "why_choose_us", slug: `reason-${i + 1}`, title, description, displayOrder: i, data: {} })),
];

const images = new Set(entries.map((entry) => entry.imageKey).filter((value) => value?.startsWith("/images/")));
await sql`update content_items set type = 'website_setting', slug = 'impact-statistics'
  where type = 'homepage_section' and slug = 'studio-impact'
  and not exists (select 1 from content_items where type = 'website_setting' and slug = 'impact-statistics')`;
for (const path of images) {
  try {
    const bytes = await readFile(`public${path}`);
    const info = await stat(`public${path}`);
    const dimensions = imageSize(bytes);
    await sql`insert into media_assets (label, file_name, content_type, size_bytes, width, height, storage_key, storage_kind)
      values (${path.split("/").at(-1)}, ${path.split("/").at(-1)}, ${path.endsWith(".jpg") ? "image/jpeg" : "image/png"}, ${info.size}, ${dimensions.width ?? null}, ${dimensions.height ?? null}, ${path}, 'local')
      on conflict (storage_key) do nothing`;
  } catch {
    // An absent optional image stays absent; the existing public asset remains untouched.
  }
}

for (const entry of entries) {
  await sql`insert into content_items (type, slug, title, description, data, image_key, display_order, is_published)
    values (${entry.type}, ${entry.slug}, ${entry.title}, ${entry.description ?? ""}, ${JSON.stringify(entry.data)}, ${entry.imageKey ?? null}, ${entry.displayOrder ?? 0}, true)
    on conflict (type, slug) do nothing`;
}
process.stdout.write(`Seed completed idempotently: ${entries.length} content records, ${images.size} image references.\n`);
