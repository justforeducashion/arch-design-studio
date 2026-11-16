"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import { services as defaultServices } from "@/data/services";
import { ArrowUpRight, Chevron } from "@/components/icons";

export function ExpertiseCarousel({ services = defaultServices }: { services?: typeof defaultServices }) {
  const trackRef = useRef<HTMLDivElement>(null);
  const pausedRef = useRef(false);

  const move = (direction: 1 | -1) => {
    const track = trackRef.current;
    const firstCard = track?.querySelector<HTMLElement>(".service-card");
    if (!track || !firstCard) return;

    const gap = Number.parseFloat(getComputedStyle(track).columnGap || "0");
    const step = firstCard.getBoundingClientRect().width + gap;
    const atStart = track.scrollLeft <= 4;
    const atEnd = track.scrollLeft + track.clientWidth >= track.scrollWidth - 4;

    if (direction === 1 && atEnd) {
      track.scrollTo({ left: 0, behavior: "smooth" });
    } else if (direction === -1 && atStart) {
      track.scrollTo({ left: track.scrollWidth - track.clientWidth, behavior: "smooth" });
    } else {
      track.scrollBy({ left: direction * step, behavior: "smooth" });
    }
  };

  useEffect(() => {
    const interval = window.setInterval(() => {
      if (!pausedRef.current) move(1);
    }, 4000);
    return () => window.clearInterval(interval);
  }, []);

  return (
    <section className="expertise-section section-wrap" id="services" aria-labelledby="expertise-title">
      <div className="section-heading-row">
        <div>
          <p className="eyebrow" data-reveal="fade-up">What we do</p>
          <h2 id="expertise-title" data-reveal="fade-up" data-reveal-delay="1">Our Expertise<span className="heading-period">.</span></h2>
        </div>
        <div className="carousel-controls" aria-label="Service carousel controls">
          <button type="button" className="round-control" aria-label="Previous services" onClick={() => move(-1)}>
            <Chevron className="chevron-left" />
          </button>
          <button type="button" className="round-control" aria-label="Next services" onClick={() => move(1)}>
            <Chevron />
          </button>
        </div>
      </div>
      <div
        className="service-track"
        ref={trackRef}
        onMouseEnter={() => { pausedRef.current = true; }}
        onMouseLeave={() => { pausedRef.current = false; }}
        onFocus={() => { pausedRef.current = true; }}
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget as Node | null)) pausedRef.current = false;
        }}
      >
        {services.map((service, index) => (
          <a className="service-card" key={service.title} href="#contact" aria-label={`${service.title}, enquire about this service`} data-reveal="fade-up" data-reveal-delay={String(index + 1)}>
            <span className="service-image-wrap">
              <Image src={service.image} alt={service.alt} width={720} height={520} sizes="(max-width: 780px) 78vw, (max-width: 1100px) 46vw, 24vw" loading="lazy" />
              <span className="service-index">0{index + 1}</span>
            </span>
            <span className="service-card-copy">
              <span className="service-card-title">{service.title}</span>
              <span className="service-card-description">{service.description}</span>
            </span>
            <span className="service-card-arrow"><ArrowUpRight /></span>
          </a>
        ))}
      </div>
      <div className="carousel-footnote" data-reveal="fade-in"><span className="carousel-line" />A considered approach at every scale</div>
    </section>
  );
}
