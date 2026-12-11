import { bootstrapCms } from "@/lib/cms/bootstrap";
import { requireAdmin } from "@/lib/cms/auth";
import { listEntity } from "@/lib/cms/admin-entities";
import { listMedia } from "@/lib/cms/media";
import EntityAdminClient from "@/components/admin/EntityAdminClient";
export const runtime = "nodejs";
export default async function NewsAdmin() {
  await bootstrapCms(); await requireAdmin("news");
  const items = (await listEntity("news")) as any[]; const media = (await listMedia({})).map((m:any)=>({id:m.id,title:m.title,url:m.url,alt_text:m.alt_text}));
  return <EntityAdminClient entity="news" title="News & Articles" description="Manage news/research posts." items={items as any} media={media as any} publicHref="/news/{slug}" fields={[
    {key:"title",label:"Title"},{key:"slug",label:"Slug"},{key:"status",label:"Status",type:"select",options:["draft","published"]},
    {key:"category",label:"Category"},{key:"author",label:"Author"},{key:"published_at",label:"Publish date/time",type:"datetime"},
    {key:"excerpt",label:"Excerpt",type:"textarea"},{key:"content_json",label:"Content paragraphs (comma/newline separated in this simple editor)",type:"jsonlist",help:"Each item becomes a paragraph."},
    {key:"featured_image_id",label:"Featured image",type:"media"},{key:"tags_json",label:"Tags (comma separated)",type:"jsonlist"},
    {key:"seo_title",label:"SEO title"},{key:"seo_description",label:"SEO description",type:"textarea"},{key:"og_image_id",label:"OG image",type:"media"},
  ]} />;
}
