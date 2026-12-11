// Schema module: Neon PostgreSQL only
// Table creation is handled by migration scripts, not runtime initialization.
// This module preserves the ensureDb() API for compatibility but is a no-op
// since tables are created during initial setup via migration scripts.

export const runtime = "nodejs";

let inited = false;
export function ensureDb() {
  // No-op: tables are created by migration scripts during initial setup.
  // Previously this used db.exec() (SQLite syntax), which is not compatible
  // with drizzle-orm/neon-http PostgreSQL driver.
  if (inited) return;
  inited = true;
}