import type { Metadata } from "next";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
import { notFound } from "next/navigation";
import { PageHero } from "@/components/shared/PageHero";
import { ContactForm } from "@/components/forms/ContactForm";
import { Reveal } from "@/components/shared/Reveal";
import { Mail, MapPin, Clock } from "lucide-react";
import { bootstrapCms } from "@/lib/cms/bootstrap";
import { getPublishedPageBySlug } from "@/lib/cms/repo";
import { getPageCopy, getFormsContent, getSiteContent } from "@/lib/cms/content";

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPublishedPageBySlug("contact");
  return { title: page?.seo_title, description: page?.seo_description };
}

export default async function ContactPage() {
  await bootstrapCms();
  const page = await getPublishedPageBySlug("contact");
  if (!page) notFound();
  const copy = await getPageCopy("contact");
  const forms = await getFormsContent();
  const site = await getSiteContent();

  return (
    <>
      <PageHero title={page.hero_heading} description={page.hero_description} image={page.hero_image_url} compact />
      <section className="section-pad bg-offwhite">
        <div className="container-shell grid gap-12 lg:grid-cols-12">
          <Reveal className="lg:col-span-5">
            <h2 className="section-title">{copy.sectionTitle}</h2>
            <p className="mt-6 text-ink/75 leading-8">{copy.intro}</p>
            <div className="mt-10 space-y-6">
              <div className="flex gap-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-botanical text-forest"><Mail size={20} /></div>
                <div>
                  <p className="font-semibold text-forest">{copy.emailLabel}</p>
                  <p className="mt-1 text-ink/70 text-sm">{site.email}</p>
                  <p className="mt-1 text-xs text-ink/45">{copy.emailNote}</p>
                </div>
              </div>
              <div className="flex gap-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-botanical text-forest"><MapPin size={20} /></div>
                <div>
                  <p className="font-semibold text-forest">{copy.locationLabel}</p>
                  <p className="mt-1 text-ink/70 text-sm">{site.address}</p>
                  <p className="mt-1 text-xs text-ink/45">{copy.locationNote}</p>
                </div>
              </div>
              <div className="flex gap-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-botanical text-forest"><Clock size={20} /></div>
                <div>
                  <p className="font-semibold text-forest">{copy.businessLabel}</p>
                  <p className="mt-1 text-ink/70 text-sm">{copy.businessText}</p>
                </div>
              </div>
            </div>
          </Reveal>
          <Reveal delay={120} className="lg:col-span-7">
            <div className="h-full rounded-3xl border border-beige/50 bg-cream p-7 md:p-10">
              <h3 className="font-heading text-2xl font-semibold text-forest">{copy.formTitle}</h3>
              <p className="mt-2 text-sm text-ink/60 mb-8">{copy.formNote}</p>
              <ContactForm types={forms.contactTypes} />
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
