import type { Metadata } from "next";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
import { notFound } from "next/navigation";
import { bootstrapCms } from "@/lib/cms/bootstrap";
import { getPublishedPageBySlug, listFibers } from "@/lib/cms/repo";
import { getPageCopy } from "@/lib/cms/content";
import { PageHero } from "@/components/shared/PageHero";
import { Reveal } from "@/components/shared/Reveal";
import { contentIcons } from "@/lib/content-icons";
import Image from "next/image";

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPublishedPageBySlug("natural-fibers");
  return { title: page?.seo_title, description: page?.seo_description };
}

export default async function NaturalFibersPage() {
  await bootstrapCms();
  const page = await getPublishedPageBySlug("natural-fibers");
  if (!page) notFound();
  const copy = await getPageCopy("natural-fibers");
  const fibers = await listFibers(true);

  return (
    <>
      <PageHero title={page.hero_heading} description={page.hero_description} image={page.hero_image_url} />
      <section className="section-pad bg-offwhite">
        <div className="container-shell max-w-3xl">
          <h2 className="section-title">{copy.introTitle}</h2>
          <p className="mt-6 text-ink/75 leading-8">{copy.introBody}</p>
        </div>
      </section>
      {fibers.map((f: any, i: number) => (
        <section key={f.id} id={f.slug} className={`section-pad ${i % 2 === 0 ? "bg-cream" : "bg-offwhite"}`}>
          <div className="container-shell grid gap-12 lg:grid-cols-2 lg:items-center">
            <Reveal className={i % 2 === 1 ? "lg:order-2" : ""}>
              <div>
                <h2 className="section-title">{f.name}</h2>
                <p className="mt-6 text-ink/75 leading-8 text-lg">{f.description}</p>
                <p className="mt-4 text-ink/70 leading-8">{f.short_description}</p>
              </div>
            </Reveal>
            <Reveal delay={120} className={i % 2 === 1 ? "lg:order-1" : ""}>
              <div className="relative min-h-[380px] overflow-hidden rounded-[1.75rem] bg-botanical">
                {f.image_url && <Image src={f.image_url} alt={f.name} fill className="object-cover" sizes="(max-width:1024px) 100vw, 50vw" />}
              </div>
            </Reveal>
          </div>
        </section>
      ))}
      <section className="section-pad bg-forest text-cream">
        <div className="container-shell">
          <h2 className="section-title section-title-light">{copy.flowTitle}</h2>
          <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-5">
            {copy.flow.map((step: any, i: number) => {
              const Icon = contentIcons[step.icon];
              return (
                <div key={step.label} className="relative rounded-2xl border border-cream/15 p-6">
                  <span className="text-xs font-semibold tracking-[0.18em] text-beige/70">0{i + 1}</span>
                  <Icon className="mt-4 text-beige" size={28} strokeWidth={1.4} />
                  <p className="mt-4 font-heading text-lg font-medium text-cream leading-snug">{step.label}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
}
