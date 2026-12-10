"use client";

import { useState, useMemo } from "react";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import type { Product } from "@/types";
import { ArrowUpRight, Search } from "lucide-react";

export function ProductsBrowser({ products, categories }: { products: (Product & { image?: string; short?: string })[]; categories: string[] }) {
  const searchParams = useSearchParams();
  const initialQ = searchParams.get("q") || "";
  const [active, setActive] = useState<string>("All");
  const cats = categories;
  const [q, setQ] = useState(initialQ);

  const filtered = useMemo(() => {
    return products.filter((p) => {
      const matchCat = active === "All" || p.category === active;
      const term = q.trim().toLowerCase();
      const matchQ = !term || p.name.toLowerCase().includes(term) || p.short.toLowerCase().includes(term) || p.category.toLowerCase().includes(term);
      return matchCat && matchQ;
    });
  }, [active, q]);

  return (
    <>
      <section className="bg-forest text-cream py-20 md:py-28">
        <div className="container-shell">
          <h1 className="mt-4 font-heading text-4xl md:text-6xl font-bold text-cream leading-[1.06] max-w-4xl">High-Performance Natural Materials for a Sustainable Future.</h1>
          <p className="mt-6 max-w-2xl text-cream/80 leading-8">From yarns and fabrics to biomaterials and food ingredients, Canaveda products are built on regenerative natural-fiber innovation.</p>
        </div>
      </section>

      <section className="section-pad bg-offwhite">
        <div className="container-shell">
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div className="flex flex-wrap gap-2">
              {cats.map((c) => (
                <button key={c} onClick={() => setActive(c)} className={`rounded-full px-4 py-2 text-sm font-medium border transition-colors ${active === c ? "bg-forest text-cream border-forest" : "bg-transparent text-ink/75 border-beige hover:border-natural hover:text-forest"}`}>
                  {c}
                </button>
              ))}
            </div>
            <div className="relative w-full md:w-80">
              <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink/40" />
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search products..." className="input-field !pl-10" aria-label="Search products" />
            </div>
          </div>

          <p className="mt-6 text-sm text-ink/55">{filtered.length} product{filtered.length === 1 ? "" : "s"}</p>

          <div className="mt-8 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filtered.map((p) => (
              <Link key={p.slug} href={`/products/${p.slug}`} className="group block">
                <div className="relative aspect-[4/5] overflow-hidden rounded-3xl bg-botanical">
                  <Image src={p.image} alt={p.name} fill className="object-cover transition-transform duration-700 group-hover:scale-[1.03]" sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw" />
                </div>
                <div className="mt-4">
                  <p className="text-[0.68rem] font-semibold tracking-[0.16em] uppercase text-natural">{p.category}</p>
                  <div className="mt-1.5 flex items-start justify-between gap-3">
                    <h3 className="font-heading text-[1.15rem] font-semibold text-forest group-hover:text-natural transition-colors">{p.name}</h3>
                    <ArrowUpRight size={18} className="mt-1 text-ink/40 group-hover:text-forest shrink-0" />
                  </div>
                  <p className="mt-2 text-sm text-ink/65 leading-6 line-clamp-2">{p.short}</p>
                </div>
              </Link>
            ))}
          </div>

          {filtered.length === 0 && (
            <div className="mt-16 rounded-3xl border border-beige/50 bg-cream py-16 text-center">
              <p className="font-heading text-xl text-forest">No products found</p>
              <p className="mt-2 text-ink/60">Try a different category or search term.</p>
            </div>
          )}

          <p className="mt-14 text-sm text-ink/55 max-w-3xl">Canaveda products are developed for B2B and partnership contexts. For specifications, samples or collaboration inquiries, please contact our team.</p>
        </div>
      </section>
    </>
  );
}



