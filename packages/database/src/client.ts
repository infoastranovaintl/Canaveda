import { drizzle } from "drizzle-orm/node-postgres";
import { Pool, type PoolConfig } from "pg";

/**
 * Hosted Postgres providers (Neon included) require TLS, while a local development
 * server usually does not. Hosts on loopback are treated as local; append
 * `sslmode=disable` to the URL to opt any other host out of TLS.
 */
function isLocalConnection(connectionString: string): boolean {
  if (/[?&]sslmode=disable(?:&|$)/.test(connectionString)) {
    return true;
  }

  try {
    const hostname = new URL(connectionString).hostname.replace(/^\[|\]$/g, "");
    return hostname === "localhost" || hostname === "127.0.0.1" || hostname === "::1";
  } catch {
    return false;
  }
}

function poolConfig(connectionString: string, max: number): PoolConfig {
  return {
    connectionString,
    max,
    ...(isLocalConnection(connectionString) ? {} : { ssl: { rejectUnauthorized: false } }),
  };
}

/**
 * Creates a PostgreSQL Drizzle client. The same driver works against a local
 * PostgreSQL server and against a hosted provider such as Neon.
 */
export function createDatabase(connectionString: string) {
  if (!connectionString) {
    throw new Error("A database connection string is required to create a database client.");
  }

  return drizzle({ client: new Pool(poolConfig(connectionString, 10)) });
}

export type Database = ReturnType<typeof createDatabase>;

/**
 * Interactive transaction client for checkout only. A dedicated single-connection
 * pool is used so it can be closed after the transaction without affecting the
 * shared application pool.
 */
export function createTransactionDatabase(connectionString: string) {
  if (!connectionString) {
    throw new Error("A database connection string is required to start a transaction.");
  }

  const pool = new Pool(poolConfig(connectionString, 1));

  return {
    db: drizzle({ client: pool }),
    close: () => pool.end(),
  };
}
