import { PageHero } from "@/components/shared/PageHero";
import Image from "next/image";
import { Leaf, FlaskConical, Globe2, Recycle, Target, Eye, Heart } from "lucide-react";
import { Reveal } from "@/components/shared/Reveal";

export const metadata = { title: "About" };

const values = [
  { icon: Leaf, title: "Sustainable Resources", text: "We prioritize regenerative natural fibers and responsible sourcing pathways." },
  { icon: FlaskConical, title: "Science-Driven Innovation", text: "Research, formulation and testing guide our material development." },
  { icon: Globe2, title: "Global Impact", text: "We design platforms and partnerships that scale across industries and regions." },
  { icon: Recycle, title: "Circular Thinking", text: "We explore ways to turn natural and agricultural resources into lasting value." },
  { icon: Heart, title: "Collaborative Partnership", text: "We work with farmers, mills, brands and researchers across the value chain." },
  { icon: Target, title: "Purposeful Design", text: "Every material is developed with real applications and real users in mind." },
];

export default function AboutPage() {
  return (
    <>
      <PageHero title="Rooted in Nature. Driven by Science." description="Canaveda is a natural-fiber research and development company building the next generation of materials from regenerative fibers." image="https://images.unsplash.com/photo-1470058869958-2a77ade41c02?auto=format&fit=crop&w=1800&q=80" />
      <section className="section-pad bg-offwhite">
        <div className="container-shell grid gap-12 lg:grid-cols-2 lg:items-center">
          <div>
            <h2 className="section-title">From Natural Fibers to New Possibilities.</h2>
            <p className="mt-6 text-ink/75 leading-8">Canaveda was founded on a simple belief: nature already holds the building blocks for the materials of the future. By combining natural-fiber knowledge with material science, we transform regenerative fibers into textiles, biomaterials, food ingredients and finished products.</p>
            <p className="mt-4 text-ink/75 leading-8">Our platform begins with hemp and extends to nettle, banana, linen and other regenerative fibers — giving us the flexibility to develop solutions for diverse industries while staying grounded in a single purpose: making better materials for life.</p>
          </div>
          <div className="relative min-h-[420px] overflow-hidden rounded-[1.75rem]"><Image src="https://images.unsplash.com/photo-1501004318641-b39e6451bec6?auto=format&fit=crop&w=1200&q=80" alt="Natural hemp plants in a field" fill className="object-cover" sizes="(max-width: 1024px) 100vw, 50vw" /></div>
        </div>
      </section>
      <section className="section-pad bg-cream">
        <div className="container-shell grid gap-10 md:grid-cols-2">
          <Reveal><div className="h-full rounded-3xl border border-beige/50 bg-offwhite p-10">
            <div className="flex items-center gap-3 text-natural"><Target size={26} strokeWidth={1.5} /></div>
            <h3 className="mt-5 font-heading text-2xl font-semibold text-forest">Turning regenerative fibers into real-world solutions.</h3>
            <p className="mt-4 text-ink/75 leading-8">To research, develop and scale natural-fiber materials and products that help industries move toward more responsible, high-performance alternatives.</p>
          </div></Reveal>
          <Reveal delay={120}><div className="h-full rounded-3xl bg-forest p-10 text-cream">
            <div className="flex items-center gap-3 text-beige"><Eye size={26} strokeWidth={1.5} /></div>
            <h3 className="mt-5 font-heading text-2xl font-semibold text-cream">A world built with nature&apos;s smartest fibers.</h3>
            <p className="mt-4 text-cream/75 leading-8">To become a global natural-fiber R&amp;D and IP company whose platforms power the next generation of materials, textiles and sustainable products.</p>
          </div></Reveal>
        </div>
      </section>
      <section className="section-pad bg-offwhite">
        <div className="container-shell">
          <h2 className="section-title">Principles That Guide Our Work.</h2>
          <div className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {values.map((v, i) => (<Reveal key={v.title} delay={i * 50}><div className="border-t border-beige/70 pt-6"><v.icon className="text-natural" size={28} strokeWidth={1.5} /><h3 className="mt-4 font-heading text-xl font-semibold text-forest">{v.title}</h3><p className="mt-3 text-ink/70 leading-7">{v.text}</p></div></Reveal>))}
          </div>
        </div>
      </section>
      <section className="section-pad bg-botanical">
        <div className="container-shell grid gap-12 lg:grid-cols-2 lg:items-center">
          <Reveal className="order-2 lg:order-1"><div className="relative min-h-[400px] overflow-hidden rounded-[1.75rem]"><Image src="https://images.unsplash.com/photo-1464226184884-fa280b87c399?auto=format&fit=crop&w=1200&q=80" alt="Natural fiber agricultural sourcing" fill className="object-cover" sizes="(max-width: 1024px) 100vw, 50vw" /></div></Reveal>
          <div className="order-1 lg:order-2">
            <h2 className="section-title">Grown by Nature. Chosen with Care.</h2>
            <p className="mt-6 text-ink/75 leading-8">We focus on regenerative natural fibers — including hemp, nettle, banana and linen — that can be cultivated and processed with respect for land, communities and long-term value.</p>
            <p className="mt-4 text-ink/75 leading-8">Our sourcing approach supports responsible material development and encourages closer collaboration with farmers and local partners.</p>
          </div>
        </div>
      </section>
      <section className="section-pad bg-offwhite">
        <div className="container-shell grid gap-12 lg:grid-cols-2 lg:items-center">
          <div>
            <h2 className="section-title">Science at the Core.</h2>
            <p className="mt-6 text-ink/75 leading-8">Canaveda is built around research and development. We study fibers, develop formulations, prototype materials and validate applications — building the know-how that becomes our intellectual property.</p>
            <p className="mt-4 text-ink/75 leading-8">This R&amp;D-first model allows us to work across textiles, materials, composites and food ingredients while staying focused on what we do best: turning natural fibers into usable technology.</p>
          </div>
          <div className="relative min-h-[400px] overflow-hidden rounded-[1.75rem]"><Image src="https://images.unsplash.com/photo-1532187863486-abf9dbad1b69?auto=format&fit=crop&w=1200&q=80" alt="Research and development laboratory" fill className="object-cover" sizes="(max-width: 1024px) 100vw, 50vw" /></div>
        </div>
      </section>
      <section className="section-pad bg-forest text-cream">
        <div className="container-shell grid gap-10 lg:grid-cols-2 lg:items-center">
          <div>
            <h2 className="section-title section-title-light">Built for Global Collaboration.</h2>
            <p className="mt-6 text-cream/75 leading-8">Natural-fiber innovation matters most when it reaches real industries. Canaveda works with brands, manufacturers, researchers and development partners to bring material solutions from concept to market.</p>
          </div>
          <div className="grid grid-cols-2 gap-6">
            {[{ k: "5+", v: "Fiber platforms" }, { k: "8+", v: "Application sectors" }, { k: "3", v: "Core business verticals" }, { k: "1", v: "Integrated R&D vision" }].map((s, i) => (
              <Reveal key={s.v} delay={i * 70}><div className="rounded-2xl border border-cream/15 p-6"><p className="font-heading text-3xl font-bold text-beige">{s.k}</p><p className="mt-2 text-sm text-cream/70">{s.v}</p></div></Reveal>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
