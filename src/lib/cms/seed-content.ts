export const runtime = "nodejs";
import { ensureDb } from "./schema";
import { db, nowIso, id } from "./db";
import { products as seedProducts, productCategories } from "@/data/products";
import { technologies as seedTech } from "@/data/technologies";
import { fibers as seedFibers, site as seedSite, navLinks } from "@/data/site";
import { applications as seedApps, articles as seedArticles } from "@/data/content";

function has(table: string) { return ((db.prepare(`SELECT COUNT(*) as c FROM ${table}`).get() as any).c as number) > 0; }
function upsertMediaFromUrl(url: string, title: string, category: string, alt = "") {
  const existing = db.prepare(`SELECT id FROM media WHERE url=?`).get(url) as any;
  if (existing) return existing.id as string;
  const mid = id("med_");
  const name = title.toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0,50) || "image";
  db.prepare(`INSERT INTO media (id,title,alt_text,description,category,tags,file_name,original_name,mime_type,file_size,width,height,storage_driver,storage_path,url,uploaded_by,created_at,updated_at)
    VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`).run(
      mid, title, alt || title, `Seeded from existing website reference`, category, "[]", name, name, "image/remote", 0, null, null, "remote", url, url, null, nowIso(), nowIso()
  );
  return mid;
}
function useMedia(mediaId: string, entityType: string, entityId: string, field: string) {
  db.prepare(`INSERT OR IGNORE INTO media_usages (id,media_id,entity_type,entity_id,field,created_at) VALUES (?,?,?,?,?,?)`).run(id("mus_"), mediaId, entityType, entityId, field, nowIso());
}

