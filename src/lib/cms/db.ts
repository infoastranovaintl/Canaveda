// Database module: Neon PostgreSQL only
// Uses @neondatabase/serverless + drizzle-orm/neon-http
// NO SQLite, NO DatabaseSync, NO compatibility wrappers
// All operations are async — callers must use await
// Environment: DATABASE_URL must be set (postgresql://...)

// Single drizzle instance initialized at module load
import { drizzle } from "drizzle-orm/neon-http";
import { neon } from "@neondatabase/serverless";

const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) {
  throw new Error(
    "DATABASE_URL environment variable is required. " +
    "Set it to your Neon PostgreSQL connection string: " +
    "postgresql://user:password@db.neon.tech:5432/dbname?sslmode=require"
  );
}

export const db = drizzle(neon(databaseUrl);

// --- Universal async SQL helpers (must be used with await) ---

// Build a prepared statement — returns an object with .get(), .all(), .run()
// This maintains backward compatibility with code using db.prepare(sql).get/.all/.run()
// Internally uses drizzle-orm/neon-http (PostgreSQL), NOT node:sqlite Prepare statements.
// The SQL syntax is adapted for PostgreSQL (e.g., $1 placeholders may be used internally).
export function prepare(sql: string) {
  // Return an object with .get(), .all(), .run() methods
  // The underlying db is the drizzle instance (exported as const db above)
  // Note: drizzle uses .sql.raw() for raw SQL, .bind() for parameter binding
  return {
    get: (...params: any[]) => await db.sql.raw(sql).bind(...params).get(),
    all: (...params: any[]) => await db.sql.raw(sql).bind(...params).all(),
    run: (...params: any[]) => await db.sql.raw(sql).bind(...params).run(),
  };
}

// Execute a SQL statement and return result
export async function run(sql: string, ...params: any[]) {
  return await db.sql.raw(sql).bind(...params).run();
}

// Get a single row
export async function get(sql: string, ...params: any[]) {
  return await db.sql.raw(sql).bind(...params).get();
}

// Get all rows
export async function all(sql: string, ...params: any[]) {
  return await db.sql.raw(sql).bind(...params).all();
}

// --- Convenience: parameterized query via tagged template literals ---
// Usage: const row = await db`SELECT * FROM users WHERE id=${id}`
// The db tagged template returns a drizzle result object

// --- nowIso utility ---
export function nowIso() {
  return new Date().toISOString();
}

// --- id generator ---
export function id(prefix = "") {
  // Use crypto random for better uniqueness
  const { randomBytes } = require("crypto");
  const b = randomBytes(8).toString("hex");
  return `${prefix}${Date.now().toString(36)}${b}`;
}

// --- Password hashing (scrypt) — kept from auth-crypto ---
// These are re-exported for convenience; the scrypt operations use Node.js crypto
export { hashPassword, verifyPassword } from "./auth-crypto";

// --- Token functions ---
export function createSessionToken() {
  const { randomBytes } = require("crypto");
  return randomBytes(32).toString("base64url");
}

export function hashToken(token: string) {
  const { createHash } = require("crypto");
  return createHash("sha256").update(token).digest("hex");
}

// --- Migration placeholder — run once to initialize Neon PostgreSQL ---
// This uses the db instance directly since tables already exist from initial setup.
// For initial table creation from SQLite, run the migration script separately.
export async function verifyConnection() {
  try {
    await get("SELECT 1");
    return true;
  } catch {
    return false;
  }
}