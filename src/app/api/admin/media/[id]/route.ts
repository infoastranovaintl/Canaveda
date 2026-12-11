export const runtime = "nodejs";
import { NextRequest, NextResponse } from "next/server";
import { bootstrapCms } from "@/lib/cms/bootstrap";
import { requireAdminApi, logActivity } from "@/lib/cms/auth";
import { getMedia, updateMediaMeta, deleteMedia } from "@/lib/cms/media";

export async function GET(_: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  bootstrapCms();
  const auth = await requireAdminApi("media");
  if (auth.error) return NextResponse.json({ error: auth.error }, { status: auth.status });
  const { id } = await params;
  const item = await getMedia(id);
  if (!item) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ item });
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  bootstrapCms();
  const auth = await requireAdminApi("media");
  if (auth.error) return NextResponse.json({ error: auth.error }, { status: auth.status });
  const { id } = await params;
  const body = await req.json();
  try {
    const item = await updateMediaMeta(id, { title: body.title, alt_text: body.alt_text, description: body.description, category: body.category, tags: body.tags });
    await logActivity(auth.session!.user, "update", "media", "media", id, { title: (item as any).title });
    return NextResponse.json({ item });
  } catch (e: any) {
    return NextResponse.json({ error: e.message || "Update failed" }, { status: 400 });
  }
}

export async function DELETE(_: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  bootstrapCms();
  const auth = await requireAdminApi("media");
  if (auth.error) return NextResponse.json({ error: auth.error }, { status: auth.status });
  const { id } = await params;
  try {
    await deleteMedia(id);
    await logActivity(auth.session!.user, "delete", "media", "media", id);
    return NextResponse.json({ ok: true });
  } catch (e: any) {
    return NextResponse.json({ error: e.message || "Delete failed" }, { status: 400 });
  }
}

