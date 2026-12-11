// Media module: Neon PostgreSQL + Vercel Blob
// Preserves: all media CRUD operations, usages, stats, metadata
// Replaces: node:sqlite DatabaseSync, node:fs file I/O, local upload paths
// Keeps: same MediaRow type, same API contracts, same return structures
// Import: import { db, id, nowIso } from "@/lib/cms/db"
// Import: import { uploadFile, deleteFile } from "@/lib/cms/storage"

// Allowed file types
const ALLOWED = new Map([
  ["image/jpeg", [".jpg", ".jpeg"]],
  ["image/png", [".png"]],
  ["image/webp", [".webp"]],
  ["image/avif", [".avif"]],
]);
const MAX_BYTES = 8 * 1024 * 1024; // 8MB

export type MediaRow = {
  id: string;
  title: string;
  alt_text: string;
  description: string;
  category: string;
  tags: string;
  file_name: string;
  original_name: string;
  mime_type: string;
  file_size: number;
  width: number | null;
  height: number | null;
  storage_driver: string;
  storage_path: string;
  url: string;
  uploaded_by: string | null;
  created_at: string;
  updated_at: string;
};

// List media with filters (async)
export async function listMedia(filters: { q?: string; category?: string; type?: string; limit?: number; offset?: number } = {}) {
  const { all } = await import("./db");
  const where: string[] = [];
  const args: any[] = [];

  if (filters.q) {
    where.push("(lower(title) LIKE ? OR lower(alt_text) LIKE ? OR lower(original_name) LIKE ? OR lower(tags) LIKE ?)");
    const q = `%filters.q.toLowerCase()%`;
    args.push(q, q, q, q);
  }
  if (filters.category) {
    where.push("category=?");
    args.push(filters.category);
  }
  if (filters.type) {
    where.push("mime_type LIKE ?");
    args.push(`${filters.type}%`);
  }

  const sql = `SELECT m.*, (SELECT COUNT(*) FROM media_usages mu WHERE mu.media_id=m.id) as usage_count FROM media m ${where.length ? `WHERE ${where.join(" AND ")}` : ""} ORDER BY created_at DESC LIMIT ? OFFSET ?`;
  args.push(filters.limit ?? 100, filters.offset ?? 0);

  return await all(sql, ...args) as MediaRow[];
}

// Get single media by ID
export async function getMedia(idv: string) {
  const { get } = await import("./db");
  return await get(`SELECT m.*, (SELECT COUNT(*) FROM media_usages mu WHERE mu.media_id=m.id) as usage_count FROM media m WHERE m.id=${idv}`);
}

// Create media from File (upload + DB record)
export async function createMediaFromFile(file: File, meta: { title?: string; alt_text?: string; description?: string; category?: string; tags?: string[]; uploaded_by?: string }) {
  const { saveFileToBlob, deleteFileFromBlob } = await import("./storage");
  const mime = (file.type || "").toLowerCase();
  const ext = (file.name.match(/\.[^.]+$/)?.[0] || "").toLowerCase();

  // Validate file type
  if (!ALLOWED.has(mime)) throw new Error(`Unsupported file type: ${mime || ext}`);
  if (!ALLOWED.get(mime)!.includes(ext) && !(mime === "image/jpeg" && ext === ".jpg")) throw new Error("File extension does not match type");

  // Validate file size
  if (file.size <= 0 || file.size > MAX_BYTES) throw new Error("File size must be between 1 byte and 8MB");

  // Basic signature sniff
  const buf = Buffer.from(await file.arrayBuffer());
  if (!looksLikeImage(buf, mime)) throw new Error("Uploaded file content is not a supported image");

  // Save to Vercel Blob
  const result = await saveFileToBlob(file);

  const mediaId = id("med_");
  const tagsJson = JSON.stringify(meta.tags || []);

  // Insert into PostgreSQL
  await db.run(
    `INSERT INTO media (id, title, alt_text, description, category, tags, file_name, original_name, mime_type, file_size, width, height, storage_driver, storage_path, url, uploaded_by, created_at, updated_at) VALUES (@id, @title, @alt_text, @description, @category, @tags, @file_name, @original_name, @mime_type, @file_size, @width, @height, @storage_driver, @storage_path, @url, @uploaded_by, @created_at, @updated_at)`,
    {
      id: mediaId,
      title: meta.title || file.name.replace(/\.[^.]+$/, ""),
      alt_text: meta.alt_text || "",
      description: meta.description || "",
      category: meta.category || "general",
      tags: tagsJson,
      file_name: result.file_name || file.name,
      original_name: file.name,
      mime_type: mime,
      file_size: result.file_size || file.size,
      width: null,
      height: null,
      storage_driver: "vercel-blob",
      storage_path: result.pathname || "",
      url: result.url || "",
      uploaded_by: meta.uploaded_by || null,
      created_at: nowIso(),
      updated_at: nowIso(),
    }
  );

  return getMedia(mediaId);
}

