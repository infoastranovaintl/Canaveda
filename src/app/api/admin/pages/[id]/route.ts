export const runtime = "nodejs";
import { NextResponse } from "next/server";
import { bootstrapCms } from "@/lib/cms/bootstrap";
import { requireAdminApi, logActivity } from "@/lib/cms/auth";
import { db } from "@/lib/cms/db";
import { syncEntityMediaUsages } from "@/lib/cms/media";

function now(){ return new Date().toISOString(); }

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  await bootstrapCms();
  const auth = await requireAdminApi("pages");
  if (auth.error) return NextResponse.json({ error: auth.error }, { status: auth.status });
  const { id } = await params;
  const body = await req.json();
  const prev = (await db.prepare(`SELECT * FROM pages WHERE id=?`).get(id)) as any;
  if (!prev) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const next = {
    id,
    title: body.title ?? prev.title,
    subtitle: body.subtitle ?? prev.subtitle,
    hero_heading: body.hero_heading ?? prev.hero_heading,
    hero_description: body.hero_description ?? prev.hero_description,
    hero_image_id: body.hero_image_id ?? prev.hero_image_id,
    seo_title: body.seo_title ?? prev.seo_title,
    seo_description: body.seo_description ?? prev.seo_description,
    og_image_id: body.og_image_id ?? prev.og_image_id,
    status: body.status === "draft" ? "draft" : "published",
    updated_at: now(),
  };
  await db.prepare(`UPDATE pages SET title=@title, subtitle=@subtitle, hero_heading=@hero_heading, hero_description=@hero_description, hero_image_id=@hero_image_id, seo_title=@seo_title, seo_description=@seo_description, og_image_id=@og_image_id, status=@status, updated_at=@updated_at WHERE id=@id`).run(next);
  await syncEntityMediaUsages("page", id, { hero_image: next.hero_image_id || null, og_image: next.og_image_id || null });
  await logActivity(auth.session!.user, "update", "pages", "page", id, { slug: prev.slug });
  return NextResponse.json({ ok: true, item: next });
}

