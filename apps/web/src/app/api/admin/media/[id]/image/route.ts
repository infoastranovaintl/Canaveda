import { media } from "@canaveda/database";
import { mediaIdSchema } from "@canaveda/validation";
import { get } from "@vercel/blob";
import { eq } from "drizzle-orm";
import { readFile } from "node:fs/promises";
import path from "node:path";

import { getAuthorizedSession } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { blobTokenFor, localPublicMediaFile } from "@/lib/media";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    await getAuthorizedSession("media:read");
  } catch {
    return new Response("Unauthorized", { status: 401 });
  }

  const { id } = await params;
  const parsed = mediaIdSchema.safeParse(id);

  if (!parsed.success) {
    return new Response("Not found", { status: 404 });
  }

  const [record] = await getDb().select().from(media).where(eq(media.id, parsed.data)).limit(1);

  if (!record || record.status !== "ready") {
    return new Response("Not found", { status: 404 });
  }

  const headers = {
    "Cache-Control": "private, max-age=60",
    "Content-Disposition": "inline",
    "Content-Type": record.mimeType,
    "X-Content-Type-Options": "nosniff",
  };

  // Seeded catalogue imagery lives in the app's public folder until it is moved
  // to Blob storage. Serve it directly so admin previews keep working locally.
  const localFile = localPublicMediaFile(record.pathname);

  if (localFile) {
    try {
      const file = await readFile(path.join(process.cwd(), "public", localFile));

      return new Response(new Uint8Array(file), {
        headers: { ...headers, "Content-Length": String(file.byteLength) },
      });
    } catch {
      return new Response("Not found", { status: 404 });
    }
  }

  try {
    const blob = await get(record.pathname, {
      access: record.visibility,
      token: blobTokenFor(record.visibility),
    });

    if (!blob || blob.statusCode !== 200) {
      return new Response("Not found", { status: 404 });
    }

    return new Response(blob.stream, {
      headers: { ...headers, "Content-Length": String(blob.blob.size) },
    });
  } catch {
    return new Response("Not found", { status: 404 });
  }
}
