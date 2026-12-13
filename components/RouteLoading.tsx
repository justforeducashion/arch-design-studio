import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";

function SkeletonBar({ className }: { className: string }) {
  return <span className={`route-skeleton-bar ${className}`} aria-hidden="true" />;
}

function ContactSkeleton() {
  return (
    <main aria-busy="true" className="route-skeleton-contact">
      <p className="route-skeleton-announcement" role="status">Loading Contact page…</p>
      <section className="contact-section section-wrap">
        <div className="contact-heading" aria-hidden="true">
          <SkeletonBar className="route-skeleton-eyebrow" />
          <SkeletonBar className="route-skeleton-contact-title" />
        </div>

        <div className="contact-layout">
          <div className="contact-information route-skeleton-contact-information" aria-hidden="true">
            <div className="contact-detail contact-detail-address">
              <SkeletonBar className="route-skeleton-contact-icon" />
              <div className="route-skeleton-contact-copy">
                <SkeletonBar className="route-skeleton-label" />
                <div className="route-skeleton-address-lines">
                  <SkeletonBar className="route-skeleton-line route-skeleton-line-wide" />
                  <SkeletonBar className="route-skeleton-line route-skeleton-line-medium" />
                  <SkeletonBar className="route-skeleton-line route-skeleton-line-short" />
                  <SkeletonBar className="route-skeleton-line route-skeleton-line-wide" />
                </div>
              </div>
            </div>
            <div className="contact-detail">
              <SkeletonBar className="route-skeleton-contact-icon" />
              <div className="route-skeleton-contact-copy">
                <SkeletonBar className="route-skeleton-label" />
                <SkeletonBar className="route-skeleton-line route-skeleton-line-medium" />
              </div>
            </div>
            <div className="contact-detail">
              <SkeletonBar className="route-skeleton-contact-icon" />
              <div className="route-skeleton-contact-copy">
                <SkeletonBar className="route-skeleton-label" />
                <SkeletonBar className="route-skeleton-line route-skeleton-line-wide" />
              </div>
            </div>
            <div className="contact-detail">
              <SkeletonBar className="route-skeleton-contact-icon" />
              <div className="route-skeleton-contact-copy">
                <SkeletonBar className="route-skeleton-label" />
                <SkeletonBar className="route-skeleton-line route-skeleton-line-medium" />
                <SkeletonBar className="route-skeleton-line route-skeleton-line-short" />
              </div>
            </div>
            <div className="contact-actions">
              <SkeletonBar className="route-skeleton-button" />
            </div>
          </div>

          <div className="contact-map-panel" aria-hidden="true">
            <div className="contact-map-frame">
              <SkeletonBar className="route-skeleton-map" />
            </div>
            <SkeletonBar className="route-skeleton-button route-skeleton-directions" />
          </div>
        </div>
      </section>
    </main>
  );
}

function ProjectsSkeleton() {
  return (
    <main className="all-projects-page section-wrap" aria-busy="true">
      <p className="route-skeleton-announcement" role="status">Loading Projects page…</p>
      <header className="all-projects-heading" aria-hidden="true">
        <SkeletonBar className="route-skeleton-eyebrow" />
        <SkeletonBar className="route-skeleton-projects-title" />
        <SkeletonBar className="route-skeleton-projects-intro" />
        <SkeletonBar className="route-skeleton-return-link" />
      </header>

      <div className="project-list" aria-hidden="true">
        {Array.from({ length: 6 }, (_, index) => (
          <article className="project-list-item" key={index}>
            <div className="project-list-image">
              <SkeletonBar className="route-skeleton-project-image" />
            </div>
            <div className="project-list-copy">
              <SkeletonBar className="route-skeleton-category" />
              <SkeletonBar className="route-skeleton-project-title" />
              <SkeletonBar className="route-skeleton-description route-skeleton-description-wide" />
              <SkeletonBar className="route-skeleton-description route-skeleton-description-short" />
              <SkeletonBar className="route-skeleton-project-note" />
            </div>
          </article>
        ))}
      </div>
    </main>
  );
}

export function RouteLoading({ page }: { page: "Contact" | "Projects" }) {
  return (
    <>
      <SiteHeader />
      {page === "Contact" ? <ContactSkeleton /> : <ProjectsSkeleton />}
      <SiteFooter />
    </>
  );
}
