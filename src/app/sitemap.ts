import type { MetadataRoute } from "next";
import { bootstrapCms } from "@/lib/cms/bootstrap";
import { db } from "@/lib/cms/db";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  await bootstrapCms();
  const base = process.env.NEXT_PUBLIC_SITE_URL;
  if (!base) throw new Error("NEXT_PUBLIC_SITE_URL is required.");

  const staticRoutes = [
    "",
    "/about",
    "/natural-fibers",
    "/technology",
    "/products",
    "/applications",
    "/rd-lab",
    "/commercialization",
    "/partnerships",
    "/news",
    "/contact",
    "/privacy-policy",
    "/terms",
  ].map((route) => ({ url: `${base}${route}`, lastModified: new Date() }));

  const products = (await db.all(`SELECT slug, updated_at FROM products WHERE status='published'`)) as any[];
  const technologies = (await db.all(`SELECT slug, updated_at FROM technologies WHERE status='published'`)) as any[];
  const news = (await db.all(`SELECT slug, COALESCE(published_at, created_at) as updated_at FROM news WHERE status='published'`)) as any[];

  return [
    ...staticRoutes,
    ...products.map((p) => ({ url: `${base}/products/${p.slug}`, lastModified: new Date(p.updated_at) })),
    ...technologies.map((t) => ({ url: `${base}/technology/${t.slug}`, lastModified: new Date(t.updated_at) })),
    ...news.map((a) => ({ url: `${base}/news/${a.slug}`, lastModified: new Date(a.updated_at) })),
  ];
}
