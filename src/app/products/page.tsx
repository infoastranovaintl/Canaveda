export const runtime = "nodejs";
import { bootstrapCms } from "@/lib/cms/bootstrap";
import { listProducts } from "@/lib/cms/repo";

export const dynamic = "force-dynamic";

export default async function ProductsPage() {
  await bootstrapCms();
  const products = (await listProducts({ status: "published" })).map((p: any) => ({
    ...p,
    image: p.image_url || "https://images.unsplash.com/photo-1558171813-4c088753af8f?auto=format&fit=crop&w=1600&q=80",
    short: p.short_description,
    applications: (() => { try { return JSON.parse(p.applications_json || "[]"); } catch { return []; } })(),
  }));
  const categories = ["All", ...Array.from(new Set(products.map((p:any)=>p.category)))];
  return <ProductsBrowser products={products} categories={categories} />;
}

import { ProductsBrowser } from "./ProductsBrowser";

