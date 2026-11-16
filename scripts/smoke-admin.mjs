import { randomBytes, createHash, createHmac } from "node:crypto";
import { spawn } from "node:child_process";
import { readFile } from "node:fs/promises";
import { neon } from "@neondatabase/serverless";
import bcrypt from "bcryptjs";
import { DeleteObjectCommand, S3Client } from "@aws-sdk/client-s3";

const email = "mubashshirk7666@gmail.com";
const testIp = "198.51.100.47";
const sessionSecret = randomBytes(48).toString("base64url");
const password = randomBytes(32).toString("base64url");
const passwordHash = await bcrypt.hash(password, 10);
const sql = neon(process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL);
const [existing] = await sql`select id from admin_users where email = ${email} limit 1`;
if (existing) throw new Error("Admin E2E cleanup refused: an admin account already exists.");
const [admin] = await sql`insert into admin_users (email, password_hash) values (${email}, ${passwordHash}) returning id`;
let child;
let cookie = "";
let mediaId = "";
let storageKey = "";
let projectId = "";

async function waitForServer(origin) {
  for (let i = 0; i < 80; i++) {
    try { const response = await fetch(`${origin}/archdesignstudio`); if (response.ok) return; } catch {}
    await new Promise((resolve) => setTimeout(resolve, 250));
  }
  throw new Error("The local Next.js smoke-test server did not start.");
}
async function call(origin, path, method = "GET", body, withAuth = false) {
  const response = await fetch(`${origin}${path}`, {
    method,
    headers: { Origin: origin, ...(body instanceof FormData ? {} : body ? { "content-type": "application/json" } : {}), ...(withAuth && cookie ? { cookie } : {}), "x-forwarded-for": testIp },
    body: body instanceof FormData ? body : body ? JSON.stringify(body) : undefined,
  });
  return response;
}

try {
  child = spawn(process.execPath, ["node_modules/next/dist/bin/next", "dev", "-H", "127.0.0.1", "-p", "3203"], {
    cwd: process.cwd(), stdio: "ignore", windowsHide: true,
    env: { ...process.env, NODE_ENV: "development", ADMIN_PASSWORD_HASH: passwordHash, ADMIN_SESSION_SECRET: sessionSecret },
  });
  const origin = "http://127.0.0.1:3203";
  await waitForServer(origin);
  for (let i = 0; i < 8; i++) {
    const wrong = await call(origin, "/api/admin/auth/login", "POST", { email, password: "incorrect" });
    if (wrong.status !== 401) throw new Error(`Incorrect-password check returned ${wrong.status}, expected 401.`);
  }
  const limited = await call(origin, "/api/admin/auth/login", "POST", { email, password: "incorrect" });
  if (limited.status !== 429) throw new Error(`Rate-limit check returned ${limited.status}, expected 429.`);
  const login = await call(origin, "/api/admin/auth/login", "POST", { email, password });
  if (login.status !== 200) throw new Error(`Admin login returned ${login.status}.`);
  cookie = login.headers.getSetCookie().map((value) => value.split(";", 1)[0]).join("; ");
  if (!cookie) throw new Error("Admin login did not set a session cookie.");
  let response = await call(origin, "/api/admin/content", "GET", undefined, true);
  if (response.status !== 200) throw new Error("Authenticated content read failed.");
  const created = await call(origin, "/api/admin/content", "POST", { type: "about", slug: "e2e-smoke-check", title: "Smoke Check", description: "temporary", data: {}, displayOrder: 9999, isPublished: true }, true);
  if (created.status !== 201) throw new Error("Content creation failed.");
  const { item } = await created.json();
  response = await call(origin, "/api/admin/content", "PATCH", { id: item.id, item: { title: "Smoke Check Updated", isPublished: false } }, true);
  if (response.status !== 200 || (await response.json()).item.title !== "Smoke Check Updated") throw new Error("Content update/publish control failed.");
  response = await call(origin, "/api/admin/content", "DELETE", { id: item.id }, true);
  if (response.status !== 200) throw new Error("Content deletion failed.");

  const fileBytes = await readFile("public/images/founder.png");
  const form = new FormData();
  form.append("file", new Blob([fileBytes], { type: "image/png" }), "smoke-image.png");
  const uploaded = await call(origin, "/api/admin/media", "POST", form, true);
  if (uploaded.status !== 201) throw new Error(`Media upload failed (${uploaded.status}).`);
  const media = (await uploaded.json()).item;
  mediaId = media.id; storageKey = media.storageKey;
  const publicAsset = await fetch(media.url);
  const publicBytes = Buffer.from(await publicAsset.arrayBuffer());
  if (!publicAsset.ok || publicBytes.length < 1) throw new Error("Uploaded media could not be read publicly.");
  const projectResponse = await call(origin, "/api/admin/content", "POST", { type: "project", slug: "e2e-gallery-check", title: "Gallery Check", description: "temporary", data: { galleryMediaIds: [media.id] }, imageKey: media.storageKey, displayOrder: 9999, isPublished: false }, true);
  if (projectResponse.status !== 201) throw new Error("Project gallery creation failed.");
  projectId = (await projectResponse.json()).item.id;
  const [gallery] = await sql`select count(*)::int as images from project_images where project_id = ${projectId}`;
  if (gallery.images !== 1) throw new Error("Project gallery relation was not saved.");
  response = await call(origin, "/api/admin/media", "DELETE", { id: mediaId }, true);
  if (response.status !== 409) throw new Error("Referenced media was not protected from deletion.");
  response = await call(origin, "/api/admin/content", "DELETE", { id: projectId }, true);
  if (response.status !== 200) throw new Error("Project gallery cleanup failed.");
  projectId = "";
  response = await call(origin, "/api/admin/media", "DELETE", { id: mediaId }, true);
  if (response.status !== 200) throw new Error("Media delete failed.");
  mediaId = ""; storageKey = "";

  response = await call(origin, "/api/admin/auth/logout", "POST", {}, true);
  if (response.status !== 200) throw new Error("Logout failed.");
  const token = cookie.split("=", 2)[1];
  const sessionDigest = createHmac("sha256", sessionSecret).update(token).digest("hex");
  await sql`update admin_sessions set expires_at = now() - interval '1 second' where token_hash = ${sessionDigest}`;
  response = await call(origin, "/api/admin/content", "GET", undefined, true);
  if (response.status !== 401) throw new Error("Protected API remained accessible after logout.");
  process.stdout.write("Admin E2E: wrong password, rate limit, session expiry, protected CRUD, project gallery links, media upload/read/reference protection/delete, logout, and unauthorized rejection passed.\n");
} finally {
  if (child && !child.killed) child.kill();
  if (storageKey && process.env.AWS_ENDPOINT_URL_S3) {
    const s3 = new S3Client({ endpoint: process.env.AWS_ENDPOINT_URL_S3, region: process.env.AWS_REGION, forcePathStyle: true });
    await s3.send(new DeleteObjectCommand({ Bucket: "arch-design-studio-media", Key: storageKey })).catch(() => {});
  }
  if (projectId) await sql`delete from content_items where id = ${projectId}`;
  if (mediaId) await sql`delete from media_assets where id = ${mediaId}`;
  await sql`delete from admin_login_attempts where ip_hash = ${createHash("sha256").update(`${sessionSecret}:${testIp}`).digest("hex")}`;
  await sql`delete from admin_users where id = ${admin.id}`;
}
