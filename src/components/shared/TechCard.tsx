import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Layers3 } from "lucide-react";

export function TechCard({ tech }: { tech: any }) {
  return (
    <Link href={`/technology/${tech.slug}`} className="group block h-full overflow-hidden rounded-3xl border border-beige/40 bg-offwhite hover-lift">
      <div className="relative aspect-[16/10] overflow-hidden bg-botanical">
        {tech.image_url && (
          <Image src={tech.image_url} alt={tech.name} fill className="object-cover transition-transform duration-700 group-hover:scale-[1.04]" sizes="(max-width:768px) 100vw, 33vw" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-forest/70 via-forest/10 to-transparent" />
        <div className="absolute bottom-4 left-5 flex items-center gap-2 text-cream"><Layers3 size={17} className="text-sand" /><span className="text-xs tracking-[0.14em] uppercase">{tech.development_stage}</span></div>
      </div>
      <div className="p-6">
        <h3 className="font-heading text-xl font-semibold text-forest transition-colors group-hover:text-natural">{tech.name}</h3>
        <p className="mt-3 text-sm leading-7 text-ink/68">{tech.short_description}</p>
        <div className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-forest group-hover:text-natural">Explore technology <ArrowUpRight size={15} /></div>
      </div>
    </Link>
  );
}
