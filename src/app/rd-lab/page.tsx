import { PageHero } from "@/components/shared/PageHero";
import Image from "next/image";
import { Microscope, Spline, Layers, FlaskConical, Boxes, Wrench, ShieldCheck, Search } from "lucide-react";
import { Reveal } from "@/components/shared/Reveal";

export const metadata = { title: "R&D Lab" };

const areas = [
  { icon: Search, title: "Fiber Analysis", text: "Characterizing natural fibers to understand structure, behavior and application potential." },
  { icon: Spline, title: "Yarn Development", text: "Exploring spinning, blending and yarn formation for textile and technical uses." },
  { icon: Layers, title: "Fabric Development", text: "Developing woven and knitted constructions tailored to performance and feel." },
  { icon: FlaskConical, title: "Material Formulation", text: "Formulating bio-based materials and composites for targeted applications." },
  { icon: Boxes, title: "Composite Development", text: "Combining natural fibers with matrices to explore lightweight material systems." },
  { icon: Wrench, title: "Prototype Development", text: "Turning concepts into tangible prototypes for evaluation and iteration." },
  { icon: ShieldCheck, title: "Product Testing", text: "Assessing prototypes against application requirements in collaboration with partners." },
  { icon: Microscope, title: "Application Research", text: "Mapping material capabilities to real industry needs and use cases." },
];

const workflow = ["Fiber Characterization", "Processing", "Blending", "Formulation", "Prototyping", "Testing", "Commercialization"];

export default function RDLabPage() {
  return (
    <>
      <PageHero title="Where Natural Fibers Become New Materials." description="Canaveda's research and development work connects fiber science, material formulation and application development under one platform." image="https://images.unsplash.com/photo-1532187863486-abf9dbad1b69?auto=format&fit=crop&w=1800&q=80" />
      <section className="section-pad bg-offwhite">
        <div className="container-shell">
          <Reveal><div className="max-w-3xl">
            <h2 className="section-title">From Fiber Science to Applied Innovation.</h2>
            <p className="mt-6 text-ink/75 leading-8">Our R&amp;D platform brings together the capabilities needed to move natural fibers from raw material to application-ready solutions. We work iteratively — testing, learning and refining with partners.</p>
          </div></Reveal>
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {areas.map((a, i) => (
              <Reveal key={a.title} delay={i * 60}>
                <div className="h-full rounded-3xl border border-beige/50 bg-cream p-7">
                  <a.icon className="text-natural" size={28} strokeWidth={1.4} />
                  <h3 className="mt-5 font-heading text-xl font-semibold text-forest">{a.title}</h3>
                  <p className="mt-3 text-sm text-ink/70 leading-7">{a.text}</p>
                </div>
              </Reveal>
            ))}
          </div>
          <p className="mt-8 text-sm text-ink/55">Capabilities described reflect Canaveda&apos;s R&amp;D focus areas and development platform. Specific equipment, certifications and testing protocols are shared in relevant partner contexts.</p>
        </div>
      </section>

      <section className="section-pad bg-cream">
        <div className="container-shell grid gap-12 lg:grid-cols-2 lg:items-center">
          <Reveal><div className="relative min-h-[420px] overflow-hidden rounded-[1.75rem]">
            <Image src="https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=1200&q=80" alt="Material research and laboratory work" fill className="object-cover" sizes="(max-width: 1024px) 100vw, 50vw" />
          </div></Reveal>
          <Reveal delay={120}><div>
            <h2 className="section-title">A Structured Path from Fiber to Market.</h2>
            <ol className="mt-8 space-y-4">
              {workflow.map((w, i) => (
                <li key={w} className="flex items-start gap-4">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-forest text-cream text-xs font-semibold">{i + 1}</span>
                  <div className="pt-1">
                    <p className="font-heading font-semibold text-forest">{w}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div></Reveal>
        </div>
      </section>

      <section className="section-pad bg-forest text-cream">
        <div className="container-shell max-w-3xl">
          <h2 className="section-title section-title-light">Built for Collaboration.</h2>
          <p className="mt-6 text-cream/75 leading-8">Canaveda&apos;s lab is not an isolated research space — it is a collaboration platform. We work with manufacturers, brands, universities and industrial partners to co-develop materials that meet real performance and market needs.</p>
        </div>
      </section>
    </>
  );
}

