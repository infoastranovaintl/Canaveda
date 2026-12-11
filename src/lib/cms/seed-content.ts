// Seed content module: Neon PostgreSQL only
// Preserves the original seed logic, adapted for async PostgreSQL.
// Run: await seedCmsContent() during app bootstrap.
// NO SQLite, NO DatabaseSync, NO compatibility wrappers.

import { db, nowIso, id } from "./db";
import { products as seedProducts, productCategories } from "@/data/products";
import { technologies as seedTech } from "@/data/technologies";
import { fibers as seedFibers, site as seedSite, navLinks } from "@/data/site";
import { applications as seedApps, articles as seedArticles } from "@/data/content";

// Check if tables have data (async)
async function has(table: string) {
  const row = await db.get(`SELECT COUNT(*) as c FROM ${table}`);
  return (row?.c as number) > 0;
}

// Insert a media record from a URL using INSERT ... ON CONFLICT (PostgreSQL)
async function upsertMediaFromUrl(url: string, title: string, category: string, alt = "") {
  // Check if already exists
  const existing = await db.get(`SELECT id FROM media WHERE url=?`, url);
  if (existing) return existing.id as string;

  const mid = id("med_");
  const name = title.toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 50) || "image";

  await db.run(
    `INSERT INTO media (id, title, alt_text, description, category, tags, file_name, original_name, mime_type, file_size, width, height, storage_driver, storage_path, url, uploaded_by, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    mid, title, alt || title, `Seeded from existing website reference`, category, "[]", name, name, "image/remote", 0, null, null, "remote", url, url, null, nowIso(), nowIso()
  );
  return mid;
}

// Attach a media usage relationship (async)
async function useMedia(mediaId: string, entityType: string, entityId: string, field: string) {
  await db.run(
    `INSERT OR IGNORE INTO media_usages (id, media_id, entity_type, entity_id, field, created_at) VALUES (?, ?, ?, ?, ?, ?)`,
    id("mus_"), mediaId, entityType, entityId, field, nowIso()
  );
}

// Main seeding function (async)
export async function seedCmsContent() {
  const already = await has("pages");
  if (already && (await has("menus")) && (await has("products")) && (await has("technologies")) && (await has("news")) && (await has("fibers")) && (await has("applications"))) return { seeded: false };

  // Insert settings using INSERT ... ON CONFLICT
  await db.run(
    `INSERT INTO settings (key, value_json, updated_at) VALUES (?, ?, ?)
     ON CONFLICT (key) DO UPDATE SET value_json=excluded.value_json, updated_at=excluded.updated_at`,
    "site", JSON.stringify(seedSite), nowIso()
  );
  await db.run(
    `INSERT INTO settings (key, value_json, updated_at) VALUES (?, ?, ?)
     ON CONFLICT (key) DO UPDATE SET value_json=excluded.value_json, updated_at=excluded.updated_at`,
    "homepage", JSON.stringify({
      heroTitle: "Engineering the Future of Natural Materials.",
      heroAccent: "Natural Materials.",
      heroDescription: seedSite.description,
      heroPrimaryLabel: "Explore Our Technologies",
      heroPrimaryHref: "/technology",
      heroSecondaryLabel: "View Products",
      heroSecondaryHref: "/products",
      aboutTitle: "From Natural Fibers to New Possibilities.",
      aboutBody: seedSite.description,
    }), nowIso()
  );

  // Insert main menus (only when empty, so restarts don't duplicate them)
  if (!(await has("menus"))) {
    // Header menus from navLinks
    for (let i = 0; i < navLinks.length; i++) {
      await db.run(
        `INSERT INTO menus (id, location, label, url, sort_order, is_enabled) VALUES (?, ?, ?, ?, ?, ?) ON CONFLICT (location, label, url) DO NOTHING`,
        id("mnu_"), "header", navLinks[i].label, navLinks[i].href, i, 1
      );
    }

    // Footer menus
    const footerLinks: [string, string][] = [
      ["About", "/about"],
      ["Products", "/products"],
      ["Technology & IP", "/technology"],
      ["News", "/news"],
      ["Contact", "/contact"],
      ["Privacy Policy", "/privacy-policy"],
      ["Terms & Conditions", "/terms"],
    ];
    for (let i = 0; i < footerLinks.length; i++) {
      await db.run(
        `INSERT INTO menus (id, location, label, url, sort_order, is_enabled) VALUES (?, ?, ?, ?, ?, ?) ON CONFLICT (location, label, url) DO NOTHING`,
        id("mnu_"), "footer", footerLinks[i][0], footerLinks[i][1], i, 1
      );
    }
  }

  // Insert pages with hero images (using for...of for proper async)
  // Guarded per-table and slug-conflict-tolerant so a partial/concurrent seed
  // can never crash the site with a duplicate-slug error.
  const pages: any[][] = [
    ["home", "Home", "Inspired by Nature, Made for Life.", "Engineering the Future of Natural Materials.", seedSite.description, null, "CANAVEDA | Natural Fiber Research & Development", seedSite.description, null, "published", nowIso(), nowIso()],
    ["about", "About", "About Canaveda", "Rooted in Nature. Driven by Science.", "Canaveda is a natural-fiber research and development company building the next generation of materials from regenerative fibers.", "https://images.unsplash.com/photo-1470058869958-2a77ade41c02?auto=format&fit=crop&w=1800&q=80", "About", "About Canaveda - Natural Fiber Research & Development", null, "published", nowIso(), nowIso()],
    ["natural-fibers", "Natural Fiber Platform", "Natural Fiber Platform", "Diverse Fibers. Infinite Possibilities.", "Canaveda builds a multi-fiber platform that turns regenerative natural resources into textiles, materials, ingredients and products.", "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&w=1800&q=80", "Natural Fiber Platform", "Canaveda natural fiber platform", null, "published", nowIso(), nowIso()],
    ["technology", "Technology & IP", "Technology & IP", "Building Intellectual Property From Nature.", "Canaveda develops material technologies and know-how across textiles, biomaterials, composites and food ingredients.", "https://images.unsplash.com/photo-1532187863486-abf9dbad1b69?auto=format&fit=crop&w=1800&q=80", "Technology & IP", "Canaveda technology and intellectual property", null, "published", nowIso(), nowIso()],
    ["products", "Products", "Products", "High-Performance Natural Materials for a Sustainable Future.", "From yarns and fabrics to biomaterials and food ingredients, Canaveda products are built on regenerative natural-fiber innovation.", null, "Products", "Canaveda products", null, "published", nowIso(), nowIso()],
    ["applications", "Applications", "Applications", "Natural Fibers. Engineered for Industry.", "Canaveda platforms serve diverse industries with natural-fiber materials, textiles and ingredients designed for real-world performance.", "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1800&q=80", "Applications", "Canaveda applications", null, "published", nowIso(), nowIso()],
    ["rd-lab", "R&D Lab", "R&D Lab", "Where Natural Fibers Become New Materials.", "Canaveda's research and development work connects fiber science, material formulation and application development under one platform.", "https://images.unsplash.com/photo-1532187863486-abf9dbad1b69?auto=format&fit=crop&w=1800&q=80", "R&D Lab", "Canaveda R&D Lab", null, "published", nowIso(), nowIso()],
    ["commercialization", "R&D to Commercialization", "R&D to Commercialization", "From Fiber to Market.", "Canaveda follows a structured innovation pipeline that turns regenerative natural fibers into validated, scalable solutions.", "https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&w=1800&q=80", "R&D to Commercialization", "Canaveda commercialization pipeline", null, "published", nowIso(), nowIso()],
    ["partnerships", "Partnerships", "Partnerships", "Partner With Canaveda", "Let's build the next generation of natural materials. We collaborate across the value chain to turn natural-fiber innovation into scalable solutions.", "https://images.unsplash.com/photo-1521737711867-e3b97375f902?auto=format&fit=crop&w=1800&q=80", "Partnerships", "Partner with Canaveda", null, "published", nowIso(), nowIso()],
    ["news", "News & Research", "News & Research", "Insights from the World of Natural Fibers.", "Research perspectives, material innovation stories and company updates from the Canaveda platform.", null, "News & Research", "Canaveda news and research", null, "published", nowIso(), nowIso()],
    ["contact", "Contact", "Contact", "Get in Touch.", "We'd love to hear from you. Whether you're exploring materials, partnership opportunities or research collaboration, the Canaveda team is here to connect.", "https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1800&q=80", "Contact", "Contact Canaveda", null, "published", nowIso(), nowIso()],
  ];

  if (!(await has("pages"))) {
    for (const p of pages) {
      const pid = id("pag_");
      const heroImageId = p[5] ? await upsertMediaFromUrl(p[5] as string, `${p[1]} hero image`, "pages", `${p[1] } hero`) : null;
      const inserted = await db.run(
        `INSERT INTO pages (id, slug, title, subtitle, hero_heading, hero_description, hero_image_id, seo_title, seo_description, og_image_id, status, updated_at, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?) ON CONFLICT (slug) DO NOTHING RETURNING id`,
        pid, p[0], p[1], p[2], p[3], p[4], heroImageId, p[6], p[7], null, "published", nowIso(), nowIso()
      );
      if (heroImageId && inserted.rows?.length) await useMedia(heroImageId, "page", pid, "hero_image");
    }
  }

  // Insert fibers with featured images
  if (!(await has("fibers"))) {
    const insFiber = db.prepare(`INSERT INTO fibers (id,name,slug,short_description,description,featured_image_id,gallery_json,properties_json,applications_json,processing_info,related_products_json,seo_title,seo_description,sort_order,status,created_at,updated_at) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?) ON CONFLICT (slug) DO NOTHING RETURNING id`);
    for (let index = 0; index < seedFibers.length; index++) {
      const f = seedFibers[index];
      const fid = id("fib_");
      const imgId = f.image ? await upsertMediaFromUrl(f.image, `${f.name} image`, "fibers", f.name) : null;
      const res = await insFiber.run(fid, f.name, f.slug, f.short, f.description, imgId, "[]", "[]", "[]", "", "[]", f.name, f.short, index, "published", nowIso(), nowIso());
      if (imgId && res.rows?.length) await useMedia(imgId, "fiber", fid, "featured_image");
    }
  }

  // Insert technologies with featured images
  if (!(await has("technologies"))) {
    const insTech = db.prepare(`INSERT INTO technologies (id,name,slug,short_description,description,featured_image_id,gallery_json,features_json,applications_json,research_info,development_stage,related_products_json,related_research_json,seo_title,seo_description,sort_order,status,created_at,updated_at) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?) ON CONFLICT (slug) DO NOTHING RETURNING id`);
    for (let index = 0; index < seedTech.length; index++) {
      const t = seedTech[index];
      const tid = id("tec_");
      const imgId = t.image ? await upsertMediaFromUrl(t.image, `${t.name} image`, "technologies", t.name) : null;
      const res = await insTech.run(tid, t.name, t.slug, t.short, t.description, imgId, "[]", JSON.stringify(t.features), JSON.stringify(t.applications), t.researchContext, "In development", JSON.stringify(t.relatedProducts), "[]", t.name, t.short, index, "published", nowIso(), nowIso());
      if (imgId && res.rows?.length) await useMedia(imgId, "technology", tid, "featured_image");
    }
  }

  // Insert products with featured images
  if (!(await has("products"))) {
    const insProd = db.prepare(`INSERT INTO products (id,name,slug,category,short_description,description,featured_image_id,gallery_json,specifications_json,material_composition,applications_json,related_tech_json,seo_title,seo_description,featured,sort_order,status,created_at,updated_at) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?) ON CONFLICT (slug) DO NOTHING RETURNING id`);
    for (let index = 0; index < seedProducts.length; index++) {
      const p = seedProducts[index];
      const pid = id("prd_");
      const imgId = p.image ? await upsertMediaFromUrl(p.image, `${p.name} image`, "products", p.name) : null;
      const res = await insProd.run(pid, p.name, p.slug, p.category, p.short, p.description, imgId, "[]", "[]", "", JSON.stringify(p.applications), JSON.stringify(p.relatedTech), p.name, p.short, index < 4 ? 1 : 0, index, "published", nowIso(), nowIso());
      if (imgId && res.rows?.length) await useMedia(imgId, "product", pid, "featured_image");
    }
    // Insert categories
    const insCat = db.prepare(`INSERT INTO categories (id,name,slug,type,sort_order) VALUES (?,?,?,?,?) ON CONFLICT (slug) DO NOTHING`);
    for (const c of productCategories) {
      await insCat.run(id("cat_"), c, c.toLowerCase().replace(/[^a-z0-9]+/g, "-"), "product", productCategories.indexOf(c));
    }
  }

  // Insert applications
  if (!(await has("applications"))) {
    const insApp = db.prepare(`INSERT INTO applications (id,name,slug,description,featured_image_id,materials_json,related_tech_json,uses_json,sort_order,status,created_at,updated_at) VALUES (?,?,?,?,?,?,?,?,?,?,?,?) ON CONFLICT (slug) DO NOTHING RETURNING id`);
    for (let index = 0; index < seedApps.length; index++) {
      const a = seedApps[index];
      const aid = id("app_");
      const imgId = a.image ? await upsertMediaFromUrl(a.image, `${a.name} image`, "applications", a.name) : null;
      const res = await insApp.run(aid, a.name, a.slug, a.description, imgId, JSON.stringify(a.materials), JSON.stringify(a.relatedTech), JSON.stringify(a.uses), index, "published", nowIso(), nowIso());
      if (imgId && res.rows?.length) await useMedia(imgId, "application", aid, "featured_image");
    }
  }

  // Insert news
  if (!(await has("news"))) {
    const insNews = db.prepare(`INSERT INTO news (id,title,slug,excerpt,content_json,featured_image_id,gallery_json,category,tags_json,author,published_at,seo_title,seo_description,og_image_id,status,created_at,updated_at) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?) ON CONFLICT (slug) DO NOTHING RETURNING id`);
    for (const a of seedArticles) {
      const nid = id("nws_");
      const imgId = a.image ? await upsertMediaFromUrl(a.image, `${a.title} image`, "news", a.title) : null;
      const res = await insNews.run(nid, a.title, a.slug, a.excerpt, JSON.stringify(a.content), imgId, "[]", a.category, "[]", "Canaveda", a.date, a.title, a.excerpt, null, "published", nowIso(), nowIso());
      if (imgId && res.rows?.length) await useMedia(imgId, "news", nid, "featured_image");
    }
  }

  // Insert logo media
  const logoId = await upsertMediaFromUrl("/logo/logo.jpeg", "Canaveda Logo", "branding", "Canaveda logo");
  await db.run(
    `INSERT INTO settings (key, value_json, updated_at) VALUES (?, ?, ?)
     ON CONFLICT (key) DO UPDATE SET value_json=excluded.value_json, updated_at=excluded.updated_at`,
    "branding", JSON.stringify({ logoMediaId: logoId }), nowIso()
  );

  return { seeded: true };
}

// Older seeds inserted content with a null featured_image_id, which made every
// card fall back to the same placeholder image. Backfill real images from the
// seed data for any row that still has no image. Safe to run on every boot.
type ImageSeedRow = { slug: string; name?: string; title?: string; image?: string };

const IMAGE_BACKFILL: {
  table: string;
  type: string;
  rows: ImageSeedRow[];
  label: (row: ImageSeedRow) => string;
}[] = [
  { table: "fibers", type: "fiber", rows: seedFibers, label: (r) => r.name || r.slug },
  { table: "technologies", type: "technology", rows: seedTech, label: (r) => r.name || r.slug },
  { table: "products", type: "product", rows: seedProducts, label: (r) => r.name || r.slug },
  { table: "applications", type: "application", rows: seedApps, label: (r) => r.name || r.slug },
  { table: "news", type: "news", rows: seedArticles, label: (r) => r.title || r.slug },
];

export async function backfillSeedImages() {
  for (const cfg of IMAGE_BACKFILL) {
    const missing = (await db.all(
      `SELECT id, slug FROM ${cfg.table} WHERE featured_image_id IS NULL`
    )) as any[];
    if (!missing.length) continue;

    const bySlug = new Map<string, ImageSeedRow>();
    for (const row of cfg.rows) bySlug.set(row.slug, row);

    for (const row of missing) {
      const seedRow = bySlug.get(row.slug);
      const image = seedRow?.image;
      if (!seedRow || !image) continue;

      const label = cfg.label(seedRow);
      const mediaId = await upsertMediaFromUrl(image, `${label} image`, cfg.table, label);
      await db.run(
        `UPDATE ${cfg.table} SET featured_image_id=? WHERE id=?`,
        mediaId,
        row.id
      );
      await useMedia(mediaId, cfg.type, row.id, "featured_image");
    }
  }
}