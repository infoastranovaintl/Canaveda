export const runtime = "nodejs";
import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";
import { bootstrapCms } from "@/lib/cms/bootstrap";
import { requireAdminApi } from "@/lib/cms/auth";
import { listMedia, createMediaFromFile } from "@/lib/cms/media";
import { logActivity } from "@/lib/cms/auth";

export async function GET(req: NextRequest) {
  await bootstrapCms();
  const auth = await requireAdminApi("media");
  if (auth.error) return NextResponse.json({ error: auth.error }, { status: auth.status });
  const { searchParams } = new URL(req.url);
  const items = await listMedia({ q: searchParams.get("q") || undefined, category: searchParams.get("category") || undefined, type: searchParams.get("type") || undefined });
  return NextResponse.json({ items });
}

export async function POST(req: NextRequest) {
  await bootstrapCms();
  const auth = await requireAdminApi("media");
  if (auth.error) return NextResponse.json({ error: auth.error }, { status: auth.status });
  const form = await req.formData();
  const file = form.get("file");
  if (!(file instanceof File)) return NextResponse.json({ error: "File is required" }, { status: 400 });
  try {
    const tags = String(form.get("tags") || "").split(",").map(s=>s.trim()).filter(Boolean);
    const item = await createMediaFromFile(file, {
      title: String(form.get("title") || ""),
      alt_text: String(form.get("alt_text") || ""),
      description: String(form.get("description") || ""),
      category: String(form.get("category") || "general"),
      tags,
      uploaded_by: auth.session!.user.id,
    });
    await logActivity(auth.session!.user, "upload", "media", "media", (item as any).id, { name: (item as any).original_name });
    return NextResponse.json({ item });
  } catch (e: any) {
    return NextResponse.json({ error: e.message || "Upload failed" }, { status: 400 });
  }
}


