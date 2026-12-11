import { bootstrapCms } from "@/lib/cms/bootstrap";
import { requireAdmin } from "@/lib/cms/auth";
import { listEntity } from "@/lib/cms/admin-entities";
import { listMedia } from "@/lib/cms/media";
import EntityAdminClient from "@/components/admin/EntityAdminClient";
export const runtime = "nodejs";
export default async function AppsAdmin() {
  await bootstrapCms(); await requireAdmin("applications");
  const items = (await listEntity("applications")) as any[]; const media = (await listMedia({})).map((m:any)=>({id:m.id,title:m.title,url:m.url,alt_text:m.alt_text}));
  return <EntityAdminClient entity="applications" title="Applications" description="Manage application/industry content." items={items as any} media={media as any} publicHref="/applications" fields={[
    {key:"name",label:"Name"},{key:"slug",label:"Slug"},{key:"status",label:"Status",type:"select",options:["published","draft"]},
    {key:"description",label:"Description",type:"textarea"},{key:"featured_image_id",label:"Featured image",type:"media"},
    {key:"materials_json",label:"Materials (comma separated)",type:"jsonlist"},{key:"related_tech_json",label:"Related technology slugs (comma separated)",type:"jsonlist"},
    {key:"uses_json",label:"Uses (comma separated)",type:"jsonlist"},{key:"sort_order",label:"Sort order",type:"number"},
  ]} />;
}
