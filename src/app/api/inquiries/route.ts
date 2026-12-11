export const runtime = "nodejs";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";
import { bootstrapCms } from "@/lib/cms/bootstrap";
import { createInquiry } from "@/lib/cms/repo";
import { logActivity } from "@/lib/cms/auth";

export async function POST(req: Request) {
  await bootstrapCms();
  const body = await req.json().catch(() => null);
  if (!body) return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  const full_name = String(body.full_name || "").trim();
  const email = String(body.email || "").trim();
  const message = String(body.message || "").trim();
  const type = String(body.type || "contact").trim();
  if (!full_name || !email || !message) return NextResponse.json({ error: "Name, email, and message are required." }, { status: 400 });
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return NextResponse.json({ error: "Invalid email." }, { status: 400 });
  const idv = await createInquiry({
    type,
    full_name,
    email,
    organization: String(body.organization || "").trim(),
    phone: String(body.phone || "").trim(),
    country: String(body.country || "").trim(),
    inquiry_type: String(body.inquiry_type || "").trim(),
    subject: String(body.subject || "").trim(),
    message,
  });
  await logActivity(null, "submit", "inquiries", "inquiry", idv, { type, email });
  return NextResponse.json({ ok: true, id: idv });
}


