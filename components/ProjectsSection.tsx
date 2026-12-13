import Link from "next/link";
import { ProjectsCarousel } from "@/components/ProjectsCarousel";
import type { Project } from "@/data/projects";

export function ProjectsSection({ projects }: { projects?: Project[] }) {
  return (
    <section className="projects-section section-wrap" id="projects" aria-labelledby="projects-title">
      <div className="section-heading-row projects-heading-row">
        <div className="projects-heading-copy">
          <p className="eyebrow">Selected work</p>
          <h2 id="projects-title">Completed Projects<span className="heading-period">.</span></h2>
          <p className="projects-intro">A selection of work across architecture, engineering and public infrastructure.</p>
        </div>
        <Link className="view-all-projects" href="/projects">
          View All Projects <span aria-hidden="true">→</span>
        </Link>
      </div>
      <ProjectsCarousel projects={projects} />
    </section>
  );
}
