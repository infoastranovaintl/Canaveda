export const runtime = "nodejs";
import { NextRequest, NextResponse } from "next/server";
import { bootstrapCms } from "@/lib/cms/bootstrap";
import { requireAdminApi, logActivity } from "@/lib/cms/auth";
import { replaceMediaFile } from "@/lib/cms/media";

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  bootstrapCms();
  const auth = await requireAdminApi("media");
  if (auth.error) return NextResponse.json({ error: auth.error }, { status: auth.status });
  const { id } = await params;
  const form = await req.formData();
  const file = form.get("file");
  if (!(file instanceof File)) return NextResponse.json({ error: "File is required" }, { status: 400 });
  try {
    const item = await replaceMediaFile(id, file, auth.session!.user.id);
    await logActivity(auth.session!.user, "replace", "media", "media", id, { name: file.name });
    return NextResponse.json({ item });
  } catch (e: any) {
    return NextResponse.json({ error: e.message || "Replace failed" }, { status: 400 });
  }
}

