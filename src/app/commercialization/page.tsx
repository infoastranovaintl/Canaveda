import { PageHero } from "@/components/shared/PageHero";
import { Reveal } from "@/components/shared/Reveal";
import { Sprout, Microscope, Settings2, Spline, FlaskConical, ShieldCheck, FileBadge, Factory, Rocket, Globe, Handshake, Building2, FlaskRound, BadgeCheck, Briefcase } from "lucide-react";

export const metadata = { title: "R&D to Commercialization" };

const stages = [
  { icon: Sprout, title: "Raw Fiber", text: "Sourcing and selecting regenerative natural fibers such as hemp, nettle, banana and linen as the foundation for development." },
  { icon: Microscope, title: "Research & Characterization", text: "Analyzing fiber properties, structure and behavior to understand performance potential and suitability for applications." },
  { icon: Settings2, title: "Processing & Formulation", text: "Developing processing methods and material formulations that translate raw fiber into workable inputs." },
  { icon: Spline, title: "Material / Yarn Development", text: "Creating yarns, fabrics, composites and material systems tailored to target applications." },
  { icon: FlaskConical, title: "Prototyping", text: "Building prototypes to evaluate form, function and feasibility in real-world contexts." },
  { icon: ShieldCheck, title: "Testing & Validation", text: "Assessing prototypes against application requirements and refining performance with partner feedback." },
  { icon: FileBadge, title: "IP & Patents", text: "Protecting developed know-how, processes and designs through appropriate intellectual property pathways where applicable." },
  { icon: Factory, title: "Pilot Production", text: "Scaling from prototype to pilot runs to validate manufacturability and consistency." },
  { icon: Rocket, title: "Commercialization", text: "Bringing validated solutions to market through manufacturing partners, brands and product channels." },
  { icon: Globe, title: "Global Licensing", text: "Enabling broader adoption through technology licensing and strategic partnerships across regions." },
];

const models = [
  { icon: BadgeCheck, title: "Technology Licensing", text: "License Canaveda-developed formulations, processes and know-how to manufacturing and brand partners." },
  { icon: Handshake, title: "Joint Ventures", text: "Co-build ventures with strategic partners to bring natural-fiber solutions to specific markets or sectors." },
  { icon: Building2, title: "Industrial Partnerships", text: "Collaborate with mills and manufacturers to integrate Canaveda materials into production." },
  { icon: FlaskRound, title: "Product Development", text: "Co-develop products with brands seeking natural-fiber alternatives for their lines." },
  { icon: Briefcase, title: "Own Brand Development", text: "Selectively develop Canaveda-led products that demonstrate the potential of our platforms." },
];

export default function CommercializationPage() {
  return (
    <>
      <PageHero title="From Fiber to Market." description="Canaveda follows a structured innovation pipeline that turns regenerative natural fibers into validated, scalable solutions." image="https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&w=1800&q=80" />
      <section className="section-pad bg-offwhite">
        <div className="container-shell">
          <div className="max-w-3xl">
            <h2 className="section-title">A Clear Path from Research to Scale.</h2>
            <p className="mt-6 text-ink/75 leading-8">Every Canaveda solution moves through a deliberate process — from fiber selection and research to validation, IP and commercialization. This structure allows us to collaborate effectively with partners at every stage.</p>
          </div>
          <div className="mt-14 grid gap-6 md:grid-cols-2">
            {stages.map((s, i) => (
              <Reveal key={s.title} delay={i * 40} className="h-full"><div className="flex h-full gap-5 rounded-3xl border border-beige/50 bg-cream p-7">
                <div className="shrink-0">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-botanical text-forest"><s.icon size={22} strokeWidth={1.5} /></div>
                </div>
                <div>
                  <p className="text-[0.68rem] font-semibold tracking-[0.16em] uppercase text-natural">Stage {i + 1}</p>
                  <h3 className="mt-1 font-heading text-xl font-semibold text-forest">{s.title}</h3>
                  <p className="mt-2 text-sm text-ink/70 leading-7">{s.text}</p>
                </div>
              </div></Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="section-pad bg-forest text-cream">
        <div className="container-shell">
          <h2 className="section-title section-title-light">Built for Partnership &amp; Scale.</h2>
          <p className="mt-6 max-w-3xl text-cream/75 leading-8">Canaveda is structured as an R&amp;D and IP company. We bring natural-fiber innovation to market through flexible collaboration models that fit the needs of brands, manufacturers and investors.</p>
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {models.map((m, i) => (
              <Reveal key={m.title} delay={i * 60} className="h-full"><div className="h-full rounded-3xl border border-cream/15 p-7">
                <m.icon className="text-beige" size={28} strokeWidth={1.4} />
                <h3 className="mt-5 font-heading text-xl font-semibold text-cream">{m.title}</h3>
                <p className="mt-3 text-sm text-cream/70 leading-7">{m.text}</p>
              </div></Reveal>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}

