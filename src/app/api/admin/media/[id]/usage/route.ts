export const runtime = "nodejs";
import { NextRequest, NextResponse } from "next/server";
import { bootstrapCms } from "@/lib/cms/bootstrap";
import { requireAdminApi } from "@/lib/cms/auth";
import { getMediaUsage, getMedia } from "@/lib/cms/media";

export async function GET(_: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  bootstrapCms();
  const auth = await requireAdminApi("media");
  if (auth.error) return NextResponse.json({ error: auth.error }, { status: auth.status });
  const { id } = await params;
  const media = await getMedia(id);
  if (!media) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const usage = await getMediaUsage(id);
  return NextResponse.json({ usage, count: usage.length });
}

