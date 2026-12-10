export const runtime = "nodejs";
import { db, nowIso, id } from "./db";
import { ensureDb } from "./schema";
import { saveLocalFile, deleteLocalFile } from "./storage";

const ALLOWED = new Map([
  ["image/jpeg", [".jpg", ".jpeg"]],
  ["image/png", [".png"]],
  ["image/webp", [".webp"]],
  ["image/avif", [".avif"]],
]);
const MAX_BYTES = 8 * 1024 * 1024;

export type MediaRow = {
  id:string; title:string; alt_text:string; description:string; category:string; tags:string; file_name:string; original_name:string; mime_type:string; file_size:number; width:number|null; height:number|null; storage_driver:string; storage_path:string; url:string; uploaded_by:string|null; created_at:string; updated_at:string;
};

export function listMedia(opts: {q?:string; category?:string; type?:string; limit?:number; offset?:number} = {}) {
  ensureDb();
  const where: string[] = [];
  const args: any[] = [];
  if (opts.q) { where.push("(lower(title) LIKE ? OR lower(alt_text) LIKE ? OR lower(original_name) LIKE ? OR lower(tags) LIKE ?)"); const q=`%${opts.q.toLowerCase()}%`; args.push(q,q,q,q); }
  if (opts.category) { where.push("category=?"); args.push(opts.category); }
  if (opts.type) { where.push("mime_type LIKE ?"); args.push(`${opts.type}%`); }
  const sql = `SELECT m.*, (SELECT COUNT(*) FROM media_usages mu WHERE mu.media_id=m.id) as usage_count FROM media m ${where.length?`WHERE ${where.join(" AND ")}`:""} ORDER BY created_at DESC LIMIT ? OFFSET ?`;
  args.push(opts.limit ?? 100, opts.offset ?? 0);
  return db.prepare(sql).all(...args) as any[];
}

export function getMedia(idv: string) { ensureDb(); return db.prepare(`SELECT m.*, (SELECT COUNT(*) FROM media_usages mu WHERE mu.media_id=m.id) as usage_count FROM media m WHERE m.id=?`).get(idv) as any; }

export function getMediaUsage(mediaId: string) {
  ensureDb();
  return db.prepare(`SELECT * FROM media_usages WHERE media_id=? ORDER BY created_at DESC`).all(mediaId) as any[];
}

export async function createMediaFromFile(file: File, meta: {title?:string;alt_text?:string;description?:string;category?:string;tags?:string[];uploaded_by?:string}) {
  ensureDb();
  const mime = (file.type || "").toLowerCase();
  const ext = (file.name.match(/\.[^.]+$/)?.[0] || "").toLowerCase();
  if (!ALLOWED.has(mime)) throw new Error(`Unsupported file type: ${mime || ext}`);
  if (!ALLOWED.get(mime)!.includes(ext) && !(mime === "image/jpeg" && ext === ".jpg")) throw new Error("File extension does not match type");
  if (file.size <= 0 || file.size > MAX_BYTES) throw new Error("File size must be between 1 byte and 8MB");
  // basic signature sniff
  const buf = Buffer.from(await file.arrayBuffer());
  if (!looksLikeImage(buf, mime)) throw new Error("Uploaded file content is not a supported image");
  // recreate File-like save by using buffer path
  const { storage_driver, storage_path, url, file_name, file_size } = await saveBufferAsFile(buf, file.name);
  const row = {
    id: id("med_"),
    title: meta.title || file.name.replace(/\.[^.]+$/, ""),
    alt_text: meta.alt_text || "",
    description: meta.description || "",
    category: meta.category || "general",
    tags: JSON.stringify(meta.tags || []),
    file_name,
    original_name: file.name,
    mime_type: mime,
    file_size,
    width: null as number | null,
    height: null as number | null,
    storage_driver,
    storage_path,
    url,
    uploaded_by: meta.uploaded_by || null,
    created_at: nowIso(),
    updated_at: nowIso(),
  };
  db.prepare(`INSERT INTO media (id,title,alt_text,description,category,tags,file_name,original_name,mime_type,file_size,width,height,storage_driver,storage_path,url,uploaded_by,created_at,updated_at)
  VALUES (@id,@title,@alt_text,@description,@category,@tags,@file_name,@original_name,@mime_type,@file_size,@width,@height,@storage_driver,@storage_path,@url,@uploaded_by,@created_at,@updated_at)`).run(row as any);
  return getMedia(row.id);
}

import fs from "node:fs";
import path from "node:path";
import { ensureUploadDir, safeName } from "./storage";
async function saveBufferAsFile(buf: Buffer, originalName: string) {
  ensureUploadDir();
  const ext = path.extname(originalName || "").toLowerCase().slice(0, 10) || ".bin";
  const base = safeName(path.basename(originalName || "upload", ext)).slice(0, 40);
  const fileName = `${Date.now()}-${id("")}-${base}${ext}`;
  const full = path.join(process.cwd(), "data", "uploads", fileName);
  fs.writeFileSync(full, buf);
  return { storage_driver: "local", storage_path: fileName, url: `/api/media/file/${encodeURIComponent(fileName)}`, file_name: fileName, file_size: buf.length };
}

