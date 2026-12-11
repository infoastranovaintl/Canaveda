// Schema module: Neon PostgreSQL only
// Table creation happens lazily on first database access (see db.ts) using the
// idempotent DDL in schema-sql.ts. This module preserves the ensureDb() API for
// existing call sites.

export const runtime = "nodejs";

import { ensureSchema } from "./db";

export function ensureDb(): Promise<void> {
  return ensureSchema();
}
