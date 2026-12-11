export const runtime = "nodejs";
import { NextResponse } from "next/server";
import { bootstrapCms } from "@/lib/cms/bootstrap";
import { requireAdminApi, logActivity } from "@/lib/cms/auth";
import { db } from "@/lib/cms/db";

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  await bootstrapCms();
  const auth = await requireAdminApi("contacts");
  if (auth.error) return NextResponse.json({ error: auth.error }, { status: auth.status });
  const { id } = await params;
  const body = await req.json();
  const prev = (await db.prepare(`SELECT * FROM inquiries WHERE id=?`).get(id)) as any;
  if (!prev) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const status = ["new","reviewed","contacted","completed"].includes(body.status) ? body.status : prev.status;
  const internal_notes = typeof body.internal_notes === "string" ? body.internal_notes : prev.internal_notes;
  await db.prepare(`UPDATE inquiries SET status=?, internal_notes=?, updated_at=? WHERE id=?`).run(status, internal_notes, new Date().toISOString(), id);
  await logActivity(auth.session!.user, "update", "inquiries", "inquiry", id, { status });
  return NextResponse.json({ ok: true });
}

