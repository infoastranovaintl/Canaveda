// Database module: Neon PostgreSQL only
// Uses @neondatabase/serverless (HTTP driver)
// Provides a small async compatibility layer on top of Neon so the existing
// drizzle/SQLite-style call sites keep working:
//   await db.get(sql, ...params)
//   await db.all(sql, ...params)
//   await db.run(sql, ...params)
//   (await db.prepare(sql)).get/.all/.run(...params)
//   await db`SELECT ... ${value}`
// SQLite placeholders (`?` and `@name`) are translated to PostgreSQL `$n`.

import { neon } from "@neondatabase/serverless";
import { randomBytes, createHash } from "node:crypto";
import { SCHEMA_STATEMENTS } from "./schema-sql";

// Create the Neon client lazily so that a missing DATABASE_URL does not crash
// module evaluation (e.g. during `next build`) before a query is attempted.
let sqlClientCache: any = null;
function getClient(): any {
  if (sqlClientCache) return sqlClientCache;
  const databaseUrl =
    process.env.DATABASE_URL ||
    process.env.POSTGRES_URL ||
    process.env.NEON_DATABASE_URL;
  if (!databaseUrl) {
    throw new Error(
      "DATABASE_URL environment variable is required. " +
        "Set it to your Neon PostgreSQL connection string: " +
        "postgresql://user:password@db.neon.tech:5432/dbname?sslmode=require"
    );
  }
  sqlClientCache = neon(databaseUrl);
  return sqlClientCache;
}

// Create the CMS tables on first use. Every statement is idempotent, so this is
// safe to run on every cold start (and across concurrent serverless instances).
let schemaPromise: Promise<void> | null = null;

function isIgnorableSchemaError(error: any) {
  const message = String(error?.message || error || "").toLowerCase();
  return (
    message.includes("already exists") ||
    message.includes("duplicate key") ||
    message.includes("duplicated") ||
    message.includes("pg_type_typname_nsp_index")
  );
}

async function runSchemaInit(): Promise<void> {
  const client = getClient();
  for (const statement of SCHEMA_STATEMENTS) {
    try {
      await client(statement);
    } catch (error) {
      // Concurrent cold starts can race on CREATE TABLE IF NOT EXISTS; if the
      // object now exists, the schema is fine. Anything else is a real error.
      if (!isIgnorableSchemaError(error)) throw error;
    }
  }
}

export function ensureSchema(): Promise<void> {
  if (!schemaPromise) {
    schemaPromise = runSchemaInit().catch((error) => {
      // Allow a later request to retry after a transient failure.
      schemaPromise = null;
      throw error;
    });
  }
  return schemaPromise;
}

type Query = { text: string; values: any[] };

function isPlainObject(value: any) {
  return (
    value !== null &&
    typeof value === "object" &&
    !Array.isArray(value) &&
    !(value instanceof Date) &&
    !Buffer.isBuffer(value)
  );
}

function normalizeValue(value: any) {
  return value === undefined ? null : value;
}

// Translate SQLite-style placeholders and syntax to PostgreSQL.
function buildQuery(query: string, args: any[]): Query {
  let params: any[];
  let named: Record<string, any> | null = null;

  if (args.length === 1 && Array.isArray(args[0])) {
    // Caller passed a single array of parameters.
    params = args[0];
  } else if (args.length === 1 && isPlainObject(args[0]) && /@[A-Za-z_][A-Za-z0-9_]*/.test(query)) {
    // Caller passed a single named-parameter object.
    named = args[0];
    params = [];
  } else {
    params = args;
  }

  let text = query;
  let values: any[] = [];

  if (named) {
    text = text.replace(/@([A-Za-z_][A-Za-z0-9_]*)/g, (_match, key: string) => {
      values.push(normalizeValue(named![key]));
      return `$${values.length}`;
    });
  } else {
    let index = 0;
    text = text.replace(/\?/g, () => `$${++index}`);
    values = params.map(normalizeValue);
  }

  // SQLite "INSERT OR IGNORE" → PostgreSQL "ON CONFLICT DO NOTHING".
  if (/\bINSERT\s+OR\s+IGNORE\s+INTO\b/i.test(query)) {
    text = text.replace(/\bINSERT\s+OR\s+IGNORE\s+INTO\b/i, "INSERT INTO");
    text = text.replace(/;\s*$/, "") + " ON CONFLICT DO NOTHING";
  }

  return { text, values };
}

async function execAll(query: string, args: any[]): Promise<any[]> {
  await ensureSchema();
  const { text, values } = buildQuery(query, args);
  const rows = await getClient()(text, values);
  return (rows || []) as any[];
}

async function execGet(query: string, args: any[]): Promise<any> {
  const rows = await execAll(query, args);
  return rows[0] ?? null;
}

async function execRun(query: string, args: any[]): Promise<any> {
  await ensureSchema();
  const { text, values } = buildQuery(query, args);
  const result = await getClient()(text, values, { fullResults: true });
  const rows = Array.isArray(result?.rows) ? result.rows : [];
  return {
    rows,
    changes: rows.length || result?.rowCount || 0,
    rowCount: result?.rowCount ?? rows.length,
  };
}

export type Statement = {
  get(...params: any[]): Promise<any>;
  all(...params: any[]): Promise<any[]>;
  run(...params: any[]): Promise<any>;
};

export function prepare(sql: string): Statement {
  return {
    get: (...params: any[]) => execGet(sql, params),
    all: (...params: any[]) => execAll(sql, params),
    run: (...params: any[]) => execRun(sql, params),
  };
}

export async function run(sql: string, ...params: any[]) {
  return execRun(sql, params);
}

export async function get(sql: string, ...params: any[]) {
  return execGet(sql, params);
}

export async function all(sql: string, ...params: any[]) {
  return execAll(sql, params);
}

// Tagged-template support: const rows = await db`SELECT * FROM users WHERE id=${id}`
// Also supports `.get()` on the returned promise for legacy call sites.
function taggedQuery(strings: TemplateStringsArray, ...values: any[]): any {
  const promise = (async () => {
    await ensureSchema();
    const rows = await getClient()(strings, ...values.map(normalizeValue));
    return (rows || []) as any[];
  })();

  const result: any = promise;
  result.get = async () => (await promise)[0] ?? null;
  result.all = () => promise;
  result.run = async () => {
    const rows = await promise;
    return { rows, changes: rows.length };
  };
  return result;
}

type Db = typeof taggedQuery & {
  get: typeof get;
  all: typeof all;
  run: typeof run;
  prepare: typeof prepare;
  query: (sql: string, params?: any[]) => Promise<any[]>;
};

export const db = taggedQuery as Db;
db.get = get;
db.all = all;
db.run = run;
db.prepare = prepare;
db.query = (sql: string, params: any[] = []) => execAll(sql, params);

// --- nowIso utility ---
export function nowIso() {
  return new Date().toISOString();
}

// --- id generator ---
export function id(prefix = "") {
  const b = randomBytes(8).toString("hex");
  return `${prefix}${Date.now().toString(36)}${b}`;
}

// --- Password hashing (scrypt) — kept from auth-crypto ---
export { hashPassword, verifyPassword } from "./auth-crypto";

// --- Token functions ---
export function createSessionToken() {
  return randomBytes(32).toString("base64url");
}

export function hashToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

// --- Connection check ---
export async function verifyConnection() {
  try {
    await getClient()("SELECT 1");
    return true;
  } catch {
    return false;
  }
}
