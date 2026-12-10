import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { products } from "@/data/products";

export function FeaturedProducts() {
  const featured = products.slice(0, 12);
  return (
    <section className="section-pad bg-cream">
      <div className="container-shell">
        <div className="flex items-end justify-between gap-6 flex-wrap">
          <div>
            <h2 className="section-title">From Innovation to <br className="hidden sm:block" />Real-World Solutions.</h2>
          </div>
          <Link href="/products" className="btn-outline">Explore All Products</Link>
        </div>

        <div className="mt-12 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {featured.map((p) => (
            <Link key={p.slug} href={`/products/${p.slug}`} className="group block">
              <div className="relative aspect-[4/5] overflow-hidden bg-botanical">
                <Image src={p.image} alt={p.name} fill className="object-cover transition-transform duration-700 group-hover:scale-[1.03]" sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw" />
                <div className="absolute top-4 right-4 flex h-10 w-10 items-center justify-center bg-offwhite/90 text-forest opacity-0 translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300">
                  <ArrowUpRight size={18} />
                </div>
              </div>
              <div className="mt-4 flex items-start justify-between gap-4">
                <div>
                  <p className="text-[0.68rem] font-semibold tracking-[0.16em] uppercase text-natural">{p.category}</p>
                  <h3 className="mt-1.5 font-heading text-[1.15rem] font-semibold text-forest group-hover:text-natural transition-colors">{p.name}</h3>
                </div>
                <span className="mt-5 text-forest/50 group-hover:text-forest transition-colors"><ArrowUpRight size={18} /></span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
