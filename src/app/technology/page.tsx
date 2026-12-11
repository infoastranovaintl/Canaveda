import type { Metadata } from "next";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
import { notFound } from "next/navigation";
import { bootstrapCms } from "@/lib/cms/bootstrap";
import { getPublishedPageBySlug, listTechnologies } from "@/lib/cms/repo";
import { getPageCopy } from "@/lib/cms/content";
import { TechCard } from "@/components/shared/TechCard";
import { PageHero } from "@/components/shared/PageHero";
import { Reveal } from "@/components/shared/Reveal";

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPublishedPageBySlug("technology");
  return { title: page?.seo_title, description: page?.seo_description };
}

export default async function TechnologyPage() {
  await bootstrapCms();
  const page = await getPublishedPageBySlug("technology");
  if (!page) notFound();
  const copy = await getPageCopy("technology");
  const technologies = await listTechnologies(true);

  return (
    <>
      <PageHero title={page.hero_heading} description={page.hero_description} image={page.hero_image_url} />
      <section className="section-pad bg-offwhite">
        <div className="container-shell">
          <Reveal>
            <div className="max-w-3xl">
              <h2 className="section-title">{copy.introTitle}</h2>
              <p className="mt-6 text-ink/75 leading-8">{copy.introBody}</p>
            </div>
          </Reveal>
          <div className="mt-14 grid gap-7 md:grid-cols-2 xl:grid-cols-3">
            {technologies.map((t: any, i: number) => <Reveal key={t.id} delay={i * 70}><TechCard tech={t} /></Reveal>)}
          </div>
          <p className="mt-10 text-sm text-ink/55 max-w-3xl">{copy.note}</p>
        </div>
      </section>
    </>
  );
}
