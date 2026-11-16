import "server-only";
import { and, asc, eq } from "drizzle-orm";
import { contentItems } from "@/db/schema";
import { db } from "@/lib/db";

export const contentTypes = ["about", "expertise", "service", "award", "project", "founder", "homepage_section", "contact", "website_setting", "why_choose_us"] as const;
export type ContentType = (typeof contentTypes)[number];

export async function listContent(type?: string, publishedOnly = false) {
  if (!db) return [];
  const conditions = [];
  if (type && contentTypes.includes(type as ContentType)) conditions.push(eq(contentItems.type, type));
  if (publishedOnly) conditions.push(eq(contentItems.isPublished, true));
  return db.select().from(contentItems).where(conditions.length ? and(...conditions) : undefined).orderBy(asc(contentItems.displayOrder), asc(contentItems.createdAt));
}