export function seedCmsContent() {
  ensureDb();
  const already = has("pages");
  if (already && has("products") && has("technologies") && has("news") && has("fibers") && has("applications")) return { seeded: false };
  const set = db.prepare(`INSERT OR REPLACE INTO settings (key,value_json,updated_at) VALUES (?,?,?)`);

  if (!already) {
    set.run("site", JSON.stringify(seedSite), nowIso());
    set.run("homepage", JSON.stringify({
      heroTitle: "Engineering the Future of Natural Materials.",
      heroAccent: "Natural Materials.",
      heroDescription: seedSite.description,
      heroPrimaryLabel: "Explore Our Technologies",
      heroPrimaryHref: "/technology",
      heroSecondaryLabel: "View Products",
      heroSecondaryHref: "/products",
      aboutTitle: "From Natural Fibers to New Possibilities.",
      aboutBody: seedSite.description,
    }), nowIso());
    const insMenu = db.prepare(`INSERT INTO menus (id,location,label,url,sort_order,is_enabled) VALUES (?,?,?,?,?,?)`);
    navLinks.forEach((n, i) => insMenu.run(id("mnu_"), "header", n.label, n.href, i, 1));
    const footer = [["About","/about"],["Products","/products"],["Technology & IP","/technology"],["News","/news"],["Contact","/contact"],["Privacy Policy","/privacy-policy"],["Terms & Conditions","/terms"]];
    footer.forEach((n,i)=>insMenu.run(id("mnu_"),"footer",n[0],n[1],i,1));

    const insPage = db.prepare(`INSERT INTO pages (id,slug,title,subtitle,hero_heading,hero_description,hero_image_id,seo_title,seo_description,og_image_id,status,updated_at,created_at) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)`);
    const pages = [
      ["home","Home","Inspired by Nature, Made for Life.","Engineering the Future of Natural Materials.",seedSite.description,null,"CANAVEDA | Natural Fiber Research & Development",seedSite.description,null],
      ["about","About","About Canaveda","Rooted in Nature. Driven by Science.","Canaveda is a natural-fiber research and development company building the next generation of materials from regenerative fibers.", "https://images.unsplash.com/photo-1470058869958-2a77ade41c02?auto=format&fit=crop&w=1800&q=80","About","About Canaveda - Natural Fiber Research & Development",null],
      ["natural-fibers","Natural Fiber Platform","Natural Fiber Platform","Diverse Fibers. Infinite Possibilities.","Canaveda builds a multi-fiber platform that turns regenerative natural resources into textiles, materials, ingredients and products.","https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&w=1800&q=80","Natural Fiber Platform","Canaveda natural fiber platform",null],
      ["technology","Technology & IP","Technology & IP","Building Intellectual Property From Nature.","Canaveda develops material technologies and know-how across textiles, biomaterials, composites and food ingredients.","https://images.unsplash.com/photo-1532187863486-abf9dbad1b69?auto=format&fit=crop&w=1800&q=80","Technology & IP","Canaveda technology and intellectual property",null],
      ["products","Products","Products","High-Performance Natural Materials for a Sustainable Future.","From yarns and fabrics to biomaterials and food ingredients, Canaveda products are built on regenerative natural-fiber innovation.",null,"Products","Canaveda products",null],
      ["applications","Applications","Applications","Natural Fibers. Engineered for Industry.","Canaveda platforms serve diverse industries with natural-fiber materials, textiles and ingredients designed for real-world performance.","https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1800&q=80","Applications","Canaveda applications",null],
      ["rd-lab","R&D Lab","R&D Lab","Where Natural Fibers Become New Materials.","Canaveda's research and development work connects fiber science, material formulation and application development under one platform.","https://images.unsplash.com/photo-1532187863486-abf9dbad1b69?auto=format&fit=crop&w=1800&q=80","R&D Lab","Canaveda R&D Lab",null],
      ["commercialization","R&D to Commercialization","R&D to Commercialization","From Fiber to Market.","Canaveda follows a structured innovation pipeline that turns regenerative natural fibers into validated, scalable solutions.","https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&w=1800&q=80","R&D to Commercialization","Canaveda commercialization pipeline",null],
      ["partnerships","Partnerships","Partnerships","Partner With Canaveda","Let's build the next generation of natural materials. We collaborate across the value chain to turn natural-fiber innovation into scalable solutions.","https://images.unsplash.com/photo-1521737711867-e3b97375f902?auto=format&fit=crop&w=1800&q=80","Partnerships","Partner with Canaveda",null],
      ["news","News & Research","News & Research","Insights from the World of Natural Fibers.","Research perspectives, material innovation stories and company updates from the Canaveda platform.",null,"News & Research","Canaveda news and research",null],
      ["contact","Contact","Contact","Get in Touch.","We'd love to hear from you. Whether you're exploring materials, partnership opportunities or research collaboration, the Canaveda team is here to connect.","https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1800&q=80","Contact","Contact Canaveda",null],
    ] as const;
    for (const p of pages) {
      const pid = id("pag_");
      const heroImageId = p[5] ? upsertMediaFromUrl(p[5] as string, `${p[1]} hero image`, "pages", `${p[1]} hero`) : null;
      insPage.run(pid, p[0], p[1], p[2], p[3], p[4], heroImageId, p[6], p[7], null, "published", nowIso(), nowIso());
      if (heroImageId) useMedia(heroImageId, "page", pid, "hero_image");
    }
  }

  if (!has("fibers")) {
    const insFiber = db.prepare(`INSERT INTO fibers (id,name,slug,short_description,description,featured_image_id,gallery_json,properties_json,applications_json,processing_info,related_products_json,seo_title,seo_description,sort_order,status,created_at,updated_at) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`);
    seedFibers.forEach((f, i) => {
      const fid = id("fib_");
      const img = upsertMediaFromUrl(f.image, `${f.name} fiber image`, "fibers", f.name);
      insFiber.run(fid, f.name, f.slug, f.short, f.description, img, "[]", "[]", "[]", "", "[]", f.name, f.short, i, "published", nowIso(), nowIso());
      useMedia(img, "fiber", fid, "featured_image");
    });
  }

  if (!has("technologies")) {
    const insTech = db.prepare(`INSERT INTO technologies (id,name,slug,short_description,description,featured_image_id,gallery_json,features_json,applications_json,research_info,development_stage,related_products_json,related_research_json,seo_title,seo_description,sort_order,status,created_at,updated_at) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`);
    seedTech.forEach((t, i) => {
      const tid = id("tec_");
      const img = upsertMediaFromUrl(t.image, `${t.name} technology image`, "technologies", t.name);
      insTech.run(tid, t.name, t.slug, t.short, t.description, img, "[]", JSON.stringify(t.features), JSON.stringify(t.applications), t.researchContext, "In development", JSON.stringify(t.relatedProducts), "[]", t.name, t.short, i, "published", nowIso(), nowIso());
      useMedia(img, "technology", tid, "featured_image");
    });
  }

  if (!has("products")) {
    const insProd = db.prepare(`INSERT INTO products (id,name,slug,category,short_description,description,featured_image_id,gallery_json,specifications_json,material_composition,applications_json,related_tech_json,seo_title,seo_description,featured,sort_order,status,created_at,updated_at) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`);
    seedProducts.forEach((p, i) => {
      const pid = id("prd_");
      const img = upsertMediaFromUrl(p.image, `${p.name} product image`, "products", p.name);
      insProd.run(pid, p.name, p.slug, p.category, p.short, p.description, img, "[]", "[]", "", JSON.stringify(p.applications), JSON.stringify(p.relatedTech), p.name, p.short, i < 4 ? 1 : 0, i, "published", nowIso(), nowIso());
      useMedia(img, "product", pid, "featured_image");
    });
    const insCat = db.prepare(`INSERT INTO categories (id,name,slug,type,sort_order) VALUES (?,?,?,?,?)`);
    productCategories.forEach((c,i)=>insCat.run(id("cat_"), c, c.toLowerCase().replace(/[^a-z0-9]+/g,'-'), 'product', i));
  }

  if (!has("applications")) {
    const insApp = db.prepare(`INSERT INTO applications (id,name,slug,description,featured_image_id,materials_json,related_tech_json,uses_json,sort_order,status,created_at,updated_at) VALUES (?,?,?,?,?,?,?,?,?,?,?,?)`);
    seedApps.forEach((a,i)=>{
      const aid=id("app_"); const img=upsertMediaFromUrl(a.image, `${a.name} application image`, "applications", a.name);
      insApp.run(aid,a.name,a.slug,a.description,img,JSON.stringify(a.materials),JSON.stringify(a.relatedTech),JSON.stringify(a.uses),i,'published',nowIso(),nowIso());
      useMedia(img,'application',aid,'featured_image');
    });
  }

  if (!has("news")) {
    const insNews = db.prepare(`INSERT INTO news (id,title,slug,excerpt,content_json,featured_image_id,gallery_json,category,tags_json,author,published_at,seo_title,seo_description,og_image_id,status,created_at,updated_at) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`);
    seedArticles.forEach((a)=>{
      const nid=id("nws_"); const img=upsertMediaFromUrl(a.image, `${a.title} image`, "news", a.title);
      insNews.run(nid,a.title,a.slug,a.excerpt,JSON.stringify(a.content),img,'[]',a.category,'[]','Canaveda',a.date,a.title,a.excerpt,img,'published',nowIso(),nowIso());
      useMedia(img,'news',nid,'featured_image');
    });
  }

  const logoId = upsertMediaFromUrl('/logo/logo.jpeg','Canaveda Logo','branding','Canaveda logo');
  set.run('branding', JSON.stringify({ logoMediaId: logoId }), nowIso());
  return { seeded: true };
}

