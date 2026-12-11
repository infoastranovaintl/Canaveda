export const runtime = "nodejs";
import { NextResponse } from "next/server";
import { bootstrapCms } from "@/lib/cms/bootstrap";
import { authenticate, createUserSession, setSessionCookie, logActivity } from "@/lib/cms/auth";

function seeOther(location: string) {
  return new NextResponse(null, { status: 303, headers: { Location: location } });
}

export async function POST(req: Request) {
  await bootstrapCms();
  const form = await req.formData();
  const email = String(form.get("email") || "").trim();
  const password = String(form.get("password") || "");
  const next = String(form.get("next") || "/admin");
  const user = await authenticate(email, password);
  if (!user) {
    return seeOther(`/admin/login?error=1&next=${encodeURIComponent(next)}`);
  }
  const session = await createUserSession(user.id);
  await setSessionCookie(session.token, session.expires);
  await logActivity({ id: user.id, name: user.name }, "login", "auth", "user", user.id, { email: user.email });
  return seeOther(next.startsWith("/admin") ? next : "/admin");
}
