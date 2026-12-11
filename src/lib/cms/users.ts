// Users module: SQLite → Neon PostgreSQL
// Preserves: user CRUD, role-based access, password hashing (scrypt)
// Replaces: node:sqlite DatabaseSync queries
// Keeps: same AdminRole type, same createUser/updateUser patterns

import { db } from "./db";
import { ensureDb } from "./schema";
import { hashPassword, verifyPassword } from "./auth-crypto";

export type AdminRole = "SUPER_ADMIN" | "CONTENT_ADMIN" | "EDITOR";

export async function listUsers() {
  ensureDb();
  return await db`
    SELECT id, name, email, role, is_active, last_login_at, created_at FROM users ORDER BY created_at DESC
  `;
}

export async function createUser(input: { name: string; email: string; password: string; role: AdminRole }) {
  ensureDb();
  if (!input.name?.trim() || !input.email?.trim() || !input.password || input.password.length < 8) throw new Error("Name, email, and password (8+ chars) are required");
  if (!["SUPER_ADMIN", "CONTENT_ADMIN", "EDITOR"].includes(input.role)) throw new Error("Invalid role");

  // Check for existing user (case-insensitive email)
  const exists = await db`SELECT id FROM users WHERE lower(email)=lower(${input.email})`.get();
  if (exists) throw new Error("A user with this email already exists");

  const uid = id("usr_");
  const hashedPassword = hashPassword(input.password);
  const now = nowIso();

  const result = await db`
    INSERT INTO users (id, name, email, password_hash, role, is_active, created_at, updated_at)
    VALUES (${uid}, ${input.name.trim()}, ${input.email.trim().toLowerCase()}, ${hashedPassword}, ${input.role}, 1, ${now}, ${now})
    RETURNING id, name, email, role, is_active
  `;

  return result[0] || null;
}

export async function updateUser(idv: string, patch: any) {
  ensureDb();
  const u = await db`SELECT * FROM users WHERE id=${idv}`.get();
  if (!u) throw new Error("User not found");

  const role = patch.role && ["SUPER_ADMIN", "CONTENT_ADMIN", "EDITOR"].includes(patch.role) ? patch.role : u.role;
  const isActive = patch.is_active === undefined ? u.is_active : (patch.is_active ? 1 : 0);
  const name = String(patch.name ?? u.name);

  // Update password if provided and valid length
  if (patch.password && String(patch.password).length >= 8) {
    // Hash new password
    const hashed = hashPassword(String(patch.password));
    await db`UPDATE users SET password_hash=${hashed}, updated_at=${nowIso()} WHERE id=${idv}`;
  }

  // Update other fields
  const updateData: any = { updated_at: nowIso() };
  if (patch.name !== undefined) updateData.name = String(patch.name ?? u.name);
  if (patch.role) updateData.role = patch.role;
  if (patch.is_active !== undefined) updateData.is_active = patch.is_active ? 1 : 0;

  const result = await db`
    UPDATE users SET
      name = ${updateData.name},
      role = ${updateData.role},
      is_active = ${updateData.is_active},
      updated_at = ${updateData.updated_at}
    WHERE id = ${idv}
    RETURNING id, name, email, role, is_active, last_login_at
  `;

  return result[0] || null;
}