export const runtime = "nodejs";
import { createRequire } from "node:module";
import fs from "node:fs";
import path from "node:path";

type DatabaseSync = {
  exec(sql: string): void;
  prepare(sql: string): { run(...params: any[]): any; get(...params: any[]): any; all(...params: any[]): any[] };
};

const require = createRequire(import.meta.url);

const dataDir = path.join(process.cwd(), "data");
if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });
const dbPath = path.join(dataDir, "canaveda.db");

declare global {
  var __canavedaDb: DatabaseSync | undefined;
}

function createDb(): DatabaseSync {
  const { DatabaseSync } = require("node:sqlite") as { DatabaseSync: new (path: string) => DatabaseSync };
  const db = new DatabaseSync(dbPath);
  db.exec("PRAGMA journal_mode = WAL;");
  db.exec("PRAGMA foreign_keys = ON;");
  return db;
}

export const db: DatabaseSync = global.__canavedaDb ?? createDb();
if (process.env.NODE_ENV !== "production") global.__canavedaDb = db;

// node:sqlite returns rows with a null prototype, which React refuses to pass
// from server components to client components. Normalise every row here.
function plainRow(row: any) {
  if (!row || typeof row !== "object" || Array.isArray(row)) return row;
  return { ...row };
}

const rawPrepare = db.prepare.bind(db);
db.prepare = ((sql: string) => {
  const statement = rawPrepare(sql);
  const rawAll = statement.all.bind(statement);
  const rawGet = statement.get.bind(statement);
  statement.all = (...params: any[]) => rawAll(...params).map(plainRow);
  statement.get = (...params: any[]) => plainRow(rawGet(...params));
  return statement;
}) as typeof db.prepare;

export function nowIso() { return new Date().toISOString(); }

export function id(prefix = "") {
  const r = Math.random().toString(36).slice(2, 10);
  return `${prefix}${Date.now().toString(36)}${r}`;
}

