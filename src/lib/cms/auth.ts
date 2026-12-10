export const runtime = "nodejs";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { ensureDb } from "./schema";
import { db, nowIso, id } from "./db";
import { createSessionToken, hashToken, hashPassword, verifyPassword } from "./auth-crypto";

export type Role = "SUPER_ADMIN" | "CONTENT_ADMIN" | "EDITOR";
export type AdminUser = { id: string; name: string; email: string; role: Role; is_active: number; last_login_at: string | null };

const COOKIE = "canaveda_admin_session";
const SESSION_DAYS = 7;

export function roleCan(role: Role, action: string) {
  const all = new Set(["dashboard","media","pages","products","categories","fibers","technologies","applications","research","news","team","partnerships","contacts","menus","seo","settings","users","activity-logs"]);
  if (role === "SUPER_ADMIN") return all.has(action) || true;
  if (role === "CONTENT_ADMIN") return !["users"].includes(action);
  if (role === "EDITOR") return ["dashboard","media","pages","products","fibers","technologies","applications","research","news","team","contacts","partnerships"].includes(action);
  return false;
}

export async function getSession() {
  ensureDb();
  const store = await cookies();
  const token = store.get(COOKIE)?.value;
  if (!token) return null;
  const tokenHash = hashToken(token);
  const row = db.prepare(`
    SELECT s.id as session_id, s.expires_at, u.id, u.name, u.email, u.role, u.is_active, u.last_login_at
    FROM sessions s JOIN users u ON u.id = s.user_id
    WHERE s.token_hash = ? AND s.revoked_at IS NULL
  `).get(tokenHash) as any;
  if (!row) return null;
  if (row.is_active !== 1) return null;
  if (new Date(row.expires_at).getTime() < Date.now()) return null;
  return { sessionId: row.session_id as string, user: { id: row.id, name: row.name, email: row.email, role: row.role, is_active: row.is_active, last_login_at: row.last_login_at } as AdminUser };
}

export async function requireAdmin(action = "dashboard") {
  const session = await getSession();
  if (!session) redirect("/admin/login");
  if (!roleCan(session.user.role, action)) redirect("/admin?error=forbidden");
  return session;
}

export async function requireAdminApi(action = "dashboard") {
  const session = await getSession();
  if (!session) return { error: "Unauthorized", status: 401 as const, session: null };
  if (!roleCan(session.user.role, action)) return { error: "Forbidden", status: 403 as const, session: null };
  return { error: null, status: 200 as const, session };
}

export function createUserSession(userId: string, ip?: string, ua?: string) {
  ensureDb();
  const token = createSessionToken();
  const tokenHash = hashToken(token);
  const expires = new Date(Date.now() + SESSION_DAYS * 86400000).toISOString();
  db.prepare(`INSERT INTO sessions (id,user_id,token_hash,expires_at,created_at,ip,user_agent) VALUES (?,?,?,?,?,?,?)`)
    .run(id("sess_"), userId, tokenHash, expires, nowIso(), ip || null, ua || null);
  db.prepare(`UPDATE users SET last_login_at=? WHERE id=?`).run(nowIso(), userId);
  return { token, expires };
}

export async function setSessionCookie(token: string, expires: string) {
  const store = await cookies();
  store.set(COOKIE, token, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", expires: new Date(expires) });
}

export async function clearSessionCookie() {
  const store = await cookies();
  const token = store.get(COOKIE)?.value;
  if (token) {
    ensureDb();
    db.prepare(`UPDATE sessions SET revoked_at=? WHERE token_hash=? AND revoked_at IS NULL`).run(nowIso(), hashToken(token));
  }
  store.set(COOKIE, "", { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", expires: new Date(0) });
}

export function authenticate(email: string, password: string) {
  ensureDb();
  const user = db.prepare(`SELECT * FROM users WHERE lower(email)=lower(?)`).get(email) as any;
  if (!user || user.is_active !== 1) return null;
  if (!verifyPassword(password, user.password_hash)) return null;
  return user as any;
}

export function ensureSeedAdmin() {
  ensureDb();
  const count = (db.prepare(`SELECT COUNT(*) as c FROM users`).get() as any).c as number;
  if (count > 0) return;
  const email = process.env.ADMIN_SEED_EMAIL || "admin@canaveda.local";
  const password = process.env.ADMIN_SEED_PASSWORD || "ChangeMeNow!123";
  const name = process.env.ADMIN_SEED_NAME || "Super Admin";
  db.prepare(`INSERT INTO users (id,name,email,password_hash,role,is_active,created_at,updated_at) VALUES (?,?,?,?,?,?,?,?)`)
    .run(id("usr_"), name, email.toLowerCase(), hashPassword(password), "SUPER_ADMIN", 1, nowIso(), nowIso());
  console.log(`[canaveda] Seeded admin: ${email} (change password after first login)`);
}

export function logActivity(actor: {id:string;name:string} | null, action: string, module: string, entityType = "", entityId = "", metadata: any = {}) {
  ensureDb();
  db.prepare(`INSERT INTO activity_logs (id,actor_user_id,actor_name,action,module,entity_type,entity_id,metadata_json,created_at) VALUES (?,?,?,?,?,?,?,?,?)`)
    .run(id("log_"), actor?.id || null, actor?.name || "system", action, module, entityType, entityId, JSON.stringify(metadata), nowIso());
}

