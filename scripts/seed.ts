// Seeds all public content into the Neon PostgreSQL database.
// Usage: npm run db:seed  (reads DATABASE_URL from .env)

import { db, ensureSchema, id, nowIso } from "../src/lib/cms/db";
import { hashPassword } from "../src/lib/cms/auth-crypto";
import { seed } from "./seed-data";

async function upsertSetting(key: string, value: any) {
  const json = JSON.stringify(value);
  const now = nowIso();
  await db.run(
    `INSERT INTO settings (key, value_json, updated_at) VALUES (?, ?, ?)
     ON CONFLICT (key) DO UPDATE SET value_json=excluded.value_json, updated_at=excluded.updated_at`,
    key, json, now
  );
}

async function mediaForUrl(url: string | null | undefined, title: string, category: string, alt = "") {
  if (!url) return null;
  const existing = await db.get(`SELECT id FROM media WHERE url=?`, url);
  if (existing?.id) return existing.id as string;

  const mid = id("med_");
  const name = title.toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 50);
  await db.run(
    `INSERT INTO media (id, title, alt_text, description, category, tags, file_name, original_name, mime_type, file_size, width, height, storage_driver, storage_path, url, uploaded_by, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    mid, title, alt || title, "Seeded site media", category, "[]", name, name,
    "image/remote", 0, null, null, "remote", url, url, null, nowIso(), nowIso()
  );
  return mid;
}

async function seedMenus() {
  await db.run(`DELETE FROM menus WHERE location IN ('header','footer')`);
  for (const [location, links] of Object.entries(seed.menus) as [string, { label: string; href: string }[]][]) {
    for (let i = 0; i < links.length; i++) {
      await db.run(
        `INSERT INTO menus (id, location, label, url, sort_order, is_enabled) VALUES (?, ?, ?, ?, ?, ?)`,
        id("mnu_"), location, links[i].label, links[i].href, i, 1
      );
    }
  }
}

async function seedPages() {
  for (let i = 0; i < seed.pages.length; i++) {
    const p = seed.pages[i];
    const heroImageId = await mediaForUrl(p.image, `${p.title} hero image`, "pages", p.heroHeading);
    await db.run(
      `INSERT INTO pages (id, slug, title, subtitle, hero_heading, hero_description, hero_image_id, seo_title, seo_description, og_image_id, status, updated_at, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
       ON CONFLICT (slug) DO UPDATE SET
         title=excluded.title, subtitle=excluded.subtitle,
         hero_heading=excluded.hero_heading, hero_description=excluded.hero_description,
         hero_image_id=excluded.hero_image_id, seo_title=excluded.seo_title,
         seo_description=excluded.seo_description, status=excluded.status,
         updated_at=excluded.updated_at`,
      id("pag_"), p.slug, p.title, p.subtitle, p.heroHeading, p.heroDescription,
      heroImageId, p.seoTitle, p.seoDescription, null, "published", nowIso(), nowIso()
    );
  }
  await db.run(`DELETE FROM page_sections WHERE type='seo'`);
}

async function seedFibers() {
  for (let i = 0; i < seed.fibers.length; i++) {
    const f = seed.fibers[i];
    const imageId = await mediaForUrl(f.image, `${f.name} image`, "fibers", f.name);
    await db.run(
      `INSERT INTO fibers (id, name, slug, short_description, description, featured_image_id, gallery_json, properties_json, applications_json, processing_info, related_products_json, seo_title, seo_description, sort_order, status, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
       ON CONFLICT (slug) DO UPDATE SET
         name=excluded.name, short_description=excluded.short_description,
         description=excluded.description, featured_image_id=excluded.featured_image_id,
         seo_title=excluded.seo_title, seo_description=excluded.seo_description,
         sort_order=excluded.sort_order, status=excluded.status, updated_at=excluded.updated_at`,
      id("fib_"), f.name, f.slug, f.short, f.description, imageId, "[]", "[]", "[]", "", "[]",
      f.name, f.short, i, "published", nowIso(), nowIso()
    );
  }
}

async function seedTechnologies() {
  for (let i = 0; i < seed.technologies.length; i++) {
    const t = seed.technologies[i];
    const imageId = await mediaForUrl(t.image, `${t.name} image`, "technologies", t.name);
    await db.run(
      `INSERT INTO technologies (id, name, slug, short_description, description, featured_image_id, gallery_json, features_json, applications_json, research_info, development_stage, related_products_json, related_research_json, seo_title, seo_description, sort_order, status, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
       ON CONFLICT (slug) DO UPDATE SET
         name=excluded.name, short_description=excluded.short_description,
         description=excluded.description, featured_image_id=excluded.featured_image_id,
         features_json=excluded.features_json, applications_json=excluded.applications_json,
         research_info=excluded.research_info, development_stage=excluded.development_stage,
         related_products_json=excluded.related_products_json,
         seo_title=excluded.seo_title, seo_description=excluded.seo_description,
         sort_order=excluded.sort_order, status=excluded.status, updated_at=excluded.updated_at`,
      id("tec_"), t.name, t.slug, t.short, t.description, imageId, "[]",
      JSON.stringify(t.features), JSON.stringify(t.applications), t.researchContext,
      t.developmentStage, JSON.stringify(t.relatedProducts), "[]", t.name, t.short, i, "published", nowIso(), nowIso()
    );
  }
}

async function seedProducts() {
  for (let i = 0; i < seed.products.length; i++) {
    const p = seed.products[i];
    const imageId = await mediaForUrl(p.image, `${p.name} image`, "products", p.name);
    await db.run(
      `INSERT INTO products (id, name, slug, category, short_description, description, featured_image_id, gallery_json, specifications_json, material_composition, applications_json, related_tech_json, seo_title, seo_description, featured, sort_order, status, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
       ON CONFLICT (slug) DO UPDATE SET
         name=excluded.name, category=excluded.category,
         short_description=excluded.short_description, description=excluded.description,
         featured_image_id=excluded.featured_image_id,
         applications_json=excluded.applications_json, related_tech_json=excluded.related_tech_json,
         seo_title=excluded.seo_title, seo_description=excluded.seo_description,
         featured=excluded.featured, sort_order=excluded.sort_order, status=excluded.status,
         updated_at=excluded.updated_at`,
      id("prd_"), p.name, p.slug, p.category, p.short, p.description, imageId, "[]", "[]", "",
      JSON.stringify(p.applications), JSON.stringify(p.relatedTech), p.name, p.short,
      p.featured ? 1 : 0, i, "published", nowIso(), nowIso()
    );
  }
  for (let i = 0; i < seed.categories.length; i++) {
    const c = seed.categories[i];
    await db.run(
      `INSERT INTO categories (id, name, slug, type, sort_order) VALUES (?, ?, ?, ?, ?)
       ON CONFLICT (slug) DO UPDATE SET name=excluded.name, sort_order=excluded.sort_order`,
      id("cat_"), c, c.toLowerCase().replace(/[^a-z0-9]+/g, "-"), "product", i
    );
  }
}

async function seedApplications() {
  for (let i = 0; i < seed.applications.length; i++) {
    const a = seed.applications[i];
    const imageId = await mediaForUrl(a.image, `${a.name} image`, "applications", a.name);
    await db.run(
      `INSERT INTO applications (id, name, slug, description, featured_image_id, materials_json, related_tech_json, uses_json, sort_order, status, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
       ON CONFLICT (slug) DO UPDATE SET
         name=excluded.name, description=excluded.description,
         featured_image_id=excluded.featured_image_id, materials_json=excluded.materials_json,
         related_tech_json=excluded.related_tech_json, uses_json=excluded.uses_json,
         sort_order=excluded.sort_order, status=excluded.status, updated_at=excluded.updated_at`,
      id("app_"), a.name, a.slug, a.description, imageId,
      JSON.stringify(a.materials), JSON.stringify(a.relatedTech), JSON.stringify(a.uses),
      i, "published", nowIso(), nowIso()
    );
  }
}

async function seedNews() {
  for (const a of seed.news) {
    const imageId = await mediaForUrl(a.image, `${a.title} image`, "news", a.title);
    await db.run(
      `INSERT INTO news (id, title, slug, excerpt, content_json, featured_image_id, gallery_json, category, tags_json, author, published_at, seo_title, seo_description, og_image_id, status, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
       ON CONFLICT (slug) DO UPDATE SET
         title=excluded.title, excerpt=excluded.excerpt, content_json=excluded.content_json,
         featured_image_id=excluded.featured_image_id, category=excluded.category,
         published_at=excluded.published_at, seo_title=excluded.seo_title,
         seo_description=excluded.seo_description, status=excluded.status,
         updated_at=excluded.updated_at`,
      id("nws_"), a.title, a.slug, a.excerpt, JSON.stringify(a.content), imageId, "[]",
      a.category, "[]", "Canaveda", a.date, a.title, a.excerpt, null, "published", nowIso(), nowIso()
    );
  }
}

async function seedAdmin() {
  const count = await db.get(`SELECT COUNT(*) as c FROM users`);
  if (Number(count?.c || 0) > 0) return "exists";

  const email = process.env.ADMIN_SEED_EMAIL;
  const password = process.env.ADMIN_SEED_PASSWORD;
  const name = process.env.ADMIN_SEED_NAME;
  if (!email || !password || !name) {
    throw new Error("ADMIN_SEED_EMAIL, ADMIN_SEED_PASSWORD and ADMIN_SEED_NAME are required to seed the admin user.");
  }

  await db.run(
    `INSERT INTO users (id, name, email, password_hash, role, is_active, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    id("usr_"), name, email.toLowerCase(), hashPassword(password), "SUPER_ADMIN", 1, nowIso(), nowIso()
  );
  return email;
}

async function main() {
  if (!process.env.DATABASE_URL && !process.env.NEON_DATABASE_URL && !process.env.POSTGRES_URL) {
    throw new Error("DATABASE_URL is not set. Add it to .env before seeding.");
  }

  console.log("Creating schema...");
  await ensureSchema();

  console.log("Seeding settings...");
  for (const [key, value] of Object.entries(seed.settings)) {
    await upsertSetting(key, value);
  }

  console.log("Seeding menus...");
  await seedMenus();

  console.log("Seeding pages...");
  await seedPages();

  console.log("Seeding fibers...");
  await seedFibers();

  console.log("Seeding technologies...");
  await seedTechnologies();

  console.log("Seeding products...");
  await seedProducts();

  console.log("Seeding applications...");
  await seedApplications();

  console.log("Seeding news...");
  await seedNews();

  console.log("Seeding admin...");
  const admin = await seedAdmin();

  const counts = await db.get(`
    SELECT
      (SELECT COUNT(*) FROM pages) as pages,
      (SELECT COUNT(*) FROM products) as products,
      (SELECT COUNT(*) FROM technologies) as technologies,
      (SELECT COUNT(*) FROM fibers) as fibers,
      (SELECT COUNT(*) FROM applications) as applications,
      (SELECT COUNT(*) FROM news) as news,
      (SELECT COUNT(*) FROM settings) as settings,
      (SELECT COUNT(*) FROM menus) as menus
  `);
  console.log("Seed complete:", counts, "admin:", admin);
}

main().catch((error) => {
  console.error("Seed failed:", error);
  process.exit(1);
});
