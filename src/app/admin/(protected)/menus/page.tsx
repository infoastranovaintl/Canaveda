import { bootstrapCms } from "@/lib/cms/bootstrap";
import { requireAdmin } from "@/lib/cms/auth";
import { listEntity } from "@/lib/cms/admin-entities";
import { listMedia } from "@/lib/cms/media";
import EntityAdminClient from "@/components/admin/EntityAdminClient";
export const runtime = "nodejs";
export default async function MenusAdmin() {
  await bootstrapCms(); await requireAdmin("menus");
  const items = await listEntity("menus"); const media:any[] = [];
  return <EntityAdminClient entity="menus" title="Menus" description="Manage header/footer navigation links." items={items as any} media={media} fields={[
    {key:"label",label:"Label"},{key:"url",label:"URL (e.g. /about)"},{key:"location",label:"Location",type:"select",options:["header","footer"]},
    {key:"sort_order",label:"Sort order",type:"number"},{key:"is_enabled",label:"Enabled",type:"checkbox"},
  ]} />;
}
