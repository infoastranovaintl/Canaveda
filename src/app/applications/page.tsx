import type { Metadata } from "next";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
import { notFound } from "next/navigation";
import { bootstrapCms } from "@/lib/cms/bootstrap";
import { getPublishedPageBySlug, listApplications, listTechnologies } from "@/lib/cms/repo";
import { getPageCopy, parseList } from "@/lib/cms/content";
import { PageHero } from "@/components/shared/PageHero";
import { Reveal } from "@/components/shared/Reveal";
import Image from "next/image";
import Link from "next/link";

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPublishedPageBySlug("applications");
  return { title: page?.seo_title, description: page?.seo_description };
}

export default async function ApplicationsPage() {
  await bootstrapCms();
  const page = await getPublishedPageBySlug("applications");
  if (!page) notFound();
  const copy = await getPageCopy("applications");
  const apps = await listApplications(true);
  const tech = await listTechnologies(true);

  return (
    <>
      <PageHero title={page.hero_heading} description={page.hero_description} image={page.hero_image_url} />
      <section className="section-pad bg-offwhite">
        <div className="container-shell space-y-16">
          {apps.map((a: any, i: number) => {
            const relatedSlugs = parseList(a.related_tech_json);
            const related = tech.filter((t: any) => relatedSlugs.includes(t.slug));
            return (
              <Reveal key={a.id} delay={40} className="scroll-mt-28">
                <div id={a.slug} className="grid gap-10 lg:grid-cols-2 lg:items-center">
                  <div className={`relative min-h-[380px] overflow-hidden rounded-[1.75rem] bg-botanical ${i % 2 === 1 ? "lg:order-2" : ""}`}>
                    {a.image_url && <Image src={a.image_url} alt={a.name} fill className="object-cover" sizes="(max-width:1024px) 100vw, 50vw" />}
                  </div>
                  <div className={i % 2 === 1 ? "lg:order-1" : ""}>
                    <h2 className="mt-3 font-heading text-3xl md:text-4xl font-semibold text-forest">{a.name}</h2>
                    <p className="mt-5 text-ink/75 leading-8">{a.description}</p>
                    <div className="mt-6">
                      <p className="text-sm font-semibold text-forest">{copy.materialsHeading}</p>
                      <div className="mt-3 flex flex-wrap gap-2">
                        {parseList(a.materials_json).map((m: string) => <span key={m} className="rounded-full bg-botanical px-3 py-1.5 text-sm text-forest">{m}</span>)}
                      </div>
                    </div>
                    <div className="mt-6">
                      <p className="text-sm font-semibold text-forest">{copy.usesHeading}</p>
                      <ul className="mt-3 grid grid-cols-2 gap-2 text-sm text-ink/75">
                        {parseList(a.uses_json).map((use: string) => <li key={use} className="flex gap-2"><span className="text-natural">•</span>{use}</li>)}
                      </ul>
                    </div>
                    {related.length > 0 && (
                      <div className="mt-6">
                        <p className="text-sm font-semibold text-forest">{copy.relatedHeading}</p>
                        <div className="mt-3 flex flex-wrap gap-3">
                          {related.map((t: any) => <Link key={t.id} href={`/technology/${t.slug}`} className="text-sm text-natural font-medium hover:text-forest underline underline-offset-4">{t.name}</Link>)}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </Reveal>
            );
          })}
        </div>
      </section>
      <section className="bg-forest text-cream py-16">
        <div className="container-shell text-center">
          <p className="font-heading text-2xl md:text-3xl text-beige italic">&ldquo;{copy.quote}&rdquo;</p>
        </div>
      </section>
    </>
  );
}
