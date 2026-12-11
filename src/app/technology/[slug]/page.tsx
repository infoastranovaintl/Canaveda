import type { Metadata } from "next";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, CheckCircle2 } from "lucide-react";
import { bootstrapCms } from "@/lib/cms/bootstrap";
import { getTechnologyBySlug, listTechnologies } from "@/lib/cms/repo";
import { getUiContent, parseList } from "@/lib/cms/content";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  await bootstrapCms();
  const { slug } = await params;
  const t: any = await getTechnologyBySlug(slug, true);
  return { title: t?.seo_title || t?.name, description: t?.seo_description || t?.short_description };
}

export default async function TechDetail({ params }: { params: Promise<{ slug: string }> }) {
  await bootstrapCms();
  const { slug } = await params;
  const t: any = await getTechnologyBySlug(slug, true);
  if (!t) return notFound();
  const ui = (await getUiContent()).technologyDetail;
  const features = parseList(t.features_json);
  const applications = parseList(t.applications_json);
  const others = (await listTechnologies(true)).filter((x: any) => x.slug !== t.slug).slice(0, 3);

  return (
    <>
      <section className="bg-forest text-cream py-16 md:py-24">
        <div className="container-shell">
          <Link href="/technology" className="inline-flex items-center gap-2 text-sm text-cream/70 hover:text-cream"><ArrowLeft size={16} /> {ui.backLabel}</Link>
          <h1 className="mt-5 font-heading text-4xl font-bold text-cream md:text-6xl max-w-4xl">{t.name}</h1>
          <p className="mt-6 max-w-2xl text-cream/78 leading-8 text-lg">{t.short_description}</p>
        </div>
      </section>
      <section className="section-pad bg-offwhite">
        <div className="container-shell grid gap-12 lg:grid-cols-2 items-start">
          <div className="relative aspect-[4/5] overflow-hidden rounded-[1.75rem] bg-beige/30 border border-beige/40">
            {t.image_url && <Image src={t.image_url} alt={t.name} fill className="object-cover" sizes="(max-width:1024px) 100vw, 50vw" />}
          </div>
          <div>
            <h2 className="mt-4 font-heading text-3xl font-bold text-forest md:text-4xl">{ui.featureHeading}</h2>
            <p className="mt-6 text-ink/75 leading-8">{t.description}</p>
            <div className="mt-8">
              <h3 className="font-heading text-xl font-semibold text-forest">{ui.featuresHeading}</h3>
              <ul className="mt-4 space-y-3">
                {features.map((f: string) => <li key={f} className="flex gap-3 text-sm text-ink/75"><CheckCircle2 size={16} className="text-natural shrink-0 mt-0.5" />{f}</li>)}
              </ul>
            </div>
            <div className="mt-8">
              <h3 className="font-heading text-xl font-semibold text-forest">{ui.applicationsHeading}</h3>
              <div className="mt-4 flex flex-wrap gap-2">
                {applications.map((a: string) => <span key={a} className="rounded-full bg-botanical px-3 py-2 text-sm text-forest">{a}</span>)}
              </div>
            </div>
            {t.research_info && (
              <div className="mt-8 border-l-2 border-natural pl-5">
                <h3 className="font-heading text-lg font-semibold text-forest">{ui.researchHeading}</h3>
                <p className="mt-2 text-sm leading-7 text-ink/70">{t.research_info}</p>
              </div>
            )}
          </div>
        </div>
      </section>
      {others.length > 0 && (
        <section className="section-pad bg-cream/40">
          <div className="container-shell">
            <h2 className="mt-4 font-heading text-3xl font-bold text-forest">{ui.exploreHeading}</h2>
            <div className="mt-10 grid gap-6 md:grid-cols-3">
              {others.map((r: any) => (
                <Link key={r.id} href={`/technology/${r.slug}`} className="group overflow-hidden rounded-3xl border border-beige/40 bg-offwhite hover-lift">
                  <div className="relative aspect-[4/3] overflow-hidden bg-botanical">
                    {r.image_url && <Image src={r.image_url} alt={r.name} fill className="object-cover transition-transform duration-700 group-hover:scale-[1.03]" sizes="33vw" />}
                  </div>
                  <div className="p-5"><h3 className="font-heading text-xl font-semibold text-forest group-hover:text-natural">{r.name}</h3><p className="mt-2 text-sm text-ink/65">{r.short_description}</p></div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
