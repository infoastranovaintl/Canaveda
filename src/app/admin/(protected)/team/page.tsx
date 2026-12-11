import { bootstrapCms } from "@/lib/cms/bootstrap";
import { requireAdmin } from "@/lib/cms/auth";
import { listEntity } from "@/lib/cms/admin-entities";
import { listMedia } from "@/lib/cms/media";
import EntityAdminClient from "@/components/admin/EntityAdminClient";
export const runtime = "nodejs";
export default async function TeamAdmin() {
  await bootstrapCms(); await requireAdmin("team");
  const items = (await listEntity("team")) as any[]; const media = (await listMedia({})).map((m:any)=>({id:m.id,title:m.title,url:m.url,alt_text:m.alt_text}));
  return <EntityAdminClient entity="team" title="Team" description="Manage team members shown on About page." items={items as any} media={media as any} publicHref="/about" fields={[
    {key:"name",label:"Name"},{key:"position",label:"Position"},{key:"bio",label:"Bio",type:"textarea"},
    {key:"image_id",label:"Photo",type:"media"},{key:"sort_order",label:"Sort order",type:"number"},{key:"is_visible",label:"Visible",type:"checkbox"},
  ]} />;
}
