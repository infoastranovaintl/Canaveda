export const runtime = "nodejs";
import { requireAdmin } from "@/lib/cms/auth";

export const dynamic = "force-dynamic";
import { bootstrapCms } from "@/lib/cms/bootstrap";
import MediaLibraryClient from "@/components/admin/MediaLibraryClient";

export default async function AdminMediaPage() {
  await bootstrapCms();
  await requireAdmin("media");
  return <MediaLibraryClient />;
}


