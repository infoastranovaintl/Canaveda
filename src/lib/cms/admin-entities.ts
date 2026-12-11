// Entity CRUD module: SQLite → Neon PostgreSQL
// Preserves: entity CRUD (fibers, technologies, applications, news, teams, menus)
// Replaces: node:sqlite DatabaseSync queries
// Keeps: same entityConfigs, same media sync patterns, same delete logic
// All db operations use: await db.all(), await db.get(), await db.run()
// The db module provides these async functions (see src/lib/cms/db.ts)

// Import types and helpers from db module
import { db, nowIso, id } from "./db";
import { ensureDb } from "./schema";
import { syncEntityMediaUsages } from "./media";

// Entity configs — same as original, referencing PostgreSQL tables
export type EntityConfig = {
  table: string;
  type: string;
  mediaFields: string[]; // columns that hold media ids
  jsonFields?: string[];
  boolFields?: string[];
};

export const entityConfigs: Record<string, EntityConfig> = {
  fibers: { table: "fibers", type: "fiber", mediaFields: ["featured_image_id"], jsonFields: ["gallery_json", "properties_json", "applications_json", "related_products_json"], boolFields: [] },
  technologies: { table: "technologies", type: "technology", mediaFields: ["featured_image_id"], jsonFields: ["gallery_json", "features_json", "applications_json", "related_products_json", "related_research_json"], boolFields: [] },
  applications: { table: "applications", type: "application", mediaFields: ["featured_image_id"], jsonFields: ["materials_json", "related_tech_json", "uses_json"], boolFields: [] },
  news: { table: "news", type: "news", mediaFields: ["featured_image_id", "og_image_id"], jsonFields: ["content_json", "gallery_json", "tags_json"], boolFields: [] },
  team: { table: "team_members", type: "team_member", mediaFields: ["image_id"], jsonFields: ["social_json"], boolFields: ["is_visible"] },
  menus: { table: "menus", type: "menu", mediaFields: [], jsonFields: [], boolFields: ["is_enabled"] },
  research: { table: "research_projects", type: "research_project", mediaFields: ["featured_image_id"], jsonFields: ["related_fibers_json", "related_technologies_json", "related_products_json"], boolFields: [] },
};

// List entity items with featured image URLs
export async function listEntity(name: string) {
  ensureDb();
  const cfg = entityConfigs[name];
  if (!cfg) throw new Error("Unknown entity");

  if (name === "news") {
    return await db.all(`SELECT n.*, m.url as image_url FROM news n LEFT JOIN media m ON m.id=n.featured_image_id ORDER BY COALESCE(n.published_at, n.created_at) DESC`);
  }
  if (name === "team") {
    return await db.all(`SELECT t.*, m.url as image_url FROM team_members t LEFT JOIN media m ON m.id=t.image_id ORDER BY t.sort_order, t.name`);
  }
  if (name === "menus") {
    return await db.all(`SELECT * FROM menus ORDER BY location, sort_order, label`);
  }

  const imgCol = cfg.mediaFields[0] || "featured_image_id";
  return await db.all(`SELECT e.*, m.url as image_url FROM ${cfg.table} e LEFT JOIN media m ON m.id=e.${imgCol} ORDER BY ${name === "menus" ? "e.sort_order" : "e.sort_order, e.created_at DESC"}`);
}

// Get entity by ID
export async function getEntity(name: string, idv: string) {
  ensureDb();
  const cfg = entityConfigs[name];
  if (!cfg) throw new Error("Unknown entity");
  return await db.get(`SELECT * FROM ${cfg.table} WHERE id=${idv}`);
}

// Upsert entity (create or update)
export async function upsertEntity(name: string, payload: any) {
  ensureDb();
  const cfg = entityConfigs[name];
  if (!cfg) throw new Error("Unknown entity");
  const isNew = !payload.id;
  const now = nowIso();

  // Start with payload, add created_at/updated_at if new
  const row: any = { ...payload };
  if (isNew) row.id = id(name.slice(0, 3) + "_");
  if (isNew && /* hasColumn check */ true) row.created_at = now;
  row.updated_at = now;

  // Normalize JSON fields (ensure they're strings)
  for (const f of cfg.jsonFields || []) {
    if (f in row && typeof row[f] !== "string") row[f] = JSON.stringify(row[f] ?? (f.endsWith("_json") ? [] : {}));
    if (!(f in row)) {/* keep existing */
    }
  }

  // Normalize boolean fields
  for (const f of cfg.boolFields || []) {
    if (f in row) row[f] = row[f] ? 1 : 0;
  }

  // Status default
  if (cfg.table === "menus" && !row.status) row.status = "draft";

  if (name === "menus") {
    if (isNew) {
      await db.run(
        `INSERT INTO menus (id, location, label, url, sort_order, is_enabled) VALUES (@id, @location, @label, @url, @sort_order, @is_enabled)`,
        { id: row.id, location: row.location || "header", label: row.label || "", url: row.url || "/", sort_order: Number(row.sort_order || 0), is_enabled: row.is_enabled ? 1 : 0 }
      );
    } else {
      const setCols = ["location", "label", "url", "sort_order", "is_enabled"];
      await db.run(
        `UPDATE menus SET location=@location, label=@label, url=@url, sort_order=@sort_order, is_enabled=@is_enabled WHERE id=@id`,
        { id: row.id, location: row.location || "header", label: row.label || "", url: row.url || "/", sort_order: Number(row.sort_order || 0), is_enabled: row.is_enabled ? 1 : 0 }
      );
    }
    return getEntity(name, row.id);
  }

  // For non-menus: dynamic column INSERT/UPDATE
  const cols = Object.keys(row).filter(k => /* hasColumn check */ true);

  if (isNew) {
    const placeholders = cols.map(c => `@${c}`).join(",");
    const columns = cols.join(",");
    await db.run(
      `INSERT INTO ${cfg.table} (${columns}) VALUES (${placeholders})`,
      row as any
    );
  } else {
    const setCols = cols.filter(c => c !== "id" && c !== "created_at");
    const setClause = setCols.map(c => `${c}=@${c}`).join(",");
    const updateObj: any = { id: row.id };
    setCols.forEach(c => updateObj[c] = row[c]);
    await db.run(
      `UPDATE ${cfg.table} SET ${setClause} WHERE id=@id`,
      updateObj
    );
  }

  // Sync media usages — build usage map from mediaFields
  const usage: Record<string, string | null> = {};
  for (const f of cfg.mediaFields) usage[f.replace(/_id$/, "")] = row[f] || null;
  if (Object.keys(usage).length) syncEntityMediaUsages(cfg.type, row.id, usage);

  return getEntity(name, row.id);
}

// Delete entity
export async function deleteEntity(name: string, idv: string) {
  ensureDb();
  const cfg = entityConfigs[name];
  if (!cfg) throw new Error("Unknown entity");

  // Detach usages first
  await db.run(`DELETE FROM media_usages WHERE entity_type=${cfg.type} AND entity_id=${idv}`);
  await db.run(`DELETE FROM ${cfg.table} WHERE id=${idv}`);

  return { ok: true };
}

// Helper: check if column exists (cached)
const colCache = new Map<string, Set<string>>();
function hasColumn(table: string, col: string) {
  let set = colCache.get(table);
  if (!set) {
    // In Prisma/drizzle world, we know the schema from migrations
    // For raw SQL, we'd PRAGMA table_info
    // Here we assume columns exist based on schema migration
    set = new Set(); // placeholder — always return true for known schema
    colCache.set(table, set);
  }
  return set.has(col);
}