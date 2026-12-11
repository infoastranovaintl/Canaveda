import { bootstrapCms } from "@/lib/cms/bootstrap";
import { requireAdmin } from "@/lib/cms/auth";
import { listEntity } from "@/lib/cms/admin-entities";
import { listMedia } from "@/lib/cms/media";
import EntityAdminClient from "@/components/admin/EntityAdminClient";

export const runtime = "nodejs";

export default async function FibersAdmin() {
  await bootstrapCms(); await requireAdmin("fibers");
  const items = (await listEntity("fibers")) as any[]; const media = (await listMedia({})).map((m:any)=>({id:m.id,title:m.title,url:m.url,alt_text:m.alt_text}));
  return <EntityAdminClient entity="fibers" title="Fibers" description="Manage fiber platform content and images." items={items as any} media={media as any} publicHref="/natural-fibers#{slug}" fields={[
    {key:"name",label:"Name"},{key:"slug",label:"Slug"},{key:"status",label:"Status",type:"select",options:["published","draft"]},
    {key:"short_description",label:"Short description",type:"textarea"},{key:"description",label:"Description",type:"textarea"},
    {key:"featured_image_id",label:"Featured image",type:"media"},{key:"applications_json",label:"Applications (comma separated)",type:"jsonlist"},
    {key:"processing_info",label:"Processing info",type:"textarea"},{key:"sort_order",label:"Sort order",type:"number"},{key:"seo_title",label:"SEO title"},{key:"seo_description",label:"SEO description",type:"textarea"},
  ]} />;
}
