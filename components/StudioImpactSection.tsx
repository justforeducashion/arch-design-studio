"use client";

import { useEffect, useRef } from "react";

export type StudioImpactStatistic = { value: number; suffix: string; label: string };

export const studioImpactStatistics: readonly StudioImpactStatistic[] = [
  { value: 6, suffix: "+", label: "YEARS IN PRACTICE" },
  { value: 250, suffix: "+", label: "PROJECTS DELIVERED" },
  { value: 5, suffix: "M+", label: "SQ. FT. CONSTRUCTED" },
  { value: 1, suffix: "", label: "STATE OPERATING" },
] as const;

const countDuration = 1400;

export function StudioImpactSection({ statistics = studioImpactStatistics }: { statistics?: readonly StudioImpactStatistic[] }) {
  const sectionRef = useRef<HTMLElement>(null);
  const valueRefs = useRef<Array<HTMLSpanElement | null>>([]);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const renderValues = (progress: number) => {
      const easedProgress = 1 - Math.pow(1 - progress, 3);
      statistics.forEach((statistic, index) => {
        const valueElement = valueRefs.current[index];
        if (!valueElement) return;
        const value = Math.round(statistic.value * easedProgress);
        valueElement.textContent = new Intl.NumberFormat("en-US").format(value);
      });
    };

    const showFinalValues = () => {
      statistics.forEach((statistic, index) => {
        const valueElement = valueRefs.current[index];
        if (valueElement) valueElement.textContent = new Intl.NumberFormat("en-US").format(statistic.value);
      });
    };

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) {
      showFinalValues();
      return;
    }

    let started = false;
    let animationFrame = 0;
    let startTime = 0;

    const observer = new IntersectionObserver((entries) => {
      if (started || !entries.some((entry) => entry.isIntersecting)) return;
      started = true;
      observer.disconnect();

      const animate = (time: number) => {
        if (startTime === 0) startTime = time;
        const progress = Math.min((time - startTime) / countDuration, 1);
        renderValues(progress);
        if (progress < 1) animationFrame = window.requestAnimationFrame(animate);
      };

      animationFrame = window.requestAnimationFrame(animate);
    }, { threshold: 0.2 });

    observer.observe(section);

    return () => {
      observer.disconnect();
      window.cancelAnimationFrame(animationFrame);
    };
  }, [statistics]);

  return (
    <section className="studio-impact" id="impact" aria-labelledby="studio-impact-title" ref={sectionRef}>
      <div className="studio-impact-inner">
        <div className="studio-impact-heading">
          <p className="studio-impact-eyebrow">Our Impact</p>
          <h2 id="studio-impact-title">Studio at a Glance<span aria-hidden="true">.</span></h2>
        </div>
        <div className="studio-impact-stats" aria-live="off">
          {statistics.map((statistic, index) => (
            <div className="studio-impact-stat" key={statistic.label}>
              <p className="studio-impact-value" aria-label={`${statistic.value}${statistic.suffix}`}>
                <span
                  ref={(element) => { valueRefs.current[index] = element; }}
                  aria-hidden="true"
                >0</span>
                {statistic.suffix && <span className="studio-impact-suffix" aria-hidden="true">{statistic.suffix}</span>}
              </p>
              <p className="studio-impact-label">{statistic.label}</p>
            </div>
          ))}
        </div>
        <p className="studio-impact-note">Provisional studio figures</p>
      </div>
    </section>
  );
}
