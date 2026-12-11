import { bootstrapCms } from "@/lib/cms/bootstrap";
import { requireAdmin } from "@/lib/cms/auth";
import { listEntity } from "@/lib/cms/admin-entities";
import { listMedia } from "@/lib/cms/media";
import EntityAdminClient from "@/components/admin/EntityAdminClient";
export const runtime = "nodejs";
export default async function TechAdmin() {
  await bootstrapCms(); await requireAdmin("technologies");
  const items = (await listEntity("technologies")) as any[]; const media = (await listMedia({})).map((m:any)=>({id:m.id,title:m.title,url:m.url,alt_text:m.alt_text}));
  return <EntityAdminClient entity="technologies" title="Technologies" description="Manage technology/IP entries." items={items as any} media={media as any} publicHref="/technology/{slug}" fields={[
    {key:"name",label:"Name"},{key:"slug",label:"Slug"},{key:"status",label:"Status",type:"select",options:["published","draft"]},
    {key:"short_description",label:"Short description",type:"textarea"},{key:"description",label:"Description",type:"textarea"},
    {key:"featured_image_id",label:"Featured image",type:"media"},{key:"features_json",label:"Features (comma separated)",type:"jsonlist"},
    {key:"applications_json",label:"Applications (comma separated)",type:"jsonlist"},{key:"research_info",label:"Research info",type:"textarea"},
    {key:"development_stage",label:"Development stage"},{key:"related_products_json",label:"Related product slugs (comma separated)",type:"jsonlist"},
    {key:"sort_order",label:"Sort order",type:"number"},{key:"seo_title",label:"SEO title"},{key:"seo_description",label:"SEO description",type:"textarea"},
  ]} />;
}
