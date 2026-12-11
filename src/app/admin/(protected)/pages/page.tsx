export const runtime = "nodejs";
import { bootstrapCms } from "@/lib/cms/bootstrap";

export const dynamic = "force-dynamic";
import { requireAdmin } from "@/lib/cms/auth";
import { listPages } from "@/lib/cms/repo";
import { listMedia } from "@/lib/cms/media";
import PagesAdminClient from "@/components/admin/PagesAdminClient";

export default async function AdminPages() {
  bootstrapCms();
  await requireAdmin("pages");
  const pages = (await listPages()) as any[];
  const media = (await listMedia({})).map((m:any)=>({id:m.id,title:m.title,url:m.url,alt_text:m.alt_text}));
  return <PagesAdminClient pages={pages as any} media={media as any} />;
}


