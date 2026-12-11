export const runtime = "nodejs";
import { bootstrapCms } from "@/lib/cms/bootstrap";

export const dynamic = "force-dynamic";
import { requireAdmin } from "@/lib/cms/auth";
import { listProducts } from "@/lib/cms/repo";
import { listMedia } from "@/lib/cms/media";
import ProductsAdminClient from "@/components/admin/ProductsAdminClient";

export default async function AdminProducts() {
  bootstrapCms();
  await requireAdmin("products");
  const products = (await listProducts()) as any[];
  const media = (await listMedia({})).map((m:any)=>({id:m.id,title:m.title,url:m.url,alt_text:m.alt_text}));
  return <ProductsAdminClient products={products as any} media={media as any} />;
}


