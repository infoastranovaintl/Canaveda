import type { Metadata } from "next";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
import { notFound } from "next/navigation";
import { PageHero } from "@/components/shared/PageHero";
import { ContentBlocks } from "@/components/shared/ContentBlocks";
import { PartnershipForm } from "@/components/forms/PartnershipForm";
import { bootstrapCms } from "@/lib/cms/bootstrap";
import { getPublishedPageBySlug } from "@/lib/cms/repo";
import { getPageCopy, getFormsContent } from "@/lib/cms/content";

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPublishedPageBySlug("partnerships");
  return { title: page?.seo_title, description: page?.seo_description };
}

export default async function PartnershipsPage() {
  await bootstrapCms();
  const page = await getPublishedPageBySlug("partnerships");
  if (!page) notFound();
  const copy = await getPageCopy("partnerships");
  const forms = await getFormsContent();
  const form = copy.form;

  return (
    <>
      <PageHero title={page.hero_heading} description={page.hero_description} image={page.hero_image_url} />
      <ContentBlocks blocks={copy.blocks} />

      <section className="section-pad bg-cream" id="inquiry">
        <div className="container-shell grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <h2 className="section-title">{form.title}</h2>
            <p className="mt-6 text-ink/75 leading-8">{form.intro}</p>
            <div className="mt-10 space-y-6 text-sm text-ink/75">
              <div className="border-t border-beige/60 pt-5">
                <p className="font-semibold text-forest">{form.whoTitle}</p>
                <p className="mt-2 leading-7">{form.whoText}</p>
              </div>
              <div className="border-t border-beige/60 pt-5">
                <p className="font-semibold text-forest">{form.responseTitle}</p>
                <p className="mt-2 leading-7">{form.responseText}</p>
              </div>
            </div>
          </div>
          <div className="rounded-3xl border border-beige/50 bg-offwhite p-7 md:p-10 lg:col-span-7">
            <h3 className="font-heading text-2xl font-semibold text-forest">{form.formTitle}</h3>
            <p className="mt-2 text-sm text-ink/60 mb-8">{form.formNote}</p>
            <PartnershipForm types={forms.partnershipTypes} />
          </div>
        </div>
      </section>
    </>
  );
}
