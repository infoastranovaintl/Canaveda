"use client";
import { useState, useMemo } from "react";
import Image from "next/image";
import Link from "next/link";
import { Search, ArrowUpRight } from "lucide-react";

export function NewsBrowser({
  articles,
  categories,
  hero,
  copy,
}: {
  articles: any[];
  categories: string[];
  hero: { title: string; description: string };
  copy: { searchPlaceholder: string; emptyTitle: string; emptyText: string };
}) {
  const [active, setActive] = useState("All");
  const [q, setQ] = useState("");
  const filtered = useMemo(
    () => articles.filter((a) => {
      const c = active === "All" || a.category === active;
      const t = q.toLowerCase().trim();
      return c && (!t || String(a.title).toLowerCase().includes(t) || String(a.excerpt).toLowerCase().includes(t) || String(a.category).toLowerCase().includes(t));
    }),
    [articles, active, q]
  );

  return (
    <>
      <section className="bg-forest text-cream py-20 md:py-28">
        <div className="container-shell">
          <h1 className="mt-4 font-heading text-4xl md:text-6xl font-bold text-cream leading-[1.06] max-w-4xl">{hero.title}</h1>
          <p className="mt-6 max-w-2xl text-cream/80 leading-8">{hero.description}</p>
        </div>
      </section>
      <section className="section-pad bg-offwhite">
        <div className="container-shell">
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div className="flex flex-wrap gap-2">
              {categories.map((c) => (
                <button key={c} onClick={() => setActive(c)} className={`rounded-full px-4 py-2 text-sm font-medium border transition-colors ${active === c ? "bg-forest text-cream border-forest" : "bg-transparent text-ink/75 border-beige hover:border-natural hover:text-forest"}`}>{c}</button>
              ))}
            </div>
            <div className="relative w-full md:w-80">
              <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink/40" />
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={copy.searchPlaceholder} className="input-field !pl-10" aria-label="Search articles" />
            </div>
          </div>
          <div className="mt-10 grid gap-x-8 gap-y-12 md:grid-cols-2 lg:grid-cols-3">
            {filtered.map((a) => (
              <Link key={a.id} href={`/news/${a.slug}`} className="group block">
                <div className="relative aspect-[4/3] overflow-hidden rounded-3xl bg-botanical">
                  {a.image_url && <Image src={a.image_url} alt={a.title} fill className="object-cover transition-transform duration-700 group-hover:scale-[1.03]" sizes="(max-width:768px) 100vw, 33vw" />}
                </div>
                <div className="mt-4">
                  <div className="flex items-center gap-3 text-[0.68rem] font-semibold tracking-[0.14em] uppercase text-natural">
                    <span>{a.category}</span><span className="text-beige">•</span>
                    <span className="text-ink/50">{new Date(a.published_at).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}</span>
                  </div>
                  <h3 className="mt-3 font-heading text-xl font-semibold text-forest group-hover:text-natural transition-colors leading-snug">{a.title}</h3>
                  <p className="mt-3 text-sm text-ink/65 leading-7 line-clamp-3">{a.excerpt}</p>
                  <span className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-forest">Read more <ArrowUpRight size={15} /></span>
                </div>
              </Link>
            ))}
          </div>
          {filtered.length === 0 && (
            <div className="mt-16 rounded-3xl border border-beige/50 bg-cream py-16 text-center">
              <p className="font-heading text-xl text-forest">{copy.emptyTitle}</p>
              <p className="mt-2 text-ink/60">{copy.emptyText}</p>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
