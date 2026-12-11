// Auth module: Neon PostgreSQL only
// Preserves: session management, role-based authorization, cookie behavior
// Replaces: node:sqlite DatabaseSync session queries
// Keeps: same Cookie name, same SESSION_DAYS, same role hierarchy

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { db, nowIso, id } from "./db";
import { hashToken, createSessionToken, hashPassword, verifyPassword } from "./auth-crypto";

export type Role = "SUPER_ADMIN" | "CONTENT_ADMIN" | "EDITOR";
export type AdminUser = { id: string; name: string; email: string; role: Role; is_active: number; last_login_at: string | null };

const COOKIE = "canaveda_admin_session";
const SESSION_DAYS = 7;

// Role-based permissions (same as original)
export function roleCan(role: Role, action: string) {
  const all = new Set([
    "dashboard", "media", "pages", "products", "categories", "fibers",
    "technologies", "applications", "research", "news", "team",
    "partnerships", "contacts", "menus", "seo", "settings", "users",
    "activity-logs"
  ]);
  if (role === "SUPER_ADMIN") return all.has(action) || true;
  if (role === "CONTENT_ADMIN") return ![ "users" ].includes(action);
  if (role === "EDITOR") return [
    "dashboard", "media", "pages", "products", "fibers", "technologies",
    "applications", "research", "news", "team", "contacts", "partnerships"
  ].includes(action);
  return false;
}

// Get session from cookies + DB
export async function getSession() {
  const store = await cookies();
  const token = store.get(COOKIE)?.value;
  if (!token) return null;

  const tokenHash = hashToken(token);
  const row = await db.get(
    `SELECT s.id as session_id, s.expires_at, u.id, u.name, u.email, u.role, u.is_active, u.last_login_at
     FROM sessions s JOIN users u ON u.id = s.user_id
     WHERE s.token_hash = ? AND s.revoked_at IS NULL`,
    tokenHash
  );

  if (!row) return null;
  if (row.is_active === false || Number(row.is_active) === 0) return null;
  if (new Date(row.expires_at).getTime() < Date.now()) return null;

  return {
    sessionId: row.session_id as string,
    user: {
      id: row.id,
      name: row.name,
      email: row.email,
      role: row.role,
      is_active: row.is_active,
      last_login_at: row.last_login_at
    } as AdminUser
  };
}

// Require admin session (client-side redirect)
export async function requireAdmin(action = "dashboard") {
  const session = await getSession();
  if (!session) redirect("/admin/login");
  if (!roleCan(session.user.role, action)) redirect("/admin?error=forbidden");
  return session;
}

// Require admin check (API route, returns error object)
export async function requireAdminApi(action = "dashboard") {
  const session = await getSession();
  if (!session) return { error: "Unauthorized", status: 401 as const, session: null };
  if (!roleCan(session.user.role, action)) return { error: "Forbidden", status: 403 as const, session: null };
  return { error: null, status: 200 as const, session };
}

// Create a new session token
export async function createUserSession(userId: string, ip?: string, ua?: string) {
  const token = createSessionToken();
  const tokenHash = hashToken(token);
  const expires = new Date(Date.now() + SESSION_DAYS * 86400000).toISOString();

  // Insert session into PostgreSQL
  await db.run(
    `INSERT INTO sessions (id, user_id, token_hash, expires_at, created_at, ip, user_agent) VALUES (?, ?, ?, ?, ?, ?, ?)`,
    id("sess_"), userId, tokenHash, expires, nowIso(), ip || null, ua || null
  );

  // Update last login
  await db.run(`UPDATE users SET last_login_at=? WHERE id=?`, nowIso(), userId);

  return { token, expires };
}

// Set session cookie (sameSite, secure, httpOnly)
export async function setSessionCookie(token: string, expires: string) {
  const store = await cookies();
  store.set(COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires: new Date(expires)
  });
}

// Clear session cookie
export async function clearSessionCookie() {
  const store = await cookies();
  const token = store.get(COOKIE)?.value;
  if (token) {
    await db.run(
      `UPDATE sessions SET revoked_at=? WHERE token_hash=? AND revoked_at IS NULL`,
      nowIso(), hashToken(token)
    );
  }
  store.set(COOKIE, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires: new Date(0)
  });
}

// Authenticate user (email + password)
export async function authenticate(email: string, password: string) {
  const user = await db.get(`SELECT * FROM users WHERE lower(email)=lower(?)`, email);
  if (!user || user.is_active === false || Number(user.is_active) === 0) return null;
  if (!verifyPassword(password, user.password_hash)) return null;
  return user as any;
}

// Ensure seed admin (PostgreSQL version)
export async function ensureSeedAdmin() {
  // Check if any users exist
  const existing = await db.get(`SELECT COUNT(*) as c FROM users`);
  if ((existing?.c as number) > 0) return;

  const email = process.env.ADMIN_SEED_EMAIL;
  const password = process.env.ADMIN_SEED_PASSWORD;
  const name = process.env.ADMIN_SEED_NAME;
  if (!email || !password || !name) {
    throw new Error("ADMIN_SEED_EMAIL, ADMIN_SEED_PASSWORD and ADMIN_SEED_NAME are required.");
  }
  const hashed = hashPassword(password);

  await db.run(
    `INSERT INTO users (id, name, email, password_hash, role, is_active, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    id("usr_"), name, email.toLowerCase(), hashed, "SUPER_ADMIN", 1, nowIso(), nowIso()
  );
  console.log(`[canaveda] Seeded admin: ${email} (change password after first login)`);
}

// Log activity (PostgreSQL)
export async function logActivity(actor: { id: string; name: string } | null, action: string, module: string, entityType = "", entityId = "", metadata: any = {}) {
  const actorId = actor?.id || null;
  const actorName = actor?.name || "system";
  await db.run(
    `INSERT INTO activity_logs (id, actor_user_id, actor_name, action, module, entity_type, entity_id, metadata_json, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    id("log_"), actorId, actorName, action, module, entityType, entityId, JSON.stringify(metadata), nowIso()
  );
}