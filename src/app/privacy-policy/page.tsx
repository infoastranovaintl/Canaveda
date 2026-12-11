import type { Metadata } from "next";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
import { notFound } from "next/navigation";
import { PageHero } from "@/components/shared/PageHero";
import { bootstrapCms } from "@/lib/cms/bootstrap";
import { getPublishedPageBySlug } from "@/lib/cms/repo";
import { getPageCopy, getSiteContent } from "@/lib/cms/content";

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPublishedPageBySlug("privacy-policy");
  return { title: page?.seo_title, description: page?.seo_description };
}

export default async function PrivacyPolicyPage() {
  await bootstrapCms();
  const page = await getPublishedPageBySlug("privacy-policy");
  if (!page) notFound();
  const copy = await getPageCopy("privacy-policy");
  const site = await getSiteContent();

  return (
    <>
      <PageHero title={page.hero_heading} description={page.hero_description} image={page.hero_image_url} compact />
      <section className="section-pad bg-offwhite">
        <div className="container-shell grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <p className="text-sm tracking-[0.16em] uppercase text-natural">Last updated: {copy.updated}</p>
            <div className="mt-10 space-y-10">
              {copy.sections.map((section: any) => (
                <div key={section.title} className="border-t border-beige/60 pt-8">
                  <h2 className="font-heading text-2xl font-semibold text-forest">{section.title}</h2>
                  <p className="mt-4 text-ink/75 leading-8">{section.body}</p>
                </div>
              ))}
            </div>
          </div>
          <aside className="lg:col-span-4">
            <div className="rounded-3xl border border-beige/50 bg-cream p-8">
              <h3 className="font-heading text-xl font-semibold text-forest">{copy.asideTitle}</h3>
              <p className="mt-3 text-sm leading-7 text-ink/70">
                {copy.asideText}{" "}
                <a href={`mailto:${site.email}`} className="font-semibold text-forest underline underline-offset-4">
                  {site.email}
                </a>
                .
              </p>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
