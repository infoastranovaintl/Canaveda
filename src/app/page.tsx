import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, FlaskConical, ShieldCheck, Sprout, Recycle } from "lucide-react";
import { Reveal } from "@/components/shared/Reveal";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { ProductCard } from "@/components/shared/ProductCard";
import { TechCard } from "@/components/shared/TechCard";
import { CTABanner } from "@/components/shared/CTABanner";
import { bootstrapCms } from "@/lib/cms/bootstrap";
import { getSetting, listFibers, listProducts, listTechnologies, listApplications } from "@/lib/cms/repo";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Natural Fiber Research & Development" };

const pillars = [
  { icon: FlaskConical, title: "Research & Development", desc: "Applied research across fiber science, processing and material formulation." },
  { icon: ShieldCheck, title: "Technology & IP", desc: "Building a defensible platform of know-how, process and material technologies." },
  { icon: Sprout, title: "Natural Fiber Platform", desc: "A diverse portfolio of regenerative fibers beyond a single material story." },
  { icon: Recycle, title: "Sustainable Innovation", desc: "Designing materials that balance performance with environmental responsibility." },
];

export default async function HomePage() {
  await bootstrapCms();
  const home = (await getSetting("homepage", {} as any)) || {};
  const products = (await listProducts({ status: "published", featured: true })).slice(0,4).map((p:any)=>({...p, image:p.image_url, short:p.short_description, applications: safeArr(p.applications_json)}));
  const technologies = (await listTechnologies(true)).slice(0,3).map((t:any)=>({...t, image:t.image_url, short:t.short_description}));
  const fibers = (await listFibers(true));
  const applications = (await listApplications(true));
  const heroAccent = home.heroAccent || "Natural Materials.";
  const configuredHeroTitle = home.heroTitle || "Engineering the Future of";
  const heroTitle = configuredHeroTitle.endsWith(heroAccent)
    ? configuredHeroTitle.slice(0, -heroAccent.length).trimEnd()
    : configuredHeroTitle;

  return (
    <>
      <section className="hero-media relative mx-auto mb-3 mt-3 flex min-h-[calc(100svh-106px)] w-[calc(100%-1rem)] max-w-[1520px] items-end overflow-hidden rounded-[1.75rem] bg-forest sm:min-h-[calc(100svh-114px)] sm:rounded-[2.5rem]">
        <Image src="https://images.unsplash.com/photo-1523348837708-15d4a09cfac2?auto=format&fit=crop&w=1800&q=80" alt="Natural hemp fiber field" fill priority className="object-cover object-center opacity-45" sizes="100vw" />
        <div className="absolute inset-0 bg-gradient-to-t from-forest via-forest/55 to-forest/20" />
        <div className="relative container-shell pb-16 pt-24 md:pb-24 md:pt-32">
          <div className="max-w-4xl">
            <h1 className="rise font-heading text-5xl font-bold leading-[1.02] tracking-tight text-cream sm:text-6xl lg:text-7xl">
              {heroTitle && <>{heroTitle} </>}
              <span className="text-sand">{heroAccent}</span>
            </h1>
            <p className="rise mt-7 max-w-2xl text-lg leading-8 text-cream/82 md:text-xl" style={{ "--d": "0.12s" } as React.CSSProperties}>
              {home.heroDescription || "Canaveda develops next-generation natural-fiber technologies across hemp, nettle, banana, linen and more — transforming regenerative resources into textiles, materials, food ingredients and finished products."}
            </p>
            <div className="rise mt-10 flex flex-wrap gap-4" style={{ "--d": "0.22s" } as React.CSSProperties}>
              <Link href={home.heroPrimaryHref || "/technology"} className="btn-primary !bg-sand !text-forest hover:!bg-cream">{home.heroPrimaryLabel || "Explore Our Technologies"} <ArrowRight size={16} /></Link>
              <Link href={home.heroSecondaryHref || "/products"} className="btn-outline !border-cream/50 !text-cream hover:!bg-cream hover:!text-forest">{home.heroSecondaryLabel || "View Products"}</Link>
            </div>
          </div>
        </div>
      </section>

      <section className="section-pad bg-offwhite">
        <div className="container-shell grid gap-12 lg:grid-cols-2 lg:gap-16 items-center">
          <Reveal>
            <div className="relative aspect-[4/5] overflow-hidden rounded-[1.75rem] bg-beige/30">
              <Image src="https://images.unsplash.com/photo-1470058869958-2a77ade41c02?auto=format&fit=crop&w=1200&q=80" alt="Natural fibers and botanical materials" fill className="object-cover" sizes="(max-width:1024px) 100vw, 50vw" />
              <div className="absolute bottom-0 left-0 max-w-xs rounded-tr-2xl bg-forest p-6 text-cream">
                <p className="font-heading text-3xl font-bold">Multi-fiber</p>
                <p className="mt-1 text-sm text-cream/75">A platform built on hemp, nettle, banana, linen and emerging natural fibers.</p>
              </div>
            </div>
          </Reveal>
          <Reveal delay={120}>
            <h2 className="mt-5 font-heading text-4xl font-bold leading-tight text-forest md:text-5xl">{home.aboutTitle || "From Natural Fibers to New Possibilities."}</h2>
            <p className="mt-6 text-[1.02rem] leading-8 text-ink/75">{home.aboutBody || "Canaveda is a natural-fiber research and development company building the next generation of materials from regenerative fibers. We work across the value chain — from fiber science and material development to product-ready applications — creating sustainable solutions for textiles, food, biomaterials and beyond."}</p>
            <div className="mt-8 grid grid-cols-2 gap-6 border-t border-beige/50 pt-8">
              {[{v:"5+",l:"Natural fiber streams"},{v:"8+",l:"Technology platforms"},{v:"12+",l:"Product concepts"},{v:"End-to-end",l:"R&D to commercialization"}].map((s)=>(
                <div key={s.l}><p className="font-heading text-2xl font-bold text-forest">{s.v}</p><p className="mt-1 text-sm text-ink/60">{s.l}</p></div>
              ))}
            </div>
            <Link href="/about" className="mt-8 inline-flex items-center gap-2 font-semibold text-forest hover:text-natural">Learn about our platform <ArrowRight size={16} /></Link>
          </Reveal>
        </div>
      </section>

      <section className="section-pad bg-botanical/50">
        <div className="container-shell">
          <Reveal><SectionHeading title="Diverse Fibers. Infinite Possibilities." intro="Canaveda works with a growing portfolio of natural and regenerative fibers, each selected for its material potential, performance characteristics and sustainability value." /></Reveal>
          <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
            {fibers.map((f:any, i:number) => (
              <Reveal key={f.id} delay={i * 70}>
                <Link href={`/natural-fibers#${f.slug}`} className="group block overflow-hidden rounded-3xl border border-beige/40 bg-offwhite hover-lift h-full">
                  <div className="relative aspect-[4/5] overflow-hidden">
                    <Image src={f.image_url || "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&w=1200&q=80"} alt={f.name} fill className="object-cover transition-transform duration-700 group-hover:scale-[1.04]" sizes="(max-width:640px) 100vw, 20vw" />
                    <div className="absolute inset-0 bg-gradient-to-t from-forest/70 via-transparent to-transparent" />
                    <h3 className="absolute bottom-5 left-5 font-heading text-2xl font-semibold text-cream">{f.name}</h3>
                  </div>
                  <div className="p-5"><p className="text-sm leading-7 text-ink/70">{f.short_description}</p></div>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="section-pad bg-offwhite">
        <div className="container-shell">
          <Reveal className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <SectionHeading title="Built on Science, Process and Material Innovation." intro="Our work goes beyond raw fiber. Canaveda develops technologies and know-how that turn natural materials into scalable, application-ready solutions." />
            <Link href="/technology" className="btn-outline shrink-0">Explore Technologies <ArrowRight size={16} /></Link>
          </Reveal>
          <div className="mt-14 grid gap-7 md:grid-cols-2 xl:grid-cols-3">
            {technologies.map((t:any, i:number) => <Reveal key={t.id} delay={i*80}><TechCard tech={t} /></Reveal>)}
          </div>
        </div>
      </section>

      <section className="section-pad bg-forest text-cream">
        <div className="container-shell">
          <Reveal><SectionHeading light title="A Natural-Material Platform Built for Real-World Impact." intro="We combine research depth, material innovation and a practical path to market — creating value for partners across industries." /></Reveal>
          <div className="mt-14 grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
            {pillars.map((p, i) => { const Icon = p.icon; return (
              <Reveal key={p.title} delay={i*80}>
                <div className="h-full rounded-3xl border border-cream/15 bg-cream/[0.03] p-7">
                  <div className="inline-flex h-12 w-12 items-center justify-center bg-sand/15 text-sand"><Icon size={24} /></div>
                  <h3 className="mt-6 font-heading text-xl font-semibold text-cream">{p.title}</h3>
                  <p className="mt-3 text-sm leading-7 text-cream/70">{p.desc}</p>
                </div>
              </Reveal>
            ); })}
          </div>
        </div>
      </section>

      <section className="section-pad bg-cream/60">
        <div className="container-shell">
          <Reveal className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <SectionHeading title="Natural Materials, Ready for Application." intro="From yarns and fabrics to biomaterials and food ingredients, Canaveda products are built on a foundation of natural-fiber innovation." />
            <Link href="/products" className="btn-outline shrink-0">View All Products <ArrowRight size={16} /></Link>
          </Reveal>
          <div className="mt-14 grid gap-7 sm:grid-cols-2 xl:grid-cols-4">
            {products.map((p:any, i:number) => <Reveal key={p.id} delay={i*70}><ProductCard product={p} /></Reveal>)}
          </div>
        </div>
      </section>

      <section className="section-pad bg-offwhite">
        <div className="container-shell grid gap-12 lg:grid-cols-2 lg:items-center">
          <Reveal>
            <SectionHeading title="One Platform. Many Industries." intro="Canaveda technologies and materials are designed to serve diverse markets — wherever natural performance, sustainability and innovation matter." />
            <div className="mt-8 grid grid-cols-2 gap-x-6 gap-y-4">
              {applications.slice(0,8).map((a:any) => (<div key={a.id} className="flex items-center gap-3 border-b border-beige/40 pb-3"><span className="h-1.5 w-1.5 rounded-full bg-natural" /> <span className="text-sm text-ink/80">{a.name}</span></div>))}
            </div>
            <Link href="/applications" className="mt-8 inline-flex items-center gap-2 font-semibold text-forest hover:text-natural">See all applications <ArrowRight size={16} /></Link>
          </Reveal>
          <Reveal delay={120}>
            <div className="grid grid-cols-2 gap-4">
              <div className="relative aspect-[3/4] overflow-hidden rounded-3xl"><Image src="https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=900&q=80" alt="Natural fiber textile application" fill className="object-cover" sizes="25vw" /></div>
              <div className="relative mt-8 aspect-[3/4] overflow-hidden rounded-3xl"><Image src="https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=900&q=80" alt="Sustainable interior material application" fill className="object-cover" sizes="25vw" /></div>
            </div>
          </Reveal>
        </div>
      </section>

      <CTABanner title="Let's Build the Future of Natural Materials." body="We collaborate with brands, manufacturers, researchers and innovators to bring natural-fiber technologies from concept to market." primary={{ label: "Contact Us", href: "/contact" }} secondary={{ label: "Explore Partnerships", href: "/partnerships" }} />
    </>
  );
}

function safeArr(v:any){ try { const p = typeof v === 'string' ? JSON.parse(v) : v; return Array.isArray(p)?p:[]; } catch { return []; } }
