// Repository module: Neon PostgreSQL only
// All db operations are async — callers must use await.
// Preserves: all CRUD operations for pages, products, technologies, fibers, applications, news, team
// Replaces: node:sqlite DatabaseSync queries via db.prepare()
// Keeps: same SQL query patterns, same return structures (adapted for async PostgreSQL)
// Import: import { db, id, nowIso } from "@/lib/cms/db"

import { db, id, nowIso } from "./db";

// ---------------------------------------------------------------------------
// Settings
// ---------------------------------------------------------------------------

export async function getSetting(key: string, fallback: any = null) {
  const row = await db.get(`SELECT value_json FROM settings WHERE key=?`, key);
  if (!row) return fallback;
  const value = row.value_json;
  if (typeof value !== "string") return value ?? fallback;
  try { return JSON.parse(value); } catch { return fallback; }
}

export async function setSetting(key: string, value: any) {
  const valueJson = JSON.stringify(value);
  await db.run(
    `INSERT INTO settings (key, value_json, updated_at) VALUES (?, ?, ?)
     ON CONFLICT (key) DO UPDATE SET value_json=?, updated_at=?`,
    key, valueJson, nowIso(), valueJson, nowIso()
  );
}

// ---------------------------------------------------------------------------
// Pages
// ---------------------------------------------------------------------------

export async function getPageBySlug(slug: string) {
  const row = await db.get(`
    SELECT p.*, m.url as hero_image_url, m.alt_text as hero_image_alt, og.url as og_image_url
    FROM pages p LEFT JOIN media m ON m.id=p.hero_image_id LEFT JOIN media og ON og.id=p.og_image_id
    WHERE p.slug=?
  `, slug);
  return row as any;
}

export async function getPublishedPageBySlug(slug: string) {
  const row = await db.get(`
    SELECT p.*, m.url as hero_image_url, m.alt_text as hero_image_alt, og.url as og_image_url
    FROM pages p LEFT JOIN media m ON m.id=p.hero_image_id LEFT JOIN media og ON og.id=p.og_image_id
    WHERE p.slug=? AND p.status='published'
  `, slug);
  return row as any;
}

export async function listPages() {
  const rows = await db.all(`
    SELECT p.*, m.url as hero_image_url
    FROM pages p LEFT JOIN media m ON m.id=p.hero_image_id
    ORDER BY p.title
  `);
  return rows as any[];
}

export async function updatePage(idv: string, patch: any) {
  const prev = await getPageBySlug(idv);
  if (!prev) throw new Error("Page not found");
  const merged: any = { ...prev, ...patch };
  const next: any = {
    id: idv,
    title: merged.title,
    subtitle: merged.subtitle,
    hero_heading: merged.hero_heading,
    hero_description: merged.hero_description,
    hero_image_id: merged.hero_image_id,
    seo_title: merged.seo_title,
    seo_description: merged.seo_description,
    og_image_id: merged.og_image_id,
    status: merged.status === "draft" ? "draft" : "published",
    updated_at: nowIso(),
  };
  await db.run(`
    UPDATE pages SET title=@title, subtitle=@subtitle, hero_heading=@hero_heading,
      hero_description=@hero_description, hero_image_id=@hero_image_id,
      seo_title=@seo_title, seo_description=@seo_description, og_image_id=@og_image_id,
      status=@status, updated_at=@updated_at WHERE id=@id`,
    next
  );
  return await getPageBySlug(prev.slug);
}

// ---------------------------------------------------------------------------
// Products
// ---------------------------------------------------------------------------

export async function listProducts(opts: { status?: string; category?: string; featured?: boolean } = {}) {
  const where: string[] = [];
  const params: any[] = [];
  if (opts.status) { where.push("p.status=?"); params.push(opts.status); }
  if (opts.category) { where.push("p.category=?"); params.push(opts.category); }
  if (opts.featured) { where.push("p.featured=?"); params.push(1); }

  const whereClause = where.length ? `WHERE ${where.join(" AND ")}` : "";
  return await db.all(`
    SELECT p.*, m.url as image_url, m.alt_text as image_alt
    FROM products p LEFT JOIN media m ON m.id=p.featured_image_id
    ${whereClause}
    ORDER BY p.sort_order, p.created_at DESC
  `, ...params) as any[];
}

