export const runtime = "nodejs";
import { NextRequest, NextResponse } from "next/server";
import { bootstrapCms } from "@/lib/cms/bootstrap";
import { getLocalFilePath } from "@/lib/cms/storage";
import fs from "node:fs";
import path from "node:path";

export async function GET(_: NextRequest, { params }: { params: Promise<{ name: string }> }) {
  bootstrapCms();
  const { name } = await params;
  const safe = path.basename(name);
  const full = getLocalFilePath(safe);
  if (!fs.existsSync(full)) return new NextResponse("Not found", { status: 404 });
  const buf = fs.readFileSync(full);
  const ext = path.extname(safe).toLowerCase();
  const type = ext === ".png" ? "image/png" : ext === ".webp" ? "image/webp" : ext === ".avif" ? "image/avif" : "image/jpeg";
  return new NextResponse(buf, { headers: { "Content-Type": type, "Cache-Control": "public, max-age=31536000, immutable" } });
}

