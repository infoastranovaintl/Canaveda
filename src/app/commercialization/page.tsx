import type { Metadata } from "next";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
import { notFound } from "next/navigation";
import { PageHero } from "@/components/shared/PageHero";
import { ContentBlocks } from "@/components/shared/ContentBlocks";
import { bootstrapCms } from "@/lib/cms/bootstrap";
import { getPublishedPageBySlug } from "@/lib/cms/repo";
import { getPageCopy } from "@/lib/cms/content";

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPublishedPageBySlug("commercialization");
  return { title: page?.seo_title, description: page?.seo_description };
}

export default async function CommercializationPage() {
  await bootstrapCms();
  const page = await getPublishedPageBySlug("commercialization");
  if (!page) notFound();
  const copy = await getPageCopy("commercialization");
  return (
    <>
      <PageHero title={page.hero_heading} description={page.hero_description} image={page.hero_image_url} />
      <ContentBlocks blocks={copy.blocks} />
    </>
  );
}
