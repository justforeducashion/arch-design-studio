import { NextResponse } from "next/server";
import { asc, eq, inArray } from "drizzle-orm";
import { z } from "zod";
import { contentItems, mediaAssets, projectImages } from "@/db/schema";
import { getAdminSession, requireSameOrigin } from "@/lib/admin-auth";
import { db } from "@/lib/db";
import { revalidatePath, revalidateTag } from "next/cache";

const schema = z.object({
  type: z.enum(["about", "expertise", "service", "award", "project", "founder"]),
  slug: z.string().trim().min(1).max(120).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  title: z.string().trim().min(1).max(240),
  description: z.string().max(10000).default(""),
  data: z.record(z.string(), z.unknown()).default({}),
  imageKey: z.string().max(600).nullable().optional(),
  displayOrder: z.number().int().min(0).max(100000).default(0),
  isPublished: z.boolean().default(false),
});

async function authorized(request: Request, mutation = false) {
  if (!db || !(await getAdminSession())) return false;
  return !mutation || requireSameOrigin(request);
}

function refresh() {
  revalidateTag("public-site-content", { expire: 0 });
  revalidatePath("/");
  revalidatePath("/projects");
  revalidatePath("/contact");
}

async function saveProjectGallery(projectId: string, ids: unknown) {
  if (!Array.isArray(ids) || ids.some((id) => typeof id !== "string")) throw new Error("Project gallery must be an array of media asset IDs.");
  const uniqueIds = [...new Set(ids as string[])];
  if (uniqueIds.length > 40) throw new Error("A project can include at most 40 images.");
  if (uniqueIds.length) {
    const assets = await db!.select({ id: mediaAssets.id }).from(mediaAssets).where(inArray(mediaAssets.id, uniqueIds));
    if (assets.length !== uniqueIds.length) throw new Error("Select existing images from the media library.");
  }
  await db!.delete(projectImages).where(eq(projectImages.projectId, projectId));
  if (uniqueIds.length) await db!.insert(projectImages).values(uniqueIds.map((mediaId, displayOrder) => ({ projectId, mediaId, displayOrder, isCover: displayOrder === 0 })));
}

export async function GET(request: Request) {
  if (!(await authorized(request))) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  const type = new URL(request.url).searchParams.get("type");
  const visibleTypes = ["about", "expertise", "service", "award", "project", "founder"];
  if (type && !visibleTypes.includes(type)) return NextResponse.json({ error: "This content area is not managed in the admin panel." }, { status: 404 });
  const rows = await db!.select().from(contentItems).where(type ? eq(contentItems.type, type) : inArray(contentItems.type, visibleTypes))
    .orderBy(asc(contentItems.type), asc(contentItems.displayOrder), asc(contentItems.createdAt));
  return NextResponse.json({ items: rows });
}

export async function POST(request: Request) {
  if (!(await authorized(request, true))) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Check the content fields and try again." }, { status: 400 });
  const [item] = await db!.insert(contentItems).values(parsed.data).returning();
  if (item.type === "project" && parsed.data.data.galleryMediaIds !== undefined) {
    try { await saveProjectGallery(item.id, parsed.data.data.galleryMediaIds); }
    catch (error) { await db!.delete(contentItems).where(eq(contentItems.id, item.id)); return NextResponse.json({ error: error instanceof Error ? error.message : "Invalid project gallery." }, { status: 400 }); }
  }
  refresh();
  return NextResponse.json({ item }, { status: 201 });
}

export async function PATCH(request: Request) {
  if (!(await authorized(request, true))) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  const body = await request.json().catch(() => null);
  const id = z.string().uuid().safeParse(body?.id);
  const parsed = schema.partial().safeParse(body?.item);
  if (!id.success || !parsed.success || Object.keys(parsed.data).length === 0) return NextResponse.json({ error: "Invalid content update." }, { status: 400 });
  const [existing] = await db!.select().from(contentItems).where(eq(contentItems.id, id.data)).limit(1);
  if (!existing) return NextResponse.json({ error: "Content not found." }, { status: 404 });
  if (existing.type === "homepage_section" && parsed.data.displayOrder !== undefined) return NextResponse.json({ error: "Homepage sections stay in their fixed order." }, { status: 400 });
  if ((parsed.data.type ?? existing.type) === "project" && parsed.data.data?.galleryMediaIds !== undefined) {
    try { await saveProjectGallery(existing.id, parsed.data.data.galleryMediaIds); }
    catch (error) { return NextResponse.json({ error: error instanceof Error ? error.message : "Invalid project gallery." }, { status: 400 }); }
  }
  const [item] = await db!.update(contentItems).set({ ...parsed.data, updatedAt: new Date() }).where(eq(contentItems.id, id.data)).returning();
  if (!item) return NextResponse.json({ error: "Content not found." }, { status: 404 });
  refresh();
  return NextResponse.json({ item });
}

export async function DELETE(request: Request) {
  if (!(await authorized(request, true))) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  const body = await request.json().catch(() => null);
  const id = z.string().uuid().safeParse(body?.id);
  if (!id.success) return NextResponse.json({ error: "Invalid content id." }, { status: 400 });
  const [existing] = await db!.select().from(contentItems).where(eq(contentItems.id, id.data)).limit(1);
  if (!existing) return NextResponse.json({ error: "Content not found." }, { status: 404 });
  if (["contact", "founder", "website_setting"].includes(existing.type) || (existing.type === "homepage_section" && typeof existing.data.sectionId === "string")) {
    return NextResponse.json({ error: "This essential content record cannot be deleted." }, { status: 409 });
  }
  await db!.delete(contentItems).where(eq(contentItems.id, id.data));
  refresh();
  return NextResponse.json({ ok: true });
}
