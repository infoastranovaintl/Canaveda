import { db, nowIso, id } from "./db";
import { ensureDb } from "./schema";
import { hashPassword } from "./auth-crypto";

export type AdminRole = "SUPER_ADMIN" | "CONTENT_ADMIN" | "EDITOR";

export function listUsers() {
  ensureDb();
  return db.prepare(`SELECT id,name,email,role,is_active,last_login_at,created_at FROM users ORDER BY created_at DESC`).all() as any[];
}

export function createUser(input: { name:string; email:string; password:string; role:AdminRole }) {
  ensureDb();
  if (!input.name?.trim() || !input.email?.trim() || !input.password || input.password.length < 8) throw new Error("Name, email, and password (8+ chars) are required");
  if (!["SUPER_ADMIN","CONTENT_ADMIN","EDITOR"].includes(input.role)) throw new Error("Invalid role");
  const exists = db.prepare(`SELECT id FROM users WHERE lower(email)=lower(?)`).get(input.email);
  if (exists) throw new Error("A user with this email already exists");
  const uid = id("usr_");
  db.prepare(`INSERT INTO users (id,name,email,password_hash,role,is_active,created_at,updated_at) VALUES (?,?,?,?,?,?,?,?)`)
    .run(uid, input.name.trim(), input.email.trim().toLowerCase(), hashPassword(input.password), input.role, 1, nowIso(), nowIso());
  return db.prepare(`SELECT id,name,email,role,is_active FROM users WHERE id=?`).get(uid);
}

export function updateUser(idv:string, patch: any) {
  ensureDb();
  const u = db.prepare(`SELECT * FROM users WHERE id=?`).get(idv) as any;
  if (!u) throw new Error("User not found");
  const role = patch.role && ["SUPER_ADMIN","CONTENT_ADMIN","EDITOR"].includes(patch.role) ? patch.role : u.role;
  const isActive = patch.is_active === undefined ? u.is_active : (patch.is_active ? 1 : 0);
  const name = String(patch.name ?? u.name);
  db.prepare(`UPDATE users SET name=?, role=?, is_active=?, updated_at=? WHERE id=?`).run(name, role, isActive, nowIso(), idv);
  if (patch.password && String(patch.password).length >= 8) db.prepare(`UPDATE users SET password_hash=? WHERE id=?`).run(hashPassword(String(patch.password)), idv);
  return db.prepare(`SELECT id,name,email,role,is_active,last_login_at FROM users WHERE id=?`).get(idv);
}
