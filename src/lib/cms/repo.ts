export const runtime = "nodejs";
import { db } from "./db";
import { ensureDb } from "./schema";
import { syncEntityMediaUsages } from "./media";

export function getSetting<T>(key: string, fallback: T): T {
  ensureDb();
  const row = db.prepare(`SELECT value_json FROM settings WHERE key=?`).get(key) as any;
  if (!row) return fallback;
  try { return JSON.parse(row.value_json) as T; } catch { return fallback; }
}
export function setSetting(key: string, value: any) {
  ensureDb();
  db.prepare(`INSERT OR REPLACE INTO settings (key,value_json,updated_at) VALUES (?,?,?)`).run(key, JSON.stringify(value), new Date().toISOString());
}

export function getPageBySlug(slug: string) {
  ensureDb();
  return db.prepare(`SELECT p.*, m.url as hero_image_url, m.alt_text as hero_image_alt, og.url as og_image_url
    FROM pages p LEFT JOIN media m ON m.id=p.hero_image_id LEFT JOIN media og ON og.id=p.og_image_id WHERE p.slug=?`).get(slug) as any;
}
export function getPublishedPageBySlug(slug: string) {
  ensureDb();
  return db.prepare(`SELECT p.*, m.url as hero_image_url, m.alt_text as hero_image_alt, og.url as og_image_url
    FROM pages p LEFT JOIN media m ON m.id=p.hero_image_id LEFT JOIN media og ON og.id=p.og_image_id WHERE p.slug=? AND p.status='published'`).get(slug) as any;
}
export function listPages() {
  ensureDb();
  return db.prepare(`SELECT p.*, m.url as hero_image_url FROM pages p LEFT JOIN media m ON m.id=p.hero_image_id ORDER BY p.title`).all() as any[];
}
export function updatePage(idv: string, patch: any) {
  ensureDb();
  const prev = db.prepare(`SELECT * FROM pages WHERE id=?`).get(idv) as any;
  if (!prev) throw new Error("Page not found");
  const merged: any = { ...prev, ...patch };
  const next = {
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
    updated_at: new Date().toISOString(),
  };
  db.prepare(`UPDATE pages SET title=@title, subtitle=@subtitle, hero_heading=@hero_heading, hero_description=@hero_description, hero_image_id=@hero_image_id, seo_title=@seo_title, seo_description=@seo_description, og_image_id=@og_image_id, status=@status, updated_at=@updated_at WHERE id=@id`).run(next);
  syncEntityMediaUsages("page", idv, { hero_image: next.hero_image_id || null, og_image: next.og_image_id || null });
  return getPageBySlug(prev.slug);
}

export function listProducts(opts: {status?:string; category?:string; featured?:boolean} = {}) {
  ensureDb();
  const where=[] as string[]; const args=[] as any[];
  if (opts.status) { where.push("p.status=?"); args.push(opts.status); }
  if (opts.category) { where.push("p.category=?"); args.push(opts.category); }
  if (opts.featured) { where.push("p.featured=1"); }
  return db.prepare(`SELECT p.*, m.url as image_url, m.alt_text as image_alt FROM products p LEFT JOIN media m ON m.id=p.featured_image_id ${where.length?`WHERE ${where.join(" AND ")}`:""} ORDER BY p.sort_order, p.created_at DESC`).all(...args) as any[];
}
export function getProductBySlug(slug: string, publishedOnly=false) {
  ensureDb();
  const row = db.prepare(`SELECT p.*, m.url as image_url, m.alt_text as image_alt FROM products p LEFT JOIN media m ON m.id=p.featured_image_id WHERE p.slug=? ${publishedOnly?"AND p.status='published'":""}`).get(slug) as any;
  return row;
}
export function listTechnologies(publishedOnly=false) { ensureDb(); return db.prepare(`SELECT t.*, m.url as image_url, m.alt_text as image_alt FROM technologies t LEFT JOIN media m ON m.id=t.featured_image_id ${publishedOnly?"WHERE t.status='published'":""} ORDER BY t.sort_order, t.name`).all() as any[]; }
export function getTechnologyBySlug(slug:string,publishedOnly=false){ ensureDb(); return db.prepare(`SELECT t.*, m.url as image_url, m.alt_text as image_alt FROM technologies t LEFT JOIN media m ON m.id=t.featured_image_id WHERE t.slug=? ${publishedOnly?"AND t.status='published'":""}`).get(slug) as any; }
export function listFibers(publishedOnly=false){ ensureDb(); return db.prepare(`SELECT f.*, m.url as image_url, m.alt_text as image_alt FROM fibers f LEFT JOIN media m ON m.id=f.featured_image_id ${publishedOnly?"WHERE f.status='published'":""} ORDER BY f.sort_order, f.name`).all() as any[]; }
export function getFiberBySlug(slug:string,publishedOnly=false){ ensureDb(); return db.prepare(`SELECT f.*, m.url as image_url, m.alt_text as image_alt FROM fibers f LEFT JOIN media m ON m.id=f.featured_image_id WHERE f.slug=? ${publishedOnly?"AND f.status='published'":""}`).get(slug) as any; }
export function listApplications(publishedOnly=false){ ensureDb(); return db.prepare(`SELECT a.*, m.url as image_url, m.alt_text as image_alt FROM applications a LEFT JOIN media m ON m.id=a.featured_image_id ${publishedOnly?"WHERE a.status='published'":""} ORDER BY a.sort_order, a.name`).all() as any[]; }
export function listNews(publishedOnly=false){ ensureDb(); return db.prepare(`SELECT n.*, m.url as image_url, m.alt_text as image_alt FROM news n LEFT JOIN media m ON m.id=n.featured_image_id ${publishedOnly?"WHERE n.status='published'":""} ORDER BY COALESCE(n.published_at, n.created_at) DESC`).all() as any[]; }
export function getNewsBySlug(slug:string,publishedOnly=false){ ensureDb(); return db.prepare(`SELECT n.*, m.url as image_url, m.alt_text as image_alt FROM news n LEFT JOIN media m ON m.id=n.featured_image_id WHERE n.slug=? ${publishedOnly?"AND n.status='published'":""}`).get(slug) as any; }
export function listTeam(visibleOnly=false){ ensureDb(); return db.prepare(`SELECT t.*, m.url as image_url, m.alt_text as image_alt FROM team_members t LEFT JOIN media m ON m.id=t.image_id ${visibleOnly?"WHERE t.is_visible=1":""} ORDER BY t.sort_order, t.name`).all() as any[]; }
export function listInquiries(){ ensureDb(); return db.prepare(`SELECT * FROM inquiries ORDER BY created_at DESC`).all() as any[]; }
export function createInquiry(data:any){ ensureDb(); const idv = (globalThis.crypto?.randomUUID?.() || `inq_${Date.now()}`); const now=new Date().toISOString();
  db.prepare(`INSERT INTO inquiries (id,type,full_name,email,organization,phone,country,inquiry_type,subject,message,status,internal_notes,created_at,updated_at) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)`)
    .run(idv,data.type,data.full_name,data.email,data.organization||'',data.phone||'',data.country||'',data.inquiry_type||'',data.subject||'',data.message,'new','',now,now);
  return idv;
}

