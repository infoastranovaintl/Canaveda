import "server-only";

import { parseServerEnv } from "@canaveda/config";
import { createDatabase, createTransactionDatabase, type Database } from "@canaveda/database";

const globalDatabase = globalThis as typeof globalThis & {
  __canavedaDatabase?: Database;
};

export function getDb(): Database {
  const env = parseServerEnv();

  if (!env.DATABASE_URL) {
    throw new Error("DATABASE_URL is required before the database can start.");
  }

  if (!globalDatabase.__canavedaDatabase) {
    globalDatabase.__canavedaDatabase = createDatabase(env.DATABASE_URL);
  }

  return globalDatabase.__canavedaDatabase;
}

export function getTransactionDb() {
  const env = parseServerEnv();

  if (!env.DATABASE_URL) {
    throw new Error("DATABASE_URL is required before checkout can start.");
  }

  return createTransactionDatabase(env.DATABASE_URL);
}
