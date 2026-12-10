import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Building2, Factory, GraduationCap, Sprout, Landmark, Handshake, Cog } from "lucide-react";

const partners = [
  { icon: Building2, label: "Brands & Manufacturers" },
  { icon: Factory, label: "Textile Mills" },
  { icon: GraduationCap, label: "Researchers & Universities" },
  { icon: Sprout, label: "Farmers & Communities" },
  { icon: Handshake, label: "Investors & Development Partners" },
  { icon: Landmark, label: "Government & NGOs" },
  { icon: Cog, label: "Industrial Partners" },
];

export function PartnershipCTA() {
  return (
    <section className="section-pad bg-botanical">
      <div className="container-shell grid gap-12 lg:grid-cols-2 lg:items-center">
        <div className="relative min-h-[420px] lg:min-h-[560px]">
          <Image src="https://images.unsplash.com/photo-1521737711867-e3b97375f902?auto=format&fit=crop&w=1200&q=80" alt="Collaborative partnership meeting" fill className="object-cover" sizes="(max-width: 1024px) 100vw, 50vw" />
          <div className="absolute inset-0 bg-forest/10" />
        </div>
        <div className="lg:pl-6">
          <h2 className="section-title">Partner With Canaveda</h2>
          <p className="mt-4 font-heading text-2xl text-natural">Let's Build the Next Generation of Natural Materials.</p>
          <p className="mt-5 text-ink/75 leading-8 max-w-xl">
            We collaborate across the value chain — from fiber and research to manufacturing and market — to turn natural-fiber innovation into scalable, real-world solutions.
          </p>
          <ul className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3">
            {partners.map((p) => (
              <li key={p.label} className="flex items-center gap-3 text-[0.92rem] text-ink/80">
                <p.icon size={18} className="text-natural shrink-0" strokeWidth={1.5} />
                <span>{p.label}</span>
              </li>
            ))}
          </ul>
          <div className="mt-10 flex flex-wrap gap-4">
            <Link href="/partnerships" className="btn-primary">Work With Us <ArrowRight size={16} /></Link>
            <Link href="/contact" className="btn-outline">Get in Touch</Link>
          </div>
        </div>
      </div>
    </section>
  );
}
