import Image from "next/image";
import { Trophy } from "@/components/icons";

const defaultAward = { image: "/images/architecture-convocation.png", alt: "Studio founder receiving a Bachelor of Architecture certificate during a convocation handshake", lead: "A Milestone in Architectural Education", description: "A proud academic milestone celebrating the foundation of architectural knowledge and professional development." };

export function AwardsSection({ award = defaultAward }: { award?: typeof defaultAward }) {
  return (
    <section className="awards-section section-wrap" aria-labelledby="awards-title">
      <figure className="award-figure" data-reveal="scale">
        <div className="award-image-frame">
          <Image
            className="award-photo"
            src={award.image}
            alt={award.alt}
            width={1122}
            height={1402}
            sizes="(max-width: 560px) calc(100vw - 36px), (max-width: 900px) 50vw, 48vw"
            unoptimized
          />
        </div>
        <figcaption className="award-image-number">RECOGNITION / 01</figcaption>
      </figure>
      <div className="award-divider" aria-hidden="true" />
      <div className="award-content">
        <Trophy className="award-icon" data-reveal="fade-in" />
        <p className="eyebrow" data-reveal="fade-up">Academic milestone</p>
        <h2 id="awards-title" data-reveal="fade-up" data-reveal-delay="1">Award &amp; Recognition</h2>
        <p className="award-lead" data-reveal="fade-up" data-reveal-delay="2">{award.lead}</p>
        <p className="award-description" data-reveal="fade-up" data-reveal-delay="2">{award.description}</p>
      </div>
    </section>
  );
}
