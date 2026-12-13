import Image from "next/image";

const defaultFounder = {
  name: "Akbar Khan",
  description: "With a bachelor's degree in Architecture and expertise in architecture and design, the founder brings a practical approach to shaping considered spaces and public works.",
  image: "/images/founder.png",
  role: "Civil Engineer | Architecture & Design | PWD Contractor",
  credentials: ["Bachelor's degree in Architecture", "Architecture & Design", "PWD Contractor"],
};

export function FounderSection({ founder = defaultFounder }: { founder?: typeof defaultFounder }) {
  return (
    <section className="founder-section section-wrap" id="about" aria-labelledby="founder-title">
      <div className="founder-portrait-frame" data-reveal="slide-left">
        <Image className="founder-portrait-photo" src={founder.image} alt="Portrait of Akbar Khan" fill loading="lazy" sizes="(max-width: 780px) 100vw, 50vw" />
      </div>
      <div className="founder-copy">
        <p className="eyebrow" data-reveal="slide-right">Meet the founder</p>
        <h2 id="founder-title" data-reveal="slide-right" data-reveal-delay="1">{founder.name}</h2>
        <p className="founder-role" data-reveal="slide-right" data-reveal-delay="1">{founder.role.split("|").map((role, index) => <span key={role.trim()}>{index > 0 && <i aria-hidden="true" />}{role.trim()}</span>)}</p>
        <p className="founder-description" data-reveal="slide-right" data-reveal-delay="2">{founder.description}</p>
        <div className="founder-rule" data-reveal="fade-in" data-reveal-delay="2" />
        <div className="founder-credentials" aria-label="Founder areas of expertise">
          {founder.credentials.map((item, index) => <div className="founder-credential" key={item} data-reveal="fade-up" data-reveal-delay={String(index + 1)}><span className="credential-index">0{index + 1}</span><span>{item}</span></div>)}
        </div>
      </div>
    </section>
  );
}
