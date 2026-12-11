import { bootstrapCms } from "@/lib/cms/bootstrap";
import { listFibers } from "@/lib/cms/repo";
import { PageHero } from "@/components/shared/PageHero";
import { Reveal } from "@/components/shared/Reveal";
import Image from "next/image";
import { Sprout, Spline, FlaskConical, PackageCheck, Factory } from "lucide-react";
export const runtime = "nodejs"; export const dynamic = "force-dynamic";
export const metadata = { title: "Natural Fiber Platform" };
const flow = [
  { icon: Sprout, label: "Fiber Preparation" }, { icon: Spline, label: "Yarn & Fabric Development" },
  { icon: FlaskConical, label: "Material Formulation" }, { icon: PackageCheck, label: "Product Development" }, { icon: Factory, label: "Commercial Scale" },
];
export default async function NaturalFibersPage() {
  await bootstrapCms();
  const fibers = (await listFibers(true));
  return (<><PageHero title="Diverse Fibers. Infinite Possibilities." description="Canaveda builds a multi-fiber platform that turns regenerative natural resources into textiles, materials, ingredients and products." image="https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&w=1800&q=80" />
    <section className="section-pad bg-offwhite"><div className="container-shell max-w-3xl"><h2 className="section-title">One Platform. Many Natural Pathways.</h2><p className="mt-6 text-ink/75 leading-8">Canaveda does not treat hemp as a single-product story. We use it as the starting point of a broader natural-fiber platform that includes nettle, banana, linen and other regenerative fibers. This gives us the flexibility to develop the right material for the right application.</p></div></section>
    {fibers.map((f:any,i:number)=>(<section key={f.id} id={f.slug} className={`section-pad ${i%2===0?"bg-cream":"bg-offwhite"}`}><div className="container-shell grid gap-12 lg:grid-cols-2 lg:items-center">
      <Reveal className={i%2===1?"lg:order-2":""}><div><h2 className="section-title">{f.name}</h2><p className="mt-6 text-ink/75 leading-8 text-lg">{f.description}</p><p className="mt-4 text-ink/70 leading-8">{f.short_description}</p></div>
      </Reveal>
      <Reveal delay={120} className={i%2===1?"lg:order-1":""}><div className="relative min-h-[380px] overflow-hidden rounded-[1.75rem]"><Image src={f.image_url||"https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&w=1800&q=80"} alt={f.name} fill className="object-cover" sizes="(max-width:1024px) 100vw, 50vw" /></div></Reveal>
    </div></section>))}
    <section className="section-pad bg-forest text-cream"><div className="container-shell"><h2 className="section-title section-title-light">From Fiber to Real-World Impact.</h2><div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-5">{flow.map((s,i)=>{const Icon=s.icon; return <div key={s.label} className="relative rounded-2xl border border-cream/15 p-6"><span className="text-xs font-semibold tracking-[0.18em] text-beige/70">0{i+1}</span><Icon className="mt-4 text-beige" size={28} strokeWidth={1.4}/><p className="mt-4 font-heading text-lg font-medium text-cream leading-snug">{s.label}</p></div>;})}</div></div></section>
  </>);
}
