import type { Metadata } from "next";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
import { notFound } from "next/navigation";
import { bootstrapCms } from "@/lib/cms/bootstrap";
import { getPublishedPageBySlug, listProducts } from "@/lib/cms/repo";
import { getPageCopy } from "@/lib/cms/content";
import { ProductsBrowser } from "./ProductsBrowser";

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPublishedPageBySlug("products");
  return { title: page?.seo_title, description: page?.seo_description };
}

export default async function ProductsPage() {
  await bootstrapCms();
  const page = await getPublishedPageBySlug("products");
  if (!page) notFound();
  const copy = await getPageCopy("products");
  const products = await listProducts({ status: "published" });
  const categories = ["All", ...Array.from(new Set(products.map((p: any) => p.category)))];

  return (
    <ProductsBrowser
      products={products as any}
      categories={categories as string[]}
      hero={{ title: page.hero_heading, description: page.hero_description }}
      copy={copy}
    />
  );
}