// Helper: check if buffer looks like an image
function looksLikeImage(buf: Buffer, mime: string) {
  if (buf.length < 4) return false;
  if (mime === "image/jpeg") return buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
  if (mime === "image/png") return buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47;
  if (mime === "image/webp") return buf.toString("ascii", 0, 4) === "RIFF" && buf.toString("ascii", 8, 12) === "WEBP";
  if (mime === "image/avif") return buf.toString("ascii", 4, 8) === "ftyp";
  return false;
}

// Replace media file (update both blob and DB)
export async function replaceMediaFile(mediaId: string, file: File, actorId?: string) {
  const { getMedia } = await import("./db");
  const existing = await getMedia(mediaId);
  if (!existing) throw new Error("Media not found");

  const { saveFileToBlob, deleteFileFromBlob } = await import("./storage");
  const mime = (file.type || "").toLowerCase();
  const ext = (file.name.match(/\.[^.]+$/)?.[0] || "").toLowerCase();
  if (!ALLOWED.has(mime)) throw new Error(`Unsupported file type: ${mime || ext}`);
  if (file.size <= 0 || file.size > MAX_BYTES) throw new Error("File size must be between 1 byte and 8MB");

  const buf = Buffer.from(await file.arrayBuffer());
  if (!looksLikeImage(buf, mime)) throw new Error("Uploaded file content is not a supported image");

  // Save new file to Vercel Blob first
  const saved = await saveFileToBlob(file);

  // Delete old file from Vercel Blob
  if (existing.storage_driver === "vercel-blob" && existing.storage_path) {
    await deleteFileFromBlob(existing.storage_path);
  }

  // Update media record in PostgreSQL
  await db.run(
    `UPDATE media SET file_name=?, original_name=?, mime_type=?, file_size=?, storage_driver=?, storage_path=?, url=?, updated_at=? WHERE id=?`,
    saved.file_name, file.name, mime, saved.file_size, saved.pathname || "vercel-blob", saved.url || "", nowIso(), mediaId
  );

  return getMedia(mediaId);
}

// Update media metadata (title, alt_text, etc.)
export async function updateMediaMeta(mediaId: string, patch: Partial<{ title: string; alt_text: string; description: string; category: string; tags: string[] }>) {
  const { getMedia, run } = await import("./db");
  const existing = await getMedia(mediaId);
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

  await run(
    `UPDATE media SET title=@title, alt_text=@alt_text, description=@description, category=@category, tags=@tags, updated_at=@updated_at WHERE id=@id`,
    next as any
  );

  return getMedia(mediaId);
}

// Delete media (from DB and storage)
export async function deleteMedia(mediaId: string) {
  const { getMedia, run } = await import("./db");
  const existing = await getMedia(mediaId);
  if (!existing) throw new Error("Media not found");

  // Check usages
  const { all } = await import("./db");
  const usage = (await all(`SELECT COUNT(*) as c FROM media_usages WHERE media_id=${mediaId}`))[0]?.c as number;
  if (usage > 0) throw new Error(`Cannot delete image: it is currently used in ${usage} place(s). Reassign or remove usages first.`);

  // Delete from storage (Vercel Blob)
  if (existing.storage_driver === "vercel-blob" && existing.storage_path) {
    await deleteFileFromBlob(existing.storage_path);
  }

  // Delete from PostgreSQL
  await run(`DELETE FROM media WHERE id=${mediaId}`);

  return { ok: true };
}

// Attach media usage (entity relationship)
export async function attachMediaUsage(mediaId: string, entityType: string, entityId: string, field: string) {
  const { run } = await import("./db");
  await run(
    `INSERT OR IGNORE INTO media_usages (id, media_id, entity_type, entity_id, field, created_at) VALUES (?, ?, ?, ?, ?, nowIso())`,
    id("mus_"), mediaId, entityType, entityId, field
  );
}

// Sync entity media usages (replaces original syncEntityMediaUsages)
export async function syncEntityMediaUsages(entityType: string, entityId: string, fieldToMediaId: Record<string, string | null | undefined>) {
  const { run } = await import("./db");
  const txFields = Object.keys(fieldToMediaId);
  // remove old for these fields
  for (const field of txFields) {
    await run(`DELETE FROM media_usages WHERE entity_type=${entityType} AND entity_id=${entityId} AND field=${field}`);
  }
  // insert new
  for (const field of txFields) {
    const mediaId = fieldToMediaId[field];
    if (mediaId) {
      await run(
        `INSERT OR IGNORE INTO media_usages (id, media_id, entity_type, entity_id, field, created_at) VALUES (?, ?, ?, ?, ?, nowIso())`,
        id("mus_"), mediaId, entityType, entityId, field, nowIso()
      );
    }
  }
}

// Media stats
export async function mediaStats() {
  const { all } = await import("./db");
  const total = (await all(`SELECT COUNT(*) as c FROM media`))[0]?.c as number;
  const bytes = (await all(`SELECT COALESCE(SUM(file_size),0) as s FROM media`))[0]?.s as number;
  const byType = await all(`SELECT mime_type, COUNT(*) as count FROM media GROUP BY mime_type`);
  const recent = await all(`SELECT * FROM media ORDER BY created_at DESC LIMIT 8`);
  return { total: total || 0, bytes: bytes || 0, byType, recent };
}