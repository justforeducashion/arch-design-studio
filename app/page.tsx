import Image from "next/image";
import { Suspense } from "react";
import { AwardsSection } from "@/components/AwardsSection";
import { ContactSection } from "@/components/ContactSection";
import { ExpertiseCarousel } from "@/components/ExpertiseCarousel";
import { FounderSection } from "@/components/FounderSection";
import { ProjectsSection } from "@/components/ProjectsSection";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { StudioImpactSection } from "@/components/StudioImpactSection";
import { WhyChooseUs } from "@/components/WhyChooseUs";
import { getSiteContent } from "@/lib/public-content";
import { createPageMetadata } from "@/lib/seo";

export const metadata = createPageMetadata(
  "Architecture & Engineering in Arvi",
  "Arch Design Studio offers architecture and civil engineering in Arvi, Wardha, Maharashtra, along with government project and construction support services.",
  "/",
);

export const instant = false;

function Hero() {
  return (
    <section className="hero" id="home" aria-labelledby="hero-title">
      <div className="hero-copy">
        <p className="eyebrow hero-eyebrow" data-reveal="fade-up" data-reveal-trigger="load">Engineering &amp; Architecture</p>
        <h1 id="hero-title" data-reveal="fade-up" data-reveal-delay="1" data-reveal-trigger="load">
          <span className="hero-title-line"><span>Engineering</span> <span>Spaces.</span></span>
          <span className="hero-title-line"><span>Building</span> <span>Communities.</span></span>
        </h1>
        <p className="hero-description" data-reveal="fade-up" data-reveal-delay="2" data-reveal-trigger="load">
          Based in Arvi, Wardha, Arch Design Studio offers thoughtful architecture
          and dependable engineering for the places where people live, work and come together.
        </p>
        <div className="hero-actions">
          <a className="button button-primary" href="#projects" data-reveal="fade-up" data-reveal-delay="3" data-reveal-trigger="load">
            Our Projects <span aria-hidden="true">↗</span>
          </a>
          <a className="button button-secondary" href="#services" data-reveal="fade-up" data-reveal-delay="4" data-reveal-trigger="load">Our Services</a>
        </div>
      </div>
      <div className="hero-visual" aria-label="Illustration of a contemporary institutional building" data-reveal="scale" data-reveal-delay="6" data-reveal-trigger="load">
        <div className="hero-image-frame">
          <Image
            className="hero-photo"
            src="/images/hero-building-photo.png"
            alt="Contemporary institutional architecture in pale stone and bronze-toned glass"
            fill
            preload
            sizes="(max-width: 820px) 100vw, 52vw"
          />
        </div>
        <div className="hero-image-caption" data-reveal="fade-up" data-reveal-delay="8" data-reveal-trigger="load">
          <span>01 / 04</span><span>Spaces made with purpose</span>
        </div>
        <div className="hero-vertical-label" data-reveal="fade-up" data-reveal-delay="7" data-reveal-trigger="load">ARCHITECTURE · ENGINEERING · CONSTRUCTION</div>
      </div>
      <a className="scroll-cue" href="#services" aria-label="Scroll to our expertise" data-reveal="fade-up" data-reveal-delay="5" data-reveal-trigger="load">
        <span>Scroll to explore</span><span className="scroll-cue-line" />
      </a>
    </section>
  );
}

async function HomeContent() {
  const content = await getSiteContent();
  return (
    <>
      <SiteHeader />
      <main>
        <Hero />
        <ExpertiseCarousel services={content.expertise} />
        <FounderSection founder={content.founder} />
        <AwardsSection award={content.award} />
        <StudioImpactSection statistics={content.statistics} />
        <ProjectsSection projects={content.projects} />
        <WhyChooseUs reasons={content.reasons} />
        <ContactSection contactInfo={content.contact} />
      </main>
      <SiteFooter contactInfo={content.contact} />
    </>
  );
}

export default function Home() {
  return <Suspense fallback={null}><HomeContent /></Suspense>;
}