function looksLikeImage(buf: Buffer, mime: string) {
  if (buf.length < 4) return false;
  if (mime === "image/jpeg") return buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
  if (mime === "image/png") return buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47;
  if (mime === "image/webp") return buf.toString("ascii", 0, 4) === "RIFF" && buf.toString("ascii", 8, 12) === "WEBP";
  if (mime === "image/avif") return buf.toString("ascii", 4, 8) === "ftyp";
  return false;
}

export async function replaceMediaFile(mediaId: string, file: File, actorId?: string) {
  ensureDb();
  const existing = getMedia(mediaId);
  if (!existing) throw new Error("Media not found");
  const mime = (file.type || "").toLowerCase();
  const ext = (file.name.match(/\.[^.]+$/)?.[0] || "").toLowerCase();
  if (!ALLOWED.has(mime)) throw new Error(`Unsupported file type: ${mime || ext}`);
  if (file.size <= 0 || file.size > MAX_BYTES) throw new Error("File size must be between 1 byte and 8MB");
  const buf = Buffer.from(await file.arrayBuffer());
  if (!looksLikeImage(buf, mime)) throw new Error("Uploaded file content is not a supported image");
  // Save new file first
  const saved = await saveBufferAsFile(buf, file.name);
  // delete old local file only if local and different
  if (existing.storage_driver === "local" && existing.storage_path && existing.storage_path !== saved.storage_path) {
    deleteLocalFile(existing.storage_path);
  }
  db.prepare(`UPDATE media SET file_name=?, original_name=?, mime_type=?, file_size=?, storage_driver=?, storage_path=?, url=?, updated_at=? WHERE id=?`)
    .run(saved.file_name, file.name, mime, saved.file_size, saved.storage_driver, saved.storage_path, saved.url, nowIso(), mediaId);
  return getMedia(mediaId);
}

export function updateMediaMeta(mediaId: string, patch: Partial<{title:string;alt_text:string;description:string;category:string;tags:string[]}>) {
  ensureDb();
  const existing = getMedia(mediaId);
  if (!existing) throw new Error("Media not found");
  const next = {
    title: patch.title ?? existing.title,
    alt_text: patch.alt_text ?? existing.alt_text,
    description: patch.description ?? existing.description,
    category: patch.category ?? existing.category,
    tags: JSON.stringify(patch.tags ?? JSON.parse(existing.tags || "[]")),
    updated_at: nowIso(),
    id: mediaId,
  };
  db.prepare(`UPDATE media SET title=@title, alt_text=@alt_text, description=@description, category=@category, tags=@tags, updated_at=@updated_at WHERE id=@id`).run(next as any);
  return getMedia(mediaId);
}

export function deleteMedia(mediaId: string) {
  ensureDb();
  const existing = getMedia(mediaId);
  if (!existing) throw new Error("Media not found");
  const usage = (db.prepare(`SELECT COUNT(*) as c FROM media_usages WHERE media_id=?`).get(mediaId) as any).c as number;
  if (usage > 0) throw new Error(`Cannot delete image: it is currently used in ${usage} place(s). Reassign or remove usages first.`);
  if (existing.storage_driver === "local" && existing.storage_path) deleteLocalFile(existing.storage_path);
  db.prepare(`DELETE FROM media WHERE id=?`).run(mediaId);
  return { ok: true };
}

export function attachMediaUsage(mediaId: string, entityType: string, entityId: string, field: string) {
  ensureDb();
  db.prepare(`INSERT OR IGNORE INTO media_usages (id,media_id,entity_type,entity_id,field,created_at) VALUES (?,?,?,?,?,?)`)
    .run(id("mus_"), mediaId, entityType, entityId, field, nowIso());
}

export function syncEntityMediaUsages(entityType: string, entityId: string, fieldToMediaId: Record<string, string | null | undefined>) {
  ensureDb();
  const txFields = Object.keys(fieldToMediaId);
  // remove old for these fields
  const del = db.prepare(`DELETE FROM media_usages WHERE entity_type=? AND entity_id=? AND field=?`);
  const ins = db.prepare(`INSERT OR IGNORE INTO media_usages (id,media_id,entity_type,entity_id,field,created_at) VALUES (?,?,?,?,?,?)`);
  for (const field of txFields) {
    del.run(entityType, entityId, field);
    const mediaId = fieldToMediaId[field];
    if (mediaId) ins.run(id("mus_"), mediaId, entityType, entityId, field, nowIso());
  }
}

export function mediaStats() {
  ensureDb();
  const total = (db.prepare(`SELECT COUNT(*) as c FROM media`).get() as any).c;
  const bytes = (db.prepare(`SELECT COALESCE(SUM(file_size),0) as s FROM media`).get() as any).s;
  const byType = db.prepare(`SELECT mime_type, COUNT(*) as count FROM media GROUP BY mime_type`).all() as any[];
  const recent = db.prepare(`SELECT * FROM media ORDER BY created_at DESC LIMIT 8`).all() as any[];
  return { total, bytes, byType, recent };
}

