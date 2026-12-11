import type { Metadata } from "next";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { notFound } from "next/navigation";
import { Reveal } from "@/components/shared/Reveal";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { ProductCard } from "@/components/shared/ProductCard";
import { TechCard } from "@/components/shared/TechCard";
import { CTABanner } from "@/components/shared/CTABanner";
import { bootstrapCms } from "@/lib/cms/bootstrap";
import { getPublishedPageBySlug, listFibers, listProducts, listTechnologies, listApplications } from "@/lib/cms/repo";
import { getHomeContent } from "@/lib/cms/content";
import { contentIcons } from "@/lib/content-icons";

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPublishedPageBySlug("home");
  return { title: page?.seo_title, description: page?.seo_description };
}

export default async function HomePage() {
  await bootstrapCms();
  const page = await getPublishedPageBySlug("home");
  if (!page) notFound();
  const home = await getHomeContent();
  const products = await listProducts({ status: "published", featured: true });
  const technologies = (await listTechnologies(true)).slice(0, 3);
  const fibers = await listFibers(true);
  const applications = await listApplications(true);

  return (
    <>
      <section className="hero-media relative mx-auto mb-3 mt-3 flex min-h-[calc(100svh-106px)] w-[calc(100%-1rem)] max-w-[1520px] items-end overflow-hidden rounded-[1.75rem] bg-forest sm:min-h-[calc(100svh-114px)] sm:rounded-[2.5rem]">
        {page.hero_image_url && (
          <Image src={page.hero_image_url} alt={home.heroImageAlt} fill priority className="object-cover object-center opacity-45" sizes="100vw" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-forest via-forest/55 to-forest/20" />
        <div className="relative container-shell pb-16 pt-24 md:pb-24 md:pt-32">
          <div className="max-w-4xl">
            <h1 className="rise font-heading text-5xl font-bold leading-[1.02] tracking-tight text-cream sm:text-6xl lg:text-7xl">
              {home.heroTitle} <span className="text-sand">{home.heroAccent}</span>
            </h1>
            <p className="rise mt-7 max-w-2xl text-lg leading-8 text-cream/82 md:text-xl" style={{ "--d": "0.12s" } as React.CSSProperties}>
              {home.heroDescription}
            </p>
            <div className="rise mt-10 flex flex-wrap gap-4" style={{ "--d": "0.22s" } as React.CSSProperties}>
              <Link href={home.heroPrimaryHref} className="btn-primary !bg-sand !text-forest hover:!bg-cream">{home.heroPrimaryLabel} <ArrowRight size={16} /></Link>
              <Link href={home.heroSecondaryHref} className="btn-outline !border-cream/50 !text-cream hover:!bg-cream hover:!text-forest">{home.heroSecondaryLabel}</Link>
            </div>
          </div>
        </div>
      </section>

      <section className="section-pad bg-offwhite">
        <div className="container-shell grid gap-12 lg:grid-cols-2 lg:gap-16 items-center">
          <Reveal>
            <div className="relative aspect-[4/5] overflow-hidden rounded-[1.75rem] bg-beige/30">
              <Image src={home.aboutImage} alt={home.aboutImageAlt} fill className="object-cover" sizes="(max-width:1024px) 100vw, 50vw" />
              <div className="absolute bottom-0 left-0 max-w-xs rounded-tr-2xl bg-forest p-6 text-cream">
                <p className="font-heading text-3xl font-bold">{home.aboutBadgeTitle}</p>
                <p className="mt-1 text-sm text-cream/75">{home.aboutBadgeText}</p>
              </div>
            </div>
          </Reveal>
          <Reveal delay={120}>
            <h2 className="mt-5 font-heading text-4xl font-bold leading-tight text-forest md:text-5xl">{home.aboutTitle}</h2>
            <p className="mt-6 text-[1.02rem] leading-8 text-ink/75">{home.aboutBody}</p>
            <div className="mt-8 grid grid-cols-2 gap-6 border-t border-beige/50 pt-8">
              {home.aboutStats.map((s: any) => (
                <div key={s.label}><p className="font-heading text-2xl font-bold text-forest">{s.value}</p><p className="mt-1 text-sm text-ink/60">{s.label}</p></div>
              ))}
            </div>
            <Link href="/about" className="mt-8 inline-flex items-center gap-2 font-semibold text-forest hover:text-natural">{home.aboutLinkLabel} <ArrowRight size={16} /></Link>
          </Reveal>
        </div>
      </section>

      <section className="section-pad bg-botanical/50">
        <div className="container-shell">
          <Reveal><SectionHeading title={home.fibersTitle} intro={home.fibersIntro} /></Reveal>
          <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
            {fibers.map((f: any, i: number) => (
              <Reveal key={f.id} delay={i * 70}>
                <Link href={`/natural-fibers#${f.slug}`} className="group block overflow-hidden rounded-3xl border border-beige/40 bg-offwhite hover-lift h-full">
                  <div className="relative aspect-[4/5] overflow-hidden bg-botanical">
                    {f.image_url && (
                      <Image src={f.image_url} alt={f.name} fill className="object-cover transition-transform duration-700 group-hover:scale-[1.04]" sizes="(max-width:640px) 100vw, 20vw" />
                    )}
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
            <SectionHeading title={home.techTitle} intro={home.techIntro} />
            <Link href="/technology" className="btn-outline shrink-0">{home.techLinkLabel} <ArrowRight size={16} /></Link>
          </Reveal>
          <div className="mt-14 grid gap-7 md:grid-cols-2 xl:grid-cols-3">
            {technologies.map((t: any, i: number) => <Reveal key={t.id} delay={i * 80}><TechCard tech={t} /></Reveal>)}
          </div>
        </div>
      </section>

      <section className="section-pad bg-forest text-cream">
        <div className="container-shell">
          <Reveal><SectionHeading light title={home.pillarsTitle} intro={home.pillarsIntro} /></Reveal>
          <div className="mt-14 grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
            {home.pillars.map((p: any, i: number) => {
              const Icon = contentIcons[p.icon];
              return (
                <Reveal key={p.title} delay={i * 80}>
                  <div className="h-full rounded-3xl border border-cream/15 bg-cream/[0.03] p-7">
                    <div className="inline-flex h-12 w-12 items-center justify-center bg-sand/15 text-sand"><Icon size={24} /></div>
                    <h3 className="mt-6 font-heading text-xl font-semibold text-cream">{p.title}</h3>
                    <p className="mt-3 text-sm leading-7 text-cream/70">{p.text}</p>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      <section className="section-pad bg-cream/60">
        <div className="container-shell">
          <Reveal className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <SectionHeading title={home.productsTitle} intro={home.productsIntro} />
            <Link href="/products" className="btn-outline shrink-0">{home.productsLinkLabel} <ArrowRight size={16} /></Link>
          </Reveal>
          <div className="mt-14 grid gap-7 sm:grid-cols-2 xl:grid-cols-4">
            {products.map((p: any, i: number) => <Reveal key={p.id} delay={i * 70}><ProductCard product={p} /></Reveal>)}
          </div>
        </div>
      </section>

      <section className="section-pad bg-offwhite">
        <div className="container-shell grid gap-12 lg:grid-cols-2 lg:items-center">
          <Reveal>
            <SectionHeading title={home.applicationsTitle} intro={home.applicationsIntro} />
            <div className="mt-8 grid grid-cols-2 gap-x-6 gap-y-4">
              {applications.slice(0, 8).map((a: any) => (<div key={a.id} className="flex items-center gap-3 border-b border-beige/40 pb-3"><span className="h-1.5 w-1.5 rounded-full bg-natural" /> <span className="text-sm text-ink/80">{a.name}</span></div>))}
            </div>
            <Link href="/applications" className="mt-8 inline-flex items-center gap-2 font-semibold text-forest hover:text-natural">{home.applicationsLinkLabel} <ArrowRight size={16} /></Link>
          </Reveal>
          <Reveal delay={120}>
            <div className="grid grid-cols-2 gap-4">
              {home.applicationImages.map((image: any, i: number) => (
                <div key={image.src} className={`relative aspect-[3/4] overflow-hidden rounded-3xl ${i === 1 ? "mt-8" : ""}`}>
                  <Image src={image.src} alt={image.alt} fill className="object-cover" sizes="25vw" />
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      <CTABanner
        title={home.ctaTitle}
        body={home.ctaBody}
        primary={{ label: home.ctaPrimaryLabel, href: home.ctaPrimaryHref }}
        secondary={{ label: home.ctaSecondaryLabel, href: home.ctaSecondaryHref }}
      />
    </>
  );
}
