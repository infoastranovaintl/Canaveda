import type { Metadata } from "next";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { NewsBrowser } from "./NewsBrowser";
import { bootstrapCms } from "@/lib/cms/bootstrap";
import { getPublishedPageBySlug, listNews } from "@/lib/cms/repo";
import { getPageCopy } from "@/lib/cms/content";

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPublishedPageBySlug("news");
  return { title: page?.seo_title, description: page?.seo_description };
}

export default async function NewsPage() {
  await bootstrapCms();
  const page = await getPublishedPageBySlug("news");
  if (!page) notFound();
  const copy = await getPageCopy("news");
  const articles = await listNews(true);
  const categories = ["All", ...Array.from(new Set(articles.map((a: any) => a.category)))];

  return (
    <Suspense fallback={<div className="section-pad container-shell" />}>
      <NewsBrowser
        articles={articles as any}
        categories={categories as string[]}
        hero={{ title: page.hero_heading, description: page.hero_description }}
        copy={copy}
      />
    </Suspense>
  );
}
