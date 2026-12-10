"use client";
import { useState } from "react";
import Link from "next/link";
import { Shirt, Home, Footprints, Car, Building2, Package, Armchair, Apple } from "lucide-react";

const items = [
  { name: "Apparel", icon: Shirt, slug: "apparel", angle: -90, desc: "Natural-fiber yarns and fabrics engineered for comfortable, durable and responsible clothing across everyday and performance wear." },
  { name: "Home Textiles", icon: Home, slug: "home-textiles", angle: -45, desc: "Textiles and materials that bring natural character, texture and function into living spaces." },
  { name: "Footwear", icon: Footprints, slug: "footwear", angle: 0, desc: "Natural-fiber fabrics and leather alternatives designed for modern footwear concepts." },
  { name: "Automotive", icon: Car, slug: "automotive", angle: 45, desc: "Lightweight natural-fiber materials for interiors, insulation and component applications." },
  { name: "Construction", icon: Building2, slug: "construction", angle: 90, desc: "Hemp-based materials supporting healthier, lower-impact building systems and insulation." },
  { name: "Packaging", icon: Package, slug: "packaging", angle: 135, desc: "Bio-based material concepts for responsible, functional packaging solutions." },
  { name: "Furniture", icon: Armchair, slug: "furniture", angle: 180, desc: "Natural-fiber textiles and materials for durable, characterful furniture and interiors." },
  { name: "Food & Nutrition", icon: Apple, slug: "food-nutrition", angle: 225, desc: "Hemp-based ingredients developed for food, nutrition and functional product applications." },
];

export function ApplicationsWheel() {
  const [active, setActive] = useState(items[0].name);
  const activeItem = items.find((i) => i.name === active) || items[0];
  const radius = 42;

  return (
    <section className="section-pad bg-offwhite overflow-hidden">
      <div className="container-shell">
        <div className="max-w-2xl">
          <h2 className="section-title">Natural Fibers. <br className="hidden sm:block" />Engineered for Industry.</h2>
          <p className="section-lead">From apparel to construction, Canaveda platforms are designed to serve diverse industries with responsible, high-performance natural materials.</p>
        </div>

        <div className="mt-14 grid gap-10 lg:grid-cols-2 lg:items-center">
          <div className="relative mx-auto w-full max-w-[540px] aspect-square">
            <div className="absolute inset-0 rounded-full border border-beige/70" />
            <div className="absolute inset-[14%] rounded-full border border-beige/50" />
            <div className="absolute inset-[28%] rounded-full border border-beige/40" />
            <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 h-[28%] w-[28%] rounded-full bg-forest text-cream flex items-center justify-center text-center p-4 shadow-sm">
              <div>
                <p className="font-heading text-lg md:text-2xl font-bold tracking-[0.06em] text-beige">CANAVEDA</p>
                <p className="mt-1 text-[9px] md:text-[10px] tracking-[0.16em] uppercase text-cream/65">Natural Fiber Platform</p>
              </div>
            </div>
            {items.map((it) => {
              const rad = (it.angle * Math.PI) / 180;
              const x = 50 + radius * Math.cos(rad);
              const y = 50 + radius * Math.sin(rad);
              const isActive = active === it.name;
              const Icon = it.icon;
              return (
                <button key={it.name} onClick={() => setActive(it.name)} className="absolute -translate-x-1/2 -translate-y-1/2" style={{ left: `${x}%`, top: `${y}%` }} aria-label={it.name} aria-pressed={isActive}>
                  <div className={`flex h-14 w-14 md:h-[68px] md:w-[68px] items-center justify-center rounded-full border transition-all duration-300 ${isActive ? "bg-forest text-beige border-forest scale-110" : "bg-offwhite text-forest border-beige/80 hover:bg-botanical"}`}>
                    <Icon size={22} strokeWidth={1.5} />
                  </div>
                  <span className={`absolute left-1/2 -translate-x-1/2 top-full mt-2 whitespace-nowrap text-[10px] md:text-[11px] font-medium tracking-wide ${isActive ? "text-forest" : "text-ink/55"}`}>{it.name}</span>
                </button>
              );
            })}
          </div>

          <div className="bg-cream border border-beige/50 p-8 md:p-10 min-h-[320px]">
            <div className="mt-5 flex items-center gap-4">
              <div className="flex h-14 w-14 items-center justify-center bg-botanical text-forest">
                <activeItem.icon size={28} strokeWidth={1.4} />
              </div>
              <h3 className="font-heading text-3xl md:text-4xl font-semibold text-forest">{activeItem.name}</h3>
            </div>
            <p className="mt-6 text-ink/72 leading-8">{activeItem.desc}</p>
            <Link href={`/applications#${activeItem.slug}`} className="mt-8 inline-flex items-center gap-2 text-sm font-semibold text-forest hover:text-natural transition-colors">
              Explore {activeItem.name} <span aria-hidden>→</span>
            </Link>
            <div className="mt-10 pt-6 border-t border-beige/60">
              <p className="font-heading text-xl text-natural italic">“Renewable fibers. Real solutions. A cleaner planet.”</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
