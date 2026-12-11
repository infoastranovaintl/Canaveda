import { NextResponse } from "next/server";
import { ensureSchema, get } from "@/lib/cms/db";
import { checkBlobStorage } from "@/lib/cms/storage";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Lightweight deployment diagnostics. Visit /api/health after deploying to see
// whether the expected environment variables are present and whether the
// database is reachable and has its schema.
export async function GET() {
  const hasDatabaseUrl = Boolean(
    process.env.DATABASE_URL ||
      process.env.POSTGRES_URL ||
      process.env.NEON_DATABASE_URL
  );
  const hasBlobToken = Boolean(
    process.env.VERCEL_BLOB_TOKEN || process.env.BLOB_READ_WRITE_TOKEN
  );
  const hasAuthSecret = Boolean(process.env.AUTH_SECRET);
  const blobStorage = await checkBlobStorage();

  let database: "ok" | "unreachable" = "unreachable";
  let error: string | null = null;

  try {
    await ensureSchema();
    await get("SELECT 1");
    database = "ok";
  } catch (e: any) {
    error = String(e?.message || e).slice(0, 400);
  }

  return NextResponse.json(
    {
      ok: hasDatabaseUrl && database === "ok",
      env: { hasDatabaseUrl, hasBlobToken, hasAuthSecret },
      database,
      error,
      blobStorage,
    },
    { status: database === "ok" && blobStorage.status === "ok" ? 200 : 503 }
  );
}
