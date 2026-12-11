import { bootstrapCms } from "@/lib/cms/bootstrap";
import { listApplications, listTechnologies } from "@/lib/cms/repo";
import { PageHero } from "@/components/shared/PageHero";
import { Reveal } from "@/components/shared/Reveal";
import Image from "next/image";
import Link from "next/link";
export const runtime = "nodejs"; export const dynamic = "force-dynamic";
export const metadata = { title: "Applications" };
export default async function ApplicationsPage() {
  await bootstrapCms();
  const apps = (await listApplications(true)); const tech = (await listTechnologies(true));
  return (<><PageHero title="Natural Fibers. Engineered for Industry." description="Canaveda platforms serve diverse industries with natural-fiber materials, textiles and ingredients designed for real-world performance." image="https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1800&q=80" />
    <section className="section-pad bg-offwhite"><div className="container-shell space-y-16">
      {apps.map((a:any,i:number)=>{ const relSlugs=safe(a.related_tech_json); const related=tech.filter((t:any)=>relSlugs.includes(t.slug));
        return <Reveal key={a.id} delay={40} className="scroll-mt-28"><div id={a.slug} className="grid gap-10 lg:grid-cols-2 lg:items-center">
          <div className={`relative min-h-[380px] overflow-hidden rounded-[1.75rem] ${i%2===1?"lg:order-2":""}`}><Image src={a.image_url||"https://images.unsplash.com/photo-1558171813-4c088753af8f?auto=format&fit=crop&w=1200&q=80"} alt={a.name} fill className="object-cover" sizes="(max-width:1024px) 100vw, 50vw" /></div>
          <div className={i%2===1?"lg:order-1":""}><h2 className="mt-3 font-heading text-3xl md:text-4xl font-semibold text-forest">{a.name}</h2><p className="mt-5 text-ink/75 leading-8">{a.description}</p>
            <div className="mt-6"><p className="text-sm font-semibold text-forest">Relevant material types</p><div className="mt-3 flex flex-wrap gap-2">{safe(a.materials_json).map((m:string)=><span key={m} className="rounded-full bg-botanical px-3 py-1.5 text-sm text-forest">{m}</span>)}</div></div>
            <div className="mt-6"><p className="text-sm font-semibold text-forest">Potential applications</p><ul className="mt-3 grid grid-cols-2 gap-2 text-sm text-ink/75">{safe(a.uses_json).map((u:string)=><li key={u} className="flex gap-2"><span className="text-natural">•</span>{u}</li>)}</ul></div>
            {related.length>0 && <div className="mt-6"><p className="text-sm font-semibold text-forest">Related technologies</p><div className="mt-3 flex flex-wrap gap-3">{related.map((t:any)=><Link key={t.id} href={`/technology/${t.slug}`} className="text-sm text-natural font-medium hover:text-forest underline underline-offset-4">{t.name}</Link>)}</div></div>}
          </div>
        </div></Reveal>;})}
    </div></section>
    <section className="bg-forest text-cream py-16"><div className="container-shell text-center"><p className="font-heading text-2xl md:text-3xl text-beige italic">"Renewable fibers. Real solutions. A cleaner planet."</p></div></section>
  </>);
}
function safe(v:any){ try{const p=typeof v==="string"?JSON.parse(v):v; return Array.isArray(p)?p:[];}catch{return [];} }
