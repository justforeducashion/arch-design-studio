import Link from "next/link";
import { ProjectsCarousel } from "@/components/ProjectsCarousel";
import type { Project } from "@/data/projects";

export function ProjectsSection({ projects }: { projects?: Project[] }) {
  return (
    <section className="projects-section section-wrap" id="projects" aria-labelledby="projects-title">
      <div className="section-heading-row projects-heading-row">
        <div className="projects-heading-copy">
          <p className="eyebrow" data-reveal="fade-up">Selected work</p>
          <h2 id="projects-title" data-reveal="fade-up" data-reveal-delay="1">Completed Projects<span className="heading-period">.</span></h2>
          <p className="projects-intro" data-reveal="fade-up" data-reveal-delay="2">A selection of work across architecture, engineering and public infrastructure.</p>
        </div>
        <Link className="view-all-projects" href="/projects" data-reveal="fade-in" data-reveal-delay="2">
          View All Projects <span aria-hidden="true">→</span>
        </Link>
      </div>
      <ProjectsCarousel projects={projects} />
    </section>
  );
}
