import { AdminConsole } from "@/components/admin/AdminConsole";
import { getAdminSession } from "@/lib/admin-auth";
import { connection } from "next/server";
import { Suspense } from "react";

export const instant = false;

export const metadata = { title: "Studio Admin | ARCH DESIGN STUDIO", robots: { index: false, follow: false } };

async function AdminSessionPage() {
  await connection();
  const session = await getAdminSession();
  return <AdminConsole authenticated={!!session} />;
}

export default function AdminPage() {
  return <Suspense fallback={<main aria-busy="true" className="cms-login-page">Loading studio workspace…</main>}><AdminSessionPage /></Suspense>;
}
