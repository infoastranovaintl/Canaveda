import Link from "next/link";
import { Boxes, Layers, Building2, ScrollText, Sheet, Leaf, ArrowRight } from "lucide-react";

const items = [
  { icon: Boxes, name: "Hemp Plastic", slug: "hemp-plastic", desc: "Bio-based composite concepts for packaging and components." },
  { icon: Layers, name: "Hemp Leather", slug: "hemp-leather", desc: "Natural-fiber alternatives for fashion and interiors." },
  { icon: Building2, name: "Hempcrete", slug: "hempcrete", desc: "Hemp-lime material systems for the built environment." },
  { icon: ScrollText, name: "Yarn & Fabrics", slug: "yarn-fabrics", desc: "Yarns and textiles engineered from regenerative fibers." },
  { icon: Sheet, name: "Nonwoven", slug: "nonwoven-materials", desc: "Fiber webs for insulation, filtration and industrial uses." },
  { icon: Leaf, name: "Food & Ingredients", slug: "food-ingredients", desc: "Hemp-based ingredients for food and nutrition." },
];

export function TechPreview() {
  return (
    <section className="section-pad bg-forest text-cream">
      <div className="container-shell">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <h2 className="section-title section-title-light">Building Intellectual Property <br className="hidden md:block" />From Nature.</h2>
          </div>
          <div className="lg:col-span-5">
            <p className="text-cream/75 leading-8">
              Canaveda develops proprietary material platforms across textiles, biomaterials, food ingredients and industrial applications — turning regenerative fibers into scalable technology.
            </p>
          </div>
        </div>

        <div className="mt-14 grid gap-px bg-cream/10 sm:grid-cols-2 lg:grid-cols-3 border border-cream/10">
          {items.map((it) => (
            <Link key={it.slug} href={`/technology/${it.slug}`} className="group bg-forest p-8 md:p-10 hover:bg-darkgreen transition-colors duration-300">
              <it.icon size={34} strokeWidth={1.3} className="text-beige" />
              <h3 className="mt-6 font-heading text-2xl font-semibold text-cream">{it.name}</h3>
              <p className="mt-3 text-sm leading-7 text-cream/70 max-w-xs">{it.desc}</p>
              <span className="mt-6 inline-flex items-center gap-2 text-sm font-medium text-beige group-hover:gap-3 transition-all">
                Learn more <ArrowRight size={16} />
              </span>
            </Link>
          ))}
        </div>

        <div className="mt-10">
          <Link href="/technology" className="inline-flex items-center gap-2 text-sm font-semibold text-beige hover:text-cream transition-colors">
            View all technologies &amp; IP <ArrowRight size={16} />
          </Link>
        </div>
      </div>
    </section>
  );
}
