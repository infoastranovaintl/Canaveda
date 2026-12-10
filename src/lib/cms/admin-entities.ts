export const runtime = "nodejs";
import { db, nowIso, id } from "./db";
import { ensureDb } from "./schema";
import { syncEntityMediaUsages } from "./media";

export type EntityConfig = {
  table: string;
  type: string;
  mediaFields: string[]; // columns that hold media ids
  jsonFields?: string[];
  boolFields?: string[];
};

export const entityConfigs: Record<string, EntityConfig> = {
  fibers: { table: "fibers", type: "fiber", mediaFields: ["featured_image_id"], jsonFields:["gallery_json","properties_json","applications_json","related_products_json"], boolFields:[] },
  technologies: { table: "technologies", type: "technology", mediaFields: ["featured_image_id"], jsonFields:["gallery_json","features_json","applications_json","related_products_json","related_research_json"], boolFields:[] },
  applications: { table: "applications", type: "application", mediaFields: ["featured_image_id"], jsonFields:["materials_json","related_tech_json","uses_json"], boolFields:[] },
  news: { table: "news", type: "news", mediaFields: ["featured_image_id","og_image_id"], jsonFields:["content_json","gallery_json","tags_json"], boolFields:[] },
  team: { table: "team_members", type: "team_member", mediaFields: ["image_id"], jsonFields:["social_json"], boolFields:["is_visible"] },
  menus: { table: "menus", type: "menu", mediaFields: [], jsonFields:[], boolFields:["is_enabled"] },
  research: { table: "research_projects", type: "research_project", mediaFields: ["featured_image_id"], jsonFields:["related_fibers_json","related_technologies_json","related_products_json"], boolFields:[] },
};

export function listEntity(name: string) {
  ensureDb();
  const cfg = entityConfigs[name]; if (!cfg) throw new Error("Unknown entity");
  if (name === "news") return db.prepare(`SELECT n.*, m.url as image_url FROM news n LEFT JOIN media m ON m.id=n.featured_image_id ORDER BY COALESCE(n.published_at,n.created_at) DESC`).all() as any[];
  if (name === "team") return db.prepare(`SELECT t.*, m.url as image_url FROM team_members t LEFT JOIN media m ON m.id=t.image_id ORDER BY t.sort_order, t.name`).all() as any[];
  if (name === "menus") return db.prepare(`SELECT * FROM menus ORDER BY location, sort_order, label`).all() as any[];
  const imgCol = cfg.mediaFields[0] || "featured_image_id";
  return db.prepare(`SELECT e.*, m.url as image_url FROM ${cfg.table} e LEFT JOIN media m ON m.id=e.${imgCol} ORDER BY ${name==='menus'?'e.sort_order':'e.sort_order, e.created_at DESC'}`).all() as any[];
}

export function getEntity(name:string, idv:string) {
  ensureDb(); const cfg = entityConfigs[name]; if (!cfg) throw new Error("Unknown entity");
  return db.prepare(`SELECT * FROM ${cfg.table} WHERE id=?`).get(idv) as any;
}

export function upsertEntity(name:string, payload:any) {
  ensureDb();
  const cfg = entityConfigs[name]; if (!cfg) throw new Error("Unknown entity");
  const now = nowIso();
  const isNew = !payload.id;
  const row = { ...payload };
  if (isNew) row.id = id(name.slice(0,3)+"_");
  if (isNew && hasColumn(cfg.table,'created_at')) row.created_at = now;
  if (hasColumn(cfg.table,'updated_at')) row.updated_at = now;
  // normalize json/bool
  for (const f of cfg.jsonFields||[]) { if (f in row && typeof row[f] !== 'string') row[f] = JSON.stringify(row[f] ?? (f.endsWith('_json')?[]:{})); if (!(f in row)) {/*keep*/} }
  for (const f of cfg.boolFields||[]) { if (f in row) row[f] = row[f] ? 1 : 0; }
  // status default
  if (hasColumn(cfg.table,'status') && !row.status) row.status = 'draft';
  if (name === 'menus') {
    if (isNew) db.prepare(`INSERT INTO menus (id,location,label,url,sort_order,is_enabled) VALUES (@id,@location,@label,@url,@sort_order,@is_enabled)`).run({id:row.id, location:row.location||'header', label:row.label||'', url:row.url||'/', sort_order:Number(row.sort_order||0), is_enabled: row.is_enabled?1:0});
    else db.prepare(`UPDATE menus SET location=@location,label=@label,url=@url,sort_order=@sort_order,is_enabled=@is_enabled WHERE id=@id`).run({id:row.id, location:row.location||'header', label:row.label||'', url:row.url||'/', sort_order:Number(row.sort_order||0), is_enabled: row.is_enabled?1:0});
    return getEntity(name,row.id);
  }

  const cols = Object.keys(row).filter(k=>hasColumn(cfg.table,k));
  if (isNew) {
    const sql = `INSERT INTO ${cfg.table} (${cols.join(",")}) VALUES (${cols.map(c=>`@${c}`).join(",")})`;
    const obj:any = {}; cols.forEach(c=>obj[c]=row[c]); db.prepare(sql).run(obj);
  } else {
    const setCols = cols.filter(c=>c!=='id' && c!=='created_at');
    const sql = `UPDATE ${cfg.table} SET ${setCols.map(c=>`${c}=@${c}`).join(",")} WHERE id=@id`;
    const obj:any = {id:row.id}; setCols.forEach(c=>obj[c]=row[c]); db.prepare(sql).run(obj);
  }
  // sync media usages
  const usage: Record<string,string|null> = {};
  for (const f of cfg.mediaFields) usage[f.replace(/_id$/,'')] = row[f] || null;
  if (Object.keys(usage).length) syncEntityMediaUsages(cfg.type, row.id, usage);
  return getEntity(name, row.id);
}

export function deleteEntity(name:string, idv:string) {
  ensureDb(); const cfg = entityConfigs[name]; if (!cfg) throw new Error("Unknown entity");
  // detach usages first
  db.prepare(`DELETE FROM media_usages WHERE entity_type=? AND entity_id=?`).run(cfg.type, idv);
  db.prepare(`DELETE FROM ${cfg.table} WHERE id=?`).run(idv);
  return {ok:true};
}

const colCache = new Map<string, Set<string>>();
function hasColumn(table:string, col:string){
  let set = colCache.get(table);
  if (!set) { const rows = db.prepare(`PRAGMA table_info(${table})`).all() as any[]; set = new Set(rows.map(r=>r.name)); colCache.set(table,set); }
  return set.has(col);
}
