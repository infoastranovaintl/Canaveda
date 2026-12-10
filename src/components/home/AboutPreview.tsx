import Image from "next/image";
import Link from "next/link";
import { Leaf, FlaskConical, Globe2, ArrowRight } from "lucide-react";
import { fibers } from "@/data/site";

const values = [
  { icon: Leaf, title: "Sustainable Resources.", text: "We work with regenerative natural fibers that support responsible material choices." },
  { icon: FlaskConical, title: "Science-Driven Innovation.", text: "Research, formulation and testing guide how we turn fibers into real-world solutions." },
  { icon: Globe2, title: "Global Impact.", text: "We build scalable platforms and partnerships that can reach industries around the world." },
];

export function AboutPreview() {
  return (
    <section className="section-pad bg-offwhite">
      <div className="container-shell">
        <div className="grid gap-10 lg:grid-cols-2 lg:items-end">
          <div>
            <h2 className="section-title max-w-[720px]">From Natural Fibers to <br className="hidden sm:block" />New Possibilities.</h2>
          </div>
          <p className="section-lead lg:justify-self-end lg:pb-2">
            Canaveda is a natural-fiber research and development company creating next-generation materials, textiles, food ingredients and finished products from hemp and regenerative natural fibers including nettle, banana and linen.
          </p>
        </div>

        <div className="mt-14 grid gap-10 md:grid-cols-3 border-t border-beige/60 pt-10">
          {values.map((v) => (
            <div key={v.title} className="max-w-sm">
              <v.icon className="text-natural" size={30} strokeWidth={1.4} />
              <h3 className="mt-5 font-heading text-[1.35rem] font-semibold text-forest">{v.title}</h3>
              <p className="mt-3 text-[0.95rem] text-ink/68 leading-7">{v.text}</p>
            </div>
          ))}
        </div>

        <div className="mt-20">
          <div className="flex items-end justify-between gap-6 flex-wrap mb-8">
            <div>
              <p className="font-heading text-2xl md:text-[2rem] font-semibold text-forest">Natural-Fiber Platform</p>
              <p className="mt-2 text-ink/62">Five fiber pathways. One integrated R&amp;D platform.</p>
            </div>
            <Link href="/natural-fibers" className="inline-flex items-center gap-2 text-sm font-semibold text-forest hover:text-natural transition-colors">
              Explore the platform <ArrowRight size={16} />
            </Link>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
            {fibers.map((f) => (
              <Link key={f.slug} href="/natural-fibers" className="group relative overflow-hidden bg-botanical min-h-[340px] flex items-end">
                <Image src={f.image} alt={`${f.name} natural fiber`} fill className="object-cover transition-transform duration-700 group-hover:scale-[1.04]" sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 20vw" />
                <div className="absolute inset-0 bg-gradient-to-t from-forest/88 via-forest/25 to-transparent" />
                <div className="relative p-6">
                  <h3 className="font-heading text-2xl font-semibold text-cream">{f.name}</h3>
                  <p className="mt-2 text-[0.78rem] leading-5 text-cream/78 line-clamp-3 max-w-[220px]">{f.short}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