export async function getProductBySlug(slug: string, publishedOnly = false) {
  const where = publishedOnly ? `AND p.status='published'` : "";
  return await db.get(`
    SELECT p.*, m.url as image_url, m.alt_text as image_alt
    FROM products p LEFT JOIN media m ON m.id=p.featured_image_id
    WHERE p.slug=? ${where}
  `, slug) as any;
}

// ---------------------------------------------------------------------------
// Technologies
// ---------------------------------------------------------------------------

export async function listTechnologies(publishedOnly = false) {
  const where = publishedOnly ? `WHERE t.status='published'` : "";
  return await db.all(`
    SELECT t.*, m.url as image_url, m.alt_text as image_alt
    FROM technologies t LEFT JOIN media m ON m.id=t.featured_image_id
    ${where}
    ORDER BY t.sort_order, t.name
  `) as any[];
}

export async function getTechnologyBySlug(slug: string, publishedOnly = false) {
  const where = publishedOnly ? `WHERE t.status='published'` : "";
  return await db.get(`
    SELECT t.*, m.url as image_url, m.alt_text as image_alt
    FROM technologies t LEFT JOIN media m ON m.id=t.featured_image_id
    WHERE t.slug=? ${where}
  `, slug) as any;
}

// ---------------------------------------------------------------------------
// Fibers
// ---------------------------------------------------------------------------

export async function listFibers(publishedOnly = false) {
  const where = publishedOnly ? `WHERE f.status='published'` : "";
  return await db.all(`
    SELECT f.*, m.url as image_url, m.alt_text as image_alt
    FROM fibers f LEFT JOIN media m ON m.id=f.featured_image_id
    ${where}
    ORDER BY f.sort_order, f.name
  `) as any[];
}

export async function getFiberBySlug(slug: string, publishedOnly = false) {
  const where = publishedOnly ? `WHERE f.status='published'` : "";
  return await db.get(`
    SELECT f.*, m.url as image_url, m.alt_text as image_alt
    FROM fibers f LEFT JOIN media m ON m.id=f.featured_image_id
    WHERE f.slug=? ${where}
  `, slug) as any;
}

// ---------------------------------------------------------------------------
// Applications
// ---------------------------------------------------------------------------

export async function listApplications(publishedOnly = false) {
  const where = publishedOnly ? `WHERE a.status='published'` : "";
  return await db.all(`
    SELECT a.*, m.url as image_url, m.alt_text as image_alt
    FROM applications a LEFT JOIN media m ON m.id=a.featured_image_id
    ${where}
    ORDER BY a.sort_order, a.name
  `) as any[];
}

export async function listApplicationsWithDetails(publishedOnly = false) {
  const where = publishedOnly ? `WHERE a.status='published'` : "";
  return await db.all(`
    SELECT a.*, m.url as image_url, m.alt_text as image_alt
    FROM applications a LEFT JOIN media m ON m.id=a.featured_image_id
    ${where}
    ORDER BY a.sort_order, a.name
  `) as any[];
}

// ---------------------------------------------------------------------------
// News
// ---------------------------------------------------------------------------

export async function listNews(publishedOnly = false) {
  const where = publishedOnly ? `WHERE n.status='published'` : "";
  return await db.all(`
    SELECT n.*, m.url as image_url, m.alt_text as image_alt
    FROM news n LEFT JOIN media m ON m.id=n.featured_image_id
    ${where}
    ORDER BY COALESCE(n.published_at, n.created_at) DESC
  `) as any[];
}

export async function getNewsBySlug(slug: string, publishedOnly = false) {
  const where = publishedOnly ? `WHERE n.status='published'` : "";
  return await db.get(`
    SELECT n.*, m.url as image_url, m.alt_text as image_alt
    FROM news n LEFT JOIN media m ON m.id=n.featured_image_id
    WHERE n.slug=? ${where}
  `, slug) as any;
}

