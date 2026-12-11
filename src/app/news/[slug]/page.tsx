import type { Metadata } from "next";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, Calendar, Tag } from "lucide-react";
import { bootstrapCms } from "@/lib/cms/bootstrap";
import { getNewsBySlug, listNews } from "@/lib/cms/repo";
import { getUiContent, parseList } from "@/lib/cms/content";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  await bootstrapCms();
  const { slug } = await params;
  const a: any = await getNewsBySlug(slug, true);
  return { title: a?.seo_title || a?.title, description: a?.seo_description || a?.excerpt };
}

export default async function ArticleDetail({ params }: { params: Promise<{ slug: string }> }) {
  await bootstrapCms();
  const { slug } = await params;
  const a: any = await getNewsBySlug(slug, true);
  if (!a) return notFound();
  const ui = (await getUiContent()).newsDetail;
  const content = parseList(a.content_json);
  const related = (await listNews(true)).filter((x: any) => x.slug !== a.slug).slice(0, 3);

  return (
    <>
      <section className="bg-forest text-cream py-16 md:py-24">
        <div className="container-shell max-w-4xl">
          <Link href="/news" className="inline-flex items-center gap-2 text-sm text-cream/70 hover:text-cream"><ArrowLeft size={16} /> {ui.backLabel}</Link>
          <h1 className="mt-5 font-heading text-4xl font-bold text-cream leading-tight md:text-5xl">{a.title}</h1>
          <div className="mt-6 flex flex-wrap gap-5 text-sm text-cream/65">
            <span className="inline-flex items-center gap-2"><Calendar size={15} /> {new Date(a.published_at).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })}</span>
            <span className="inline-flex items-center gap-2"><Tag size={15} /> {a.category}</span>
          </div>
        </div>
      </section>
      <section className="section-pad bg-offwhite">
        <div className="container-shell grid gap-12 lg:grid-cols-12">
          <article className="lg:col-span-8">
            {a.image_url && (
              <div className="relative mb-10 aspect-[16/9] overflow-hidden rounded-[1.75rem] bg-beige/30">
                <Image src={a.image_url} alt={a.title} fill className="object-cover" sizes="(max-width:1024px) 100vw, 66vw" />
              </div>
            )}
            <p className="text-xl leading-9 text-ink/80 font-medium border-l-2 border-natural pl-6">{a.excerpt}</p>
            <div className="mt-10 space-y-6">
              {content.map((paragraph: string, i: number) => <p key={i} className="text-[1.02rem] leading-8 text-ink/75">{paragraph}</p>)}
            </div>
          </article>
          <aside className="lg:col-span-4">
            <div className="sticky top-28 rounded-3xl border border-beige/50 bg-cream/40 p-7">
              <h2 className="font-heading text-xl font-semibold text-forest">{ui.relatedHeading}</h2>
              <div className="mt-5 space-y-5">
                {related.map((r: any) => (
                  <Link key={r.id} href={`/news/${r.slug}`} className="block group border-b border-beige/40 pb-5 last:border-0 last:pb-0">
                    <p className="text-xs text-natural font-medium">{r.category}</p>
                    <h3 className="mt-2 font-heading text-lg font-semibold text-forest group-hover:text-natural leading-snug">{r.title}</h3>
                  </Link>
                ))}
              </div>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
