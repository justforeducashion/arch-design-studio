import "server-only";
import { connection } from "next/server";
import { cacheLife, cacheTag } from "next/cache";
import { asc, eq } from "drizzle-orm";
import { contentItems } from "@/db/schema";
import { db } from "@/lib/db";
import { services as defaultExpertise } from "@/data/services";
import { projects as defaultProjects, type Project } from "@/data/projects";
import { contactInfo as defaultContact, type ContactInfo } from "@/data/contact";

type Entry = typeof contentItems.$inferSelect;
type Stat = { value: number; suffix: string; label: string };
type Reason = { title: string; text: string };
type SiteContent = {
  expertise: typeof defaultExpertise;
  projects: Project[];
  founder: { name: string; description: string; image: string; role: string; credentials: string[] };
  award: { image: string; alt: string; lead: string; description: string };
  statistics: Stat[];
  reasons: Reason[];
  contact: ContactInfo;
  homepageOrder: string[];
};

function publicAsset(key: string | null | undefined) {
  if (!key) return "";
  if (key.startsWith("/")) return key;
  const endpoint = process.env.AWS_ENDPOINT_URL_S3?.replace(/\/$/, "");
  return endpoint ? `${endpoint}/arch-design-studio-media/${key.split("/").map(encodeURIComponent).join("/")}` : key;
}

function fromRow<T>(row: Entry | undefined, fallback: T): T {
  return (row?.data ?? fallback) as T;
}

async function getPublishedContentRows(): Promise<Entry[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("public-site-content");

  return db!.select().from(contentItems).where(eq(contentItems.isPublished, true)).orderBy(asc(contentItems.displayOrder), asc(contentItems.createdAt));
}

export async function getSiteContent(): Promise<SiteContent> {
  await connection();

  if (!db && process.env.NODE_ENV === "production") {
    throw new Error("DATABASE_URL is required to serve production site content.");
  }

  let rows: Entry[] = [];
  let databaseAvailable = !db;
  try {
    if (db) {
      rows = await getPublishedContentRows();
      databaseAvailable = true;
    }
  } catch {
    databaseAvailable = false;
    if (process.env.NODE_ENV === "production") {
      throw new Error("The production content database is unavailable.");
    }
  }
  const records = (type: string) => rows.filter((item) => item.type === type);
  const one = (type: string, slug?: string) => records(type).find((item) => !slug || item.slug === slug);
  const founder = one("founder", "founder-profile");
  const award = one("award", "architecture-education-milestone");
  const contact = one("contact", "studio-contact");
  const impact = one("website_setting", "impact-statistics");
  const sectionItems = records("homepage_section").filter((item) => typeof item.data.sectionId === "string").sort((a, b) => a.displayOrder - b.displayOrder);

  const loadedExpertise = records("expertise");
  const loadedProjects = records("project");
  const storedContact = fromRow(contact, defaultContact) as Partial<ContactInfo>;
  const contactData: ContactInfo = {
    ...defaultContact,
    ...storedContact,
    studioName: storedContact.studioName || defaultContact.studioName,
    address: { ...defaultContact.address, ...storedContact.address },
    businessHours: { ...defaultContact.businessHours, ...storedContact.businessHours },
    email: storedContact.email === "akbarkhan199602@gmail.com"
      ? defaultContact.email
      : storedContact.email || defaultContact.email,
  };
  const founderData = founder ? {
    name: founder.title,
    description: founder.description,
    image: publicAsset(founder.imageKey),
    role: String(founder.data.role ?? ""),
    credentials: Array.isArray(founder.data.credentials) ? founder.data.credentials.map(String) : [],
  } : { name: "Akbar Khan", description: "With a bachelor's degree in Architecture and expertise in architecture and design, the founder brings a practical approach to shaping considered spaces and public works.", image: "/images/founder.png", role: "Civil Engineer | Architecture & Design | PWD Contractor", credentials: ["Bachelor's degree in Architecture", "Architecture & Design", "PWD Contractor"] };

  return {
    expertise: loadedExpertise.length ? loadedExpertise.map((item) => ({ title: item.title, description: item.description, image: publicAsset(item.imageKey), alt: String(item.data.alt ?? item.title) })) : databaseAvailable ? [] : defaultExpertise,
    projects: loadedProjects.length ? loadedProjects.map((item, index) => ({ number: String(item.data.number ?? String(index + 1).padStart(2, "0")), category: String(item.data.category ?? ""), title: item.title, description: item.description, image: publicAsset(item.imageKey), alt: String(item.data.alt ?? item.title), ...(typeof item.data.imageSource === "string" ? { imageSource: item.data.imageSource } : {}) })) : databaseAvailable ? [] : defaultProjects,
    founder: founderData,
    award: award ? { image: publicAsset(award.imageKey), alt: String(award.data.alt ?? award.title), lead: String(award.data.lead ?? ""), description: award.description } : { image: "/images/architecture-convocation.png", alt: "Studio founder receiving a Bachelor of Architecture certificate during a convocation handshake", lead: "A Milestone in Architectural Education", description: "A proud academic milestone celebrating the foundation of architectural knowledge and professional development." },
    statistics: Array.isArray(impact?.data.statistics) ? impact.data.statistics as Stat[] : [{ value: 6, suffix: "+", label: "YEARS IN PRACTICE" }, { value: 250, suffix: "+", label: "PROJECTS DELIVERED" }, { value: 5, suffix: "M+", label: "SQ. FT. CONSTRUCTED" }, { value: 1, suffix: "", label: "STATE OPERATING" }],
    reasons: records("why_choose_us").map((item) => ({ title: item.title, text: item.description })),
    contact: contactData,
    homepageOrder: sectionItems.map((item) => String(item.data.sectionId)),
  };
}
