import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
export function ProductCard({ product }: { product: any }) {
  const applications = (() => { try { const p = typeof product.applications === "string" ? JSON.parse(product.applications) : product.applications; return Array.isArray(p) ? p : []; } catch { return []; } })();
  return <Link href={`/products/${product.slug}`} className="group block h-full overflow-hidden rounded-3xl border border-beige/40 bg-offwhite hover-lift">
    <div className="relative aspect-[4/3] overflow-hidden">
      <Image src={product.image || "https://images.unsplash.com/photo-1558171813-4c088753af8f?auto=format&fit=crop&w=1200&q=80"} alt={product.name} fill className="object-cover transition-transform duration-700 group-hover:scale-[1.04]" sizes="(max-width:640px) 100vw, 25vw" />
      <div className="absolute left-4 top-4 rounded-full bg-forest/90 px-3 py-1.5 text-[0.65rem] tracking-[0.14em] uppercase text-cream">{product.category}</div>
    </div>
    <div className="p-6">
      <h3 className="font-heading text-xl font-semibold text-forest transition-colors group-hover:text-natural">{product.name}</h3>
      <p className="mt-3 text-sm leading-7 text-ink/68 line-clamp-3">{product.short || product.short_description || product.description}</p>
      <div className="mt-5 flex flex-wrap gap-1.5">{applications.slice(0,2).map((a:string)=><span key={a} className="rounded-full bg-botanical px-2.5 py-1 text-[0.7rem] text-forest/80">{a}</span>)}</div>
      <div className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-forest group-hover:text-natural">View product <ArrowUpRight size={15} /></div>
    </div>
  </Link>;
}
