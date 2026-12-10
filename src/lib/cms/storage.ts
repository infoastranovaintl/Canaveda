export const runtime = "nodejs";
import fs from "node:fs";
import path from "node:path";
import { id } from "./db";

const UPLOAD_DIR = path.join(process.cwd(), "data", "uploads");

export function ensureUploadDir() {
  if (!fs.existsSync(UPLOAD_DIR)) fs.mkdirSync(UPLOAD_DIR, { recursive: true });
  return UPLOAD_DIR;
}

export function safeName(name: string) {
  return name.replace(/[^a-zA-Z0-9._-]/g, "-").replace(/-+/g, "-").slice(0, 80) || "file";
}

export async function saveLocalFile(file: File) {
  ensureUploadDir();
  const ext = path.extname(file.name || "").toLowerCase().slice(0, 10);
  const base = safeName(path.basename(file.name || "upload", ext)).slice(0, 40);
  const fileName = `${Date.now()}-${id("")}-${base}${ext}`;
  const full = path.join(UPLOAD_DIR, fileName);
  const buf = Buffer.from(await file.arrayBuffer());
  fs.writeFileSync(full, buf);
  return {
    storage_driver: "local" as const,
    storage_path: fileName,
    url: `/api/media/file/${encodeURIComponent(fileName)}`,
    file_name: fileName,
    file_size: buf.length,
  };
}

export function deleteLocalFile(storagePath: string) {
  if (!storagePath) return;
  const full = path.join(UPLOAD_DIR, path.basename(storagePath));
  if (fs.existsSync(full)) fs.unlinkSync(full);
}

export function getLocalFilePath(storagePath: string) {
  const full = path.join(UPLOAD_DIR, path.basename(storagePath));
  return full;
}

