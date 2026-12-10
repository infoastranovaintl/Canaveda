import type { MetadataRoute } from "next";
import { products } from "@/data/products";
import { technologies } from "@/data/technologies";
import { articles } from "@/data/content";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = "https://www.canaveda.com";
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
  ].map((r) => ({ url: `${base}${r}`, lastModified: new Date() }));

  const productRoutes = products.map((p) => ({ url: `${base}/products/${p.slug}`, lastModified: new Date() }));
  const techRoutes = technologies.map((t) => ({ url: `${base}/technology/${t.slug}`, lastModified: new Date() }));
  const newsRoutes = articles.map((a) => ({ url: `${base}/news/${a.slug}`, lastModified: new Date(a.date) }));

  return [...staticRoutes, ...productRoutes, ...techRoutes, ...newsRoutes];
}
