export const runtime = "nodejs";

import { NextResponse } from "next/server";
import { bootstrapCms } from "@/lib/cms/bootstrap";
import { requireAdminApi, logActivity } from "@/lib/cms/auth";
import { getEntity, upsertEntity, deleteEntity, entityConfigs } from "@/lib/cms/admin-entities";

export async function GET(_: Request, { params }: { params: Promise<{ entity: string; id: string }> }) {
  bootstrapCms();
  const { entity, id } = await params;
  const auth = await requireAdminApi(entity);
  if (auth.error) return NextResponse.json({ error: auth.error }, { status: auth.status });
  if (!entityConfigs[entity]) return NextResponse.json({ error: "Unknown entity" }, { status: 404 });
  const item = await getEntity(entity, id);
  if (!item) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ item });
}

export async function PATCH(req: Request, { params }: { params: Promise<{ entity: string; id: string }> }) {
  bootstrapCms();
  const { entity, id } = await params;
  const auth = await requireAdminApi(entity);
  if (auth.error) return NextResponse.json({ error: auth.error }, { status: auth.status });
  const body = await req.json();
  const item = await upsertEntity(entity, { ...body, id });
  await logActivity(auth.session!.user, "update", entity, entity, id);
  return NextResponse.json({ item });
}

export async function DELETE(_: Request, { params }: { params: Promise<{ entity: string; id: string }> }) {
  bootstrapCms();
  const { entity, id } = await params;
  const auth = await requireAdminApi(entity);
  if (auth.error) return NextResponse.json({ error: auth.error }, { status: auth.status });
  await deleteEntity(entity, id);
  await logActivity(auth.session!.user, "delete", entity, entity, id);
  return NextResponse.json({ ok: true });
}
