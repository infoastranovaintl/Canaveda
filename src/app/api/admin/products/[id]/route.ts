export const runtime = "nodejs";
import { NextResponse } from "next/server";
import { bootstrapCms } from "@/lib/cms/bootstrap";
import { requireAdminApi, logActivity } from "@/lib/cms/auth";
import { db } from "@/lib/cms/db";
import { syncEntityMediaUsages } from "@/lib/cms/media";

function now(){ return new Date().toISOString(); }

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  await bootstrapCms();
  const auth = await requireAdminApi("products");
  if (auth.error) return NextResponse.json({ error: auth.error }, { status: auth.status });
  const { id } = await params;
  const body = await req.json();
  const prev = (await db.prepare(`SELECT * FROM products WHERE id=?`).get(id)) as any;
  if (!prev) return NextResponse.json({ error: "Not found" }, { status: 404 });
  let prevApplications: string[] = [];
  try { const parsed = JSON.parse(prev.applications_json || "[]"); if (Array.isArray(parsed)) prevApplications = parsed; } catch {}
  const next = {
    id,
    name: body.name ?? prev.name,
    slug: body.slug ?? prev.slug,
    category: body.category ?? prev.category,
    short_description: body.short_description ?? prev.short_description,
    description: body.description ?? prev.description,
    featured_image_id: body.featured_image_id ?? null,
    applications_json: JSON.stringify(Array.isArray(body.applications) ? body.applications : prevApplications),
    seo_title: body.seo_title ?? prev.seo_title,
    seo_description: body.seo_description ?? prev.seo_description,
    featured: body.featured ? 1 : 0,
    status: body.status === "draft" ? "draft" : "published",
    updated_at: now(),
  };
  await db.prepare(`UPDATE products SET name=@name,slug=@slug,category=@category,short_description=@short_description,description=@description,featured_image_id=@featured_image_id,applications_json=@applications_json,seo_title=@seo_title,seo_description=@seo_description,featured=@featured,status=@status,updated_at=@updated_at WHERE id=@id`).run(next);
  await syncEntityMediaUsages("product", id, { featured_image: next.featured_image_id || null });
  await logActivity(auth.session!.user, "update", "products", "product", id, { slug: prev.slug });
  return NextResponse.json({ ok: true });
}

