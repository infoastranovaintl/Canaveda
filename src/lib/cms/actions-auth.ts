export const runtime = "nodejs";
import { bootstrapCms } from "@/lib/cms/bootstrap";
import { authenticate, createUserSession, setSessionCookie, clearSessionCookie, getSession, logActivity } from "@/lib/cms/auth";
import { redirect } from "next/navigation";

export async function loginAction(formData: FormData) {
  "use server";
  await bootstrapCms();
  const email = String(formData.get("email") || "").trim();
  const password = String(formData.get("password") || "");
  const next = String(formData.get("next") || "/admin");
  const user = await authenticate(email, password);
  if (!user) {
    redirect(`/admin/login?error=1&next=${encodeURIComponent(next)}`);
  }
  const session = await createUserSession(user.id);
  await setSessionCookie(session.token, session.expires);
  await logActivity({ id: user.id, name: user.name }, "login", "auth", "user", user.id, { email: user.email });
  redirect(next.startsWith("/admin") ? next : "/admin");
}

export async function logoutAction() {
  "use server";
  const s = await getSession();
  await clearSessionCookie();
  if (s) await logActivity({ id: s.user.id, name: s.user.name }, "logout", "auth", "user", s.user.id);
  redirect("/admin/login");
}