// ---------------------------------------------------------------------------
// Team
// ---------------------------------------------------------------------------

export async function listTeam(visibleOnly = false) {
  const where = visibleOnly ? `WHERE t.is_visible=?` : "";
  return await db.all(`
    SELECT t.*, m.url as image_url
    FROM team_members t LEFT JOIN media m ON m.id=t.image_id
    ${where}
    ORDER BY t.sort_order, t.name
  `, ...(visibleOnly ? [1] : [])) as any[];
}

// ---------------------------------------------------------------------------
// Inquiries
// ---------------------------------------------------------------------------

export async function listInquiries() {
  return await db.all(`SELECT * FROM inquiries ORDER BY created_at DESC`) as any[];
}

export async function createInquiry(data: any) {
  const idv = id("inq_");
  const now = nowIso();
  await db.run(`
    INSERT INTO inquiries (id, type, full_name, email, organization, phone, country, inquiry_type, subject, message, status, internal_notes, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [idv, data.type, data.full_name, data.email, data.organization || '', data.phone || '', data.country || '', data.inquiry_type || '', data.subject || '', data.message, 'new', '', now, now]
  );
  return idv;
}

// ---------------------------------------------------------------------------
// Media
// ---------------------------------------------------------------------------

// List media with filters (async)
export async function listMedia(filters: { q?: string; category?: string; type?: string; limit?: number; offset?: number } = {}) {
  const { all } = await import("./db");
  const where: string[] = [];
  const args: any[] = [];
  if (filters.q) {
    where.push("(lower(title) LIKE ? OR lower(alt_text) LIKE ? OR lower(original_name) LIKE ? OR lower(tags) LIKE ?)");
    const q = `%${filters.q.toLowerCase()}%`;
    args.push(q, q, q, q);
  }
  if (filters.category) { where.push("category=?"); args.push(filters.category); }
  if (filters.type) { where.push("mime_type LIKE ?"); args.push(`${filters.type}%`); }

  const sql = `SELECT m.*, (SELECT COUNT(*) FROM media_usages mu WHERE mu.media_id=m.id) as usage_count FROM media m ${where.length ? `WHERE ${where.join(" AND ")}` : ""} ORDER BY created_at DESC LIMIT ? OFFSET ?`;
  args.push(filters.limit ?? 100, filters.offset ?? 0);
  return await all(sql, ...args) as any[];
}

// ---------------------------------------------------------------------------
// Entity media usage sync
// ---------------------------------------------------------------------------

export async function syncEntityMediaUsages(entityType: string, entityId: string, fieldToMediaId: Record<string, string | null | undefined>) {
  const txFields = Object.keys(fieldToMediaId);
  // remove old for these fields
  for (const field of txFields) {
    await db.run(
      `DELETE FROM media_usages WHERE entity_type=? AND entity_id=? AND field=?`,
      entityType, entityId, field
    );
  }
  // insert new
  for (const field of txFields) {
    const mediaId = fieldToMediaId[field];
    if (mediaId) {
      await db.run(
        `INSERT OR IGNORE INTO media_usages (id, media_id, entity_type, entity_id, field, created_at) VALUES (?, ?, ?, ?, ?, ?)`,
        id("mus_"), mediaId, entityType, entityId, field, nowIso()
      );
    }
  }
}

// Media stats — async
export async function mediaStatsAsync() {
  const { all } = await import("./db");
  const total = (await all(`SELECT COUNT(*) as c FROM media`))[0]?.c as number;
  const bytes = (await all(`SELECT COALESCE(SUM(file_size),0) as s FROM media`))[0]?.s as number;
  const byType = await all(`SELECT mime_type, COUNT(*) as count FROM media GROUP BY mime_type`);
  const recent = await all(`SELECT * FROM media ORDER BY created_at DESC LIMIT 8`);
  return { total: total || 0, bytes: bytes || 0, byType, recent };
}