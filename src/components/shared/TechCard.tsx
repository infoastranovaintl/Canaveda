import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Layers3 } from "lucide-react";
export function TechCard({ tech }: { tech: any }) {
  const features = (() => { try { const p = typeof tech.features === "string" ? JSON.parse(tech.features) : tech.features; return Array.isArray(p) ? p : typeof tech.features_json === "string" ? JSON.parse(tech.features_json) : tech.features_json || []; } catch { return []; } })();
  return <Link href={`/technology/${tech.slug}`} className="group block h-full overflow-hidden rounded-3xl border border-beige/40 bg-offwhite hover-lift">
    <div className="relative aspect-[16/10] overflow-hidden">
      <Image src={tech.image || "https://images.unsplash.com/photo-1532187863486-abf9dbad1b69?auto=format&fit=crop&w=1200&q=80"} alt={tech.name} fill className="object-cover transition-transform duration-700 group-hover:scale-[1.04]" sizes="(max-width:768px) 100vw, 33vw" />
      <div className="absolute inset-0 bg-gradient-to-t from-forest/70 via-forest/10 to-transparent" />
      <div className="absolute bottom-4 left-5 flex items-center gap-2 text-cream"><Layers3 size={17} className="text-sand" /><span className="text-xs tracking-[0.14em] uppercase">{tech.development_stage || "Technology"}</span></div>
    </div>
    <div className="p-6">
      <h3 className="font-heading text-xl font-semibold text-forest transition-colors group-hover:text-natural">{tech.name}</h3>
      <p className="mt-3 text-sm leading-7 text-ink/68">{tech.short || tech.short_description || tech.description}</p>
      {(features||[]).slice(0,2).map((f:string)=><p key={f} className="mt-2 text-xs text-ink/55">• {f}</p>)}
      <div className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-forest group-hover:text-natural">Explore technology <ArrowUpRight size={15} /></div>
    </div>
  </Link>;
}
