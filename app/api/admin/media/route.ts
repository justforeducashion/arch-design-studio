import { randomUUID } from "node:crypto";
import { DeleteObjectCommand, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { and, asc, eq } from "drizzle-orm";
import { fileTypeFromBuffer } from "file-type";
import { imageSize } from "image-size";
import { NextResponse } from "next/server";
import { z } from "zod";
import { contentItems, mediaAssets, projectImages } from "@/db/schema";
import { getAdminSession, requireSameOrigin } from "@/lib/admin-auth";
import { db } from "@/lib/db";

const bucket = "arch-design-studio-media";
const endpoint = process.env.AWS_ENDPOINT_URL_S3;
const client = endpoint ? new S3Client({ endpoint, region: process.env.AWS_REGION, forcePathStyle: true }) : null;
const allowedTypes = new Set(["image/jpeg", "image/png", "image/webp", "image/avif"]);

function objectUrl(key: string) {
  if (!endpoint) return "";
  return `${endpoint.replace(/\/$/, "")}/${bucket}/${key.split("/").map(encodeURIComponent).join("/")}`;
}

async function isAuthorized(request: Request, mutation = false) {
  return !!db && !!(await getAdminSession()) && (!mutation || requireSameOrigin(request));
}

export async function GET(request: Request) {
  if (!(await isAuthorized(request))) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  const rows = await db!.select().from(mediaAssets).orderBy(asc(mediaAssets.createdAt));
  return NextResponse.json({ items: rows.map((asset) => ({ ...asset, url: asset.storageKind === "neon" ? objectUrl(asset.storageKey) : asset.storageKey })) }, { headers: { "Cache-Control": "private, no-store, max-age=0" } });
}

export async function POST(request: Request) {
  if (!(await isAuthorized(request, true))) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  if (!client || !endpoint) return NextResponse.json({ error: "Neon Object Storage is not configured." }, { status: 503 });
  const form = await request.formData();
  const upload = form.get("file");
  if (!(upload instanceof File)) return NextResponse.json({ error: "Choose an image file." }, { status: 400 });
  if (upload.size > 10 * 1024 * 1024) return NextResponse.json({ error: "Images must be 10 MB or smaller." }, { status: 413 });
  const bytes = Buffer.from(await upload.arrayBuffer());
  const detected = await fileTypeFromBuffer(bytes);
  if (!detected || !allowedTypes.has(detected.mime)) return NextResponse.json({ error: "Upload a valid JPEG, PNG, WebP, or AVIF image." }, { status: 415 });
  let dimensions: { width?: number; height?: number } = {};
  try { dimensions = imageSize(bytes); } catch { return NextResponse.json({ error: "The image could not be decoded." }, { status: 415 }); }
  const key = `uploads/${new Date().toISOString().slice(0, 10)}/${randomUUID()}.${detected.ext}`;
  await client.send(new PutObjectCommand({ Bucket: bucket, Key: key, Body: bytes, ContentType: detected.mime, CacheControl: "public, max-age=31536000, immutable" }));
  const [asset] = await db!.insert(mediaAssets).values({
    label: upload.name.slice(0, 240), fileName: upload.name.slice(0, 240), contentType: detected.mime,
    sizeBytes: bytes.byteLength, width: dimensions.width ?? null, height: dimensions.height ?? null, storageKey: key,
  }).returning();
  return NextResponse.json({ item: { ...asset, url: objectUrl(key) } }, { status: 201 });
}

export async function PATCH(request: Request) {
  if (!(await isAuthorized(request, true))) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  const body = await request.json().catch(() => null);
  const parsed = z.object({ id: z.string().uuid(), label: z.string().trim().min(1).max(240) }).safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Enter an image label." }, { status: 400 });
  const [item] = await db!.update(mediaAssets).set({ label: parsed.data.label }).where(eq(mediaAssets.id, parsed.data.id)).returning();
  if (!item) return NextResponse.json({ error: "Image not found." }, { status: 404 });
  return NextResponse.json({ item: { ...item, url: objectUrl(item.storageKey) } });
}

export async function DELETE(request: Request) {
  if (!(await isAuthorized(request, true))) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  const body = await request.json().catch(() => null);
  const id = z.string().uuid().safeParse(body?.id);
  if (!id.success) return NextResponse.json({ error: "Invalid image id." }, { status: 400 });
  const [asset] = await db!.select().from(mediaAssets).where(eq(mediaAssets.id, id.data)).limit(1);
  if (!asset) return NextResponse.json({ error: "Image not found." }, { status: 404 });
  const [contentRef, projectRef] = await Promise.all([
    db!.select({ id: contentItems.id }).from(contentItems).where(eq(contentItems.imageKey, asset.storageKey)).limit(1),
    db!.select({ id: projectImages.id }).from(projectImages).where(eq(projectImages.mediaId, asset.id)).limit(1),
  ]);
  if (contentRef.length || projectRef.length) return NextResponse.json({ error: "This image is referenced by content and cannot be deleted yet." }, { status: 409 });
  if (asset.storageKind === "neon") await client?.send(new DeleteObjectCommand({ Bucket: bucket, Key: asset.storageKey }));
  await db!.delete(mediaAssets).where(and(eq(mediaAssets.id, asset.id), eq(mediaAssets.storageKey, asset.storageKey)));
  return NextResponse.json({ ok: true });
}
