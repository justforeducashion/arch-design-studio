import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { adminUsers } from "@/db/schema";
import { createAdminSession, recordLoginAttempt, requireSameOrigin } from "@/lib/admin-auth";
import { db } from "@/lib/db";

const loginSchema = z.object({ email: z.string().email().max(254), password: z.string().min(1).max(256) });
const allowedEmail = "mubashshirk7666@gmail.com";

export async function POST(request: Request) {
  if (!requireSameOrigin(request)) return NextResponse.json({ error: "Request rejected." }, { status: 403 });
  if (!db || !process.env.ADMIN_PASSWORD_HASH || !process.env.ADMIN_SESSION_SECRET) {
    return NextResponse.json({ error: "Admin setup is incomplete. Configure the local admin environment first." }, { status: 503 });
  }
  const parsed = loginSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Enter a valid email and password." }, { status: 400 });
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  const [user] = await db.select().from(adminUsers).where(eq(adminUsers.email, allowedEmail)).limit(1);
  const configuredHash = process.env.ADMIN_PASSWORD_HASH;
  const storedHash = user?.passwordHash || configuredHash;
  const passwordMatches = await bcrypt.compare(parsed.data.password, storedHash).catch(() => false);
  const emailMatches = parsed.data.email.trim().toLowerCase() === allowedEmail;
  const success = !!user && emailMatches && passwordMatches;
  const permitted = await recordLoginAttempt(ip, success);
  if (!permitted) return NextResponse.json({ error: "Too many login attempts. Try again in 15 minutes." }, { status: 429 });
  if (!success) return NextResponse.json({ error: "The email or password is incorrect." }, { status: 401 });
  await createAdminSession(user.id);
  return NextResponse.json({ ok: true });
}
