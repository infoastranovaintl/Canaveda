import { bootstrapCms } from "@/lib/cms/bootstrap";
import { listTechnologies } from "@/lib/cms/repo";
import { TechCard } from "@/components/shared/TechCard";
import { PageHero } from "@/components/shared/PageHero";
import { Reveal } from "@/components/shared/Reveal";
export const runtime = "nodejs"; export const dynamic = "force-dynamic";
export const metadata = { title: "Technology & IP" };
export default async function TechnologyPage() {
  await bootstrapCms();
  const technologies = (await listTechnologies(true)).map((t:any)=>({...t,image:t.image_url,short:t.short_description,features:t.features_json}));
  return (<><PageHero title="Building Intellectual Property From Nature." description="Canaveda develops material technologies and know-how across textiles, biomaterials, composites and food ingredients - creating a platform designed for licensing, partnership and scale." image="https://images.unsplash.com/photo-1532187863486-abf9dbad1b69?auto=format&fit=crop&w=1800&q=80" />
    <section className="section-pad bg-offwhite"><div className="container-shell">
      <Reveal><div className="max-w-3xl"><h2 className="section-title">From Research to Real-World Applications.</h2><p className="mt-6 text-ink/75 leading-8">Each Canaveda technology represents a platform of research, formulation, prototyping and application development. We work with partners to adapt these platforms to specific industry needs and to bring natural-fiber innovation to market.</p></div></Reveal>
      <div className="mt-14 grid gap-7 md:grid-cols-2 xl:grid-cols-3">{technologies.map((t:any,i:number)=><Reveal key={t.id} delay={i*70}><TechCard tech={t} /></Reveal>)}</div>
      <p className="mt-10 text-sm text-ink/55 max-w-3xl">Note: Technologies are presented as R&amp;D and development platforms. Specific performance claims, certifications and patent details are shared in appropriate partner and project contexts.</p>
    </div></section></>);
}
