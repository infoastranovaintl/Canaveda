export const runtime = "nodejs";

import { NextResponse } from "next/server";
import { bootstrapCms } from "@/lib/cms/bootstrap";
import { requireAdminApi, logActivity } from "@/lib/cms/auth";
import { listEntity, upsertEntity, entityConfigs } from "@/lib/cms/admin-entities";

export async function GET(_: Request, { params }: { params: Promise<{ entity: string }> }) {
  bootstrapCms();
  const { entity } = await params;
  const auth = await requireAdminApi(entity === "team" ? "team" : entity === "menus" ? "menus" : entity === "news" ? "news" : entity);
  if (auth.error) return NextResponse.json({ error: auth.error }, { status: auth.status });
  if (!entityConfigs[entity]) return NextResponse.json({ error: "Unknown entity" }, { status: 404 });
  return NextResponse.json({ items: await listEntity(entity) });
}

export async function POST(req: Request, { params }: { params: Promise<{ entity: string }> }) {
  bootstrapCms();
  const { entity } = await params;
  const auth = await requireAdminApi(entity === "team" ? "team" : entity === "menus" ? "menus" : entity === "news" ? "news" : entity);
  if (auth.error) return NextResponse.json({ error: auth.error }, { status: auth.status });
  if (!entityConfigs[entity]) return NextResponse.json({ error: "Unknown entity" }, { status: 404 });
  const body = await req.json();
  const item = await upsertEntity(entity, body);
  await logActivity(auth.session!.user, body.id ? "update" : "create", entity, entity, (item as any).id);
  return NextResponse.json({ item });
}
