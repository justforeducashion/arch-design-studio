import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "@/components/icons";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { projects } from "@/data/projects";
import { getSiteContent } from "@/lib/public-content";
import { createPageMetadata } from "@/lib/seo";

export const metadata = createPageMetadata(
  "Projects",
  "This portfolio page currently contains illustrative sample projects, not verified completed commissions. Confirmed project details will be added when available.",
  "/projects",
  { index: false, follow: true },
);

export default async function ProjectsPage() {
  const content = await getSiteContent();
  const projectItems = content.projects.length ? content.projects : projects;
  return (
    <>
      <SiteHeader />
      <main className="all-projects-page section-wrap">
        <header className="all-projects-heading">
          <p className="eyebrow" data-reveal="fade-up">Selected work</p>
          <h1 data-reveal="fade-up" data-reveal-delay="1">Completed Projects<span className="heading-period">.</span></h1>
          <p data-reveal="fade-up" data-reveal-delay="2">Illustrative sample projects across architecture, engineering and public infrastructure.</p>
          <Link className="return-home-link" href="/#home" data-reveal="fade-in" data-reveal-delay="2">
            Return to homepage <ArrowUpRight />
          </Link>
        </header>

        <div className="project-list">
          {projectItems.map((project, index) => (
            <article className="project-list-item" key={project.number} data-reveal="fade-up" data-reveal-delay={String(index % 3)}>
              <div className="project-list-image">
                <Image
                  src={project.image}
                  alt={project.alt}
                  fill
                  sizes="(max-width: 780px) 100vw, 42vw"
                  loading="lazy"
                />
                <span className="project-number">{project.number}</span>
              </div>
              <div className="project-list-copy">
                <p className="project-category">{project.category}</p>
                <h2>{project.title}</h2>
                <p>{project.description}</p>
                <span className="project-pending">Sample content · project information pending</span>
              </div>
            </article>
          ))}
        </div>
      </main>
      <SiteFooter contactInfo={content.contact} />
    </>
  );
}
