import { SiteHeader } from "@/components/SiteHeader";

export function RouteLoading({ page }: { page: string }) {
  return (
    <>
      <SiteHeader />
      <main className="route-loading section-wrap" aria-busy="true" aria-live="polite">
        <p className="eyebrow">{page}</p>
        <p className="route-loading-text">Loading page content…</p>
        <div className="route-loading-track" aria-hidden="true"><span /></div>
      </main>
    </>
  );
}
