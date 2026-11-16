import { ContextIcon, IntegratedIcon, QualityIcon, SupportIcon } from "@/components/icons";

const defaultReasons = [
  { title: "Quality Execution", text: "Care and consistency at every stage.", Icon: QualityIcon },
  { title: "Integrated Expertise", text: "Architecture and engineering, aligned.", Icon: IntegratedIcon },
  { title: "Contextual & Sustainable Design", text: "Solutions shaped for their setting.", Icon: ContextIcon },
  { title: "End-to-End Project Support", text: "A steady hand from start to finish.", Icon: SupportIcon },
];

export function WhyChooseUs({ reasons = defaultReasons }: { reasons?: { title: string; text: string }[] }) {
  return (
    <section className="why-section" aria-labelledby="why-title">
      <div className="why-inner section-wrap">
        <div className="why-heading">
          <p className="eyebrow" data-reveal="fade-up">Why choose us</p>
          <h2 id="why-title" data-reveal="fade-up" data-reveal-delay="1">A Reliable Partner<br />for Design &amp; Construction<span className="heading-period">.</span></h2>
        </div>
        <div className="reason-grid">
          {reasons.map(({ title, text }, index) => {
            const Icon = [QualityIcon, IntegratedIcon, ContextIcon, SupportIcon][index % 4];
            return (
            <div className="reason-item" key={title} data-reveal="fade-up" data-reveal-delay={String(index + 1)}>
              <Icon className="reason-icon" />
              <h3>{title}</h3>
              <p>{text}</p>
            </div>
          );})}
        </div>
      </div>
    </section>
  );
}
