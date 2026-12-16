import { collections, contentPages, materials, products } from "@canaveda/database";
import { eq } from "drizzle-orm";
import type { MetadataRoute } from "next";

import { getDb } from "@/lib/db";
import { getSiteUrl } from "@/lib/site";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const site = getSiteUrl();
  const [productRows, collectionRows, materialRows, contentRows] = await Promise.all([
    getDb()
      .select({ slug: products.slug, updatedAt: products.updatedAt })
      .from(products)
      .where(eq(products.status, "active")),
    getDb()
      .select({ slug: collections.slug, updatedAt: collections.updatedAt })
      .from(collections)
      .where(eq(collections.status, "published")),
    getDb().select({ slug: materials.slug, updatedAt: materials.updatedAt }).from(materials),
    getDb()
      .select({ slug: contentPages.slug, updatedAt: contentPages.updatedAt })
      .from(contentPages)
      .where(eq(contentPages.status, "published")),
  ]);

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: new URL("/", site).toString(), changeFrequency: "monthly", priority: 1 },
    { url: new URL("/shop", site).toString(), changeFrequency: "weekly", priority: 0.9 },
    {
      url: new URL("/collections", site).toString(),
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: new URL("/materials", site).toString(),
      changeFrequency: "monthly",
      priority: 0.6,
    },
    { url: new URL("/about", site).toString(), changeFrequency: "yearly", priority: 0.5 },
    { url: new URL("/privacy", site).toString(), changeFrequency: "yearly", priority: 0.3 },
    { url: new URL("/terms", site).toString(), changeFrequency: "yearly", priority: 0.3 },
  ];

  return [
    ...staticRoutes,
    ...productRows.map((row) => ({
      url: new URL(`/shop/${row.slug}`, site).toString(),
      lastModified: row.updatedAt,
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
    ...collectionRows.map((row) => ({
      url: new URL(`/collections/${row.slug}`, site).toString(),
      lastModified: row.updatedAt,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
    ...materialRows.map((row) => ({
      url: new URL(`/materials/${row.slug}`, site).toString(),
      lastModified: row.updatedAt,
      changeFrequency: "monthly" as const,
      priority: 0.5,
    })),
    ...contentRows.map((row) => ({
      url: new URL(`/pages/${row.slug}`, site).toString(),
      lastModified: row.updatedAt,
      changeFrequency: "yearly" as const,
      priority: 0.3,
    })),
  ];
}
