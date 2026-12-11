export const runtime = "nodejs";
import { NextResponse } from "next/server";
import { clearSessionCookie, getSession, logActivity } from "@/lib/cms/auth";

export async function POST(_req: Request) {
  const s = await getSession();
  await clearSessionCookie();
  if (s) await logActivity({ id: s.user.id, name: s.user.name }, "logout", "auth", "user", s.user.id);
  return new NextResponse(null, { status: 303, headers: { Location: "/admin/login" } });
}
