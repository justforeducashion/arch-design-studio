"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { Chevron } from "@/components/icons";
import { projects } from "@/data/projects";

export function ProjectsCarousel({ projects: projectItems = projects }: { projects?: typeof projects }) {
  const viewportRef = useRef<HTMLDivElement>(null);
  const pausedRef = useRef(false);

  const move = (direction: -1 | 1) => {
    const viewport = viewportRef.current;
    if (!viewport) return;
    const card = viewport.querySelector<HTMLElement>(".project-carousel-card");
    const track = viewport.querySelector<HTMLElement>(".project-carousel-track");
    const gap = track ? Number.parseFloat(getComputedStyle(track).gap) || 0 : 0;
    viewport.scrollBy({ left: direction * ((card?.getBoundingClientRect().width || viewport.clientWidth) + gap), behavior: "smooth" });
  };

  useEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport) return;
    const timer = window.setInterval(() => {
      if (pausedRef.current) return;

      const atEnd = viewport.scrollLeft + viewport.clientWidth >= viewport.scrollWidth - 2;
      if (atEnd) {
        viewport.scrollTo({ left: 0, behavior: "smooth" });
      } else {
        move(1);
      }
    }, 4500);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <div className="projects-carousel">
      <div className="project-carousel-controls" aria-label="Project carousel controls">
        <button type="button" className="round-control" aria-label="Previous projects" onClick={() => move(-1)}>
          <Chevron className="chevron-left" />
        </button>
        <button type="button" className="round-control" aria-label="Next projects" onClick={() => move(1)}>
          <Chevron />
        </button>
      </div>
      <div
        className="project-carousel-window"
        ref={viewportRef}
        onFocus={() => { pausedRef.current = true; }}
        onBlur={() => { pausedRef.current = false; }}
        tabIndex={0}
        aria-label="Selected projects"
      >
        <div className="project-carousel-track">
          {projectItems.map((project) => (
            <article className="project-carousel-card project-card" key={project.number} data-reveal="fade-up" data-reveal-delay={String((Number(project.number) - 1) % 3)}>
              <div className="project-image-frame">
                <Image src={project.image} alt={project.alt} fill sizes="(max-width: 700px) 86vw, (max-width: 1000px) 48vw, 32vw" loading="lazy" />
                <span className="project-number">{project.number} / 06</span>
              </div>
              <div className="project-meta"><span className="project-category">{project.category}</span></div>
              <div className="project-title-row"><h3>{project.title}</h3><span className="project-title-arrow" aria-hidden="true">↗</span></div>
            </article>
          ))}
        </div>
      </div>
      <p className="sample-note">Illustrative sample projects — verified project information to be supplied.</p>
    </div>
  );
}
