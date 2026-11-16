import { NextResponse } from "next/server";
import { clearAdminSession, getAdminSession, requireSameOrigin } from "@/lib/admin-auth";

export async function POST(request: Request) {
  if (!requireSameOrigin(request)) return NextResponse.json({ error: "Request rejected." }, { status: 403 });
  if (await getAdminSession()) await clearAdminSession();
  return NextResponse.json({ ok: true });
}
