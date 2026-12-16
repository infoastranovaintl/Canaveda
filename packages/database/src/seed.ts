import { sql, type SQL } from "drizzle-orm";

export const materialSeed = [
  {
    slug: "hemp",
    name: "Hemp",
    family: "Bast fibre",
    description: "Strong, durable and suited to textiles and cordage.",
  },
  {
    slug: "nettle",
    name: "Nettle",
    family: "Bast fibre",
    description: "Fine, soft and historically used in Himalayan cloth.",
  },
  {
    slug: "flax",
    name: "Flax",
    family: "Bast fibre",
    description: "The plant behind linen; crisp, absorbent and long-wearing.",
  },
  {
    slug: "banana",
    name: "Banana",
    family: "Leaf fibre",
    description: "A soft fibre recovered from the stems of banana plants.",
  },
  {
    slug: "cotton",
    name: "Cotton",
    family: "Seed fibre",
    description: "Soft and breathable, used in everyday woven and knitted cloth.",
  },
  {
    slug: "wool",
    name: "Wool",
    family: "Animal fibre",
    description: "Warm, resilient and naturally insulating.",
  },
] as const;

type ProductSeed = {
  slug: string;
  name: string;
  subtitle: string;
  description: string;
  category: string;
  materialSlug: string;
  priceMinor: number;
  compareAtPriceMinor?: number;
  stock: number;
  featured?: boolean;
};

const categorySeed = [
  { slug: "apparel", name: "Apparel", description: "Everyday garments made from natural fibres." },
  { slug: "home", name: "Home", description: "Natural-fibre pieces for living spaces." },
  {
    slug: "accessories",
    name: "Accessories",
    description: "Small goods made with care and useful materials.",
  },
  { slug: "bags", name: "Bags", description: "Carry goods woven and stitched for daily use." },
  { slug: "textiles", name: "Textiles", description: "Yardage, throws and fabric-led pieces." },
] as const;

const collectionSeed = [
  {
    slug: "everyday-hemp",
    name: "Everyday Hemp",
    description: "Durable hemp pieces made for daily use.",
    materialSlug: "hemp",
  },
  {
    slug: "nettle-essentials",
    name: "Nettle Essentials",
    description: "Light, textured nettle pieces with a calm hand.",
    materialSlug: "nettle",
  },
  {
    slug: "flax-living",
    name: "Flax Living",
    description: "Crisp flax and linen-inspired pieces for home and wear.",
    materialSlug: "flax",
  },
  {
    slug: "banana-fibre-edit",
    name: "Banana Fibre Edit",
    description: "Soft banana-fibre pieces with natural character.",
    materialSlug: "banana",
  },
  {
    slug: "cotton-comfort",
    name: "Cotton Comfort",
    description: "Breathable cotton essentials for everyday comfort.",
    materialSlug: "cotton",
  },
  {
    slug: "wool-warmth",
    name: "Wool Warmth",
    description: "Warm wool layers and textiles for colder days.",
    materialSlug: "wool",
  },
] as const;

const productTypes = [
  { suffix: "field-shirt", label: "Field Shirt", category: "apparel", base: 4200 },
  { suffix: "wrap-scarf", label: "Wrap Scarf", category: "accessories", base: 2600 },
  { suffix: "tote-bag", label: "Tote Bag", category: "bags", base: 3200 },
  { suffix: "cushion-cover", label: "Cushion Cover", category: "home", base: 2400 },
  { suffix: "throw-blanket", label: "Throw Blanket", category: "home", base: 6800 },
  { suffix: "table-runner", label: "Table Runner", category: "home", base: 2800 },
  { suffix: "journal-cover", label: "Journal Cover", category: "accessories", base: 1800 },
  { suffix: "market-bag", label: "Market Bag", category: "bags", base: 3000 },
  { suffix: "lounge-pants", label: "Lounge Pants", category: "apparel", base: 4600 },
  { suffix: "utility-jacket", label: "Utility Jacket", category: "apparel", base: 7600 },
  { suffix: "pouch", label: "Pouch", category: "accessories", base: 1600 },
  { suffix: "bed-runner", label: "Bed Runner", category: "textiles", base: 5200 },
  { suffix: "woven-coaster-set", label: "Woven Coaster Set", category: "home", base: 1400 },
  { suffix: "daypack", label: "Daypack", category: "bags", base: 5400 },
  { suffix: "kimono-jacket", label: "Kimono Jacket", category: "apparel", base: 7200 },
  { suffix: "yardage", label: "Yardage", category: "textiles", base: 2200 },
  { suffix: "cap", label: "Cap", category: "accessories", base: 1900 },
] as const;

function titleCase(s: string) {
  return s.replace(/\b\w/g, (m) => m.toUpperCase());
}

function makeProducts(): ProductSeed[] {
  const out: ProductSeed[] = [];
  for (const material of materialSeed) {
    productTypes.forEach((type, i) => {
      const n = i + 1;
      const name = `${material.name} ${type.label}`;
      const slug = `${material.slug}-${type.suffix}`;
      const priceMinor = (type.base + (n % 5) * 350) * 100; // NPR paisa? store uses minor units
      out.push({
        slug,
        name,
        subtitle: `${material.family} / ${titleCase(type.category)}`,
        description: `A ${type.label.toLowerCase()} made with ${material.name.toLowerCase()} fibre. Designed for everyday use with a calm, durable finish.`,
        category: type.category,
        materialSlug: material.slug,
        priceMinor,
        compareAtPriceMinor: n % 4 === 0 ? Math.round(priceMinor * 1.15) : undefined,
        stock: 8 + ((n * 3 + material.slug.length) % 28),
        featured: n <= 2,
      });
    });
  }
  return out;
}

export const productSeed = makeProducts();

export interface SeedExecutor {
  execute: (query: SQL) => Promise<unknown>;
}

/**
 * Seed reference data and demo catalogue data. Safe to run repeatedly.
 */
export async function seedDatabase(db: SeedExecutor): Promise<void> {
  await db.execute(sql`
    INSERT INTO store_settings (key, value)
    VALUES (
      'store',
      ${JSON.stringify({
        currency: "NPR",
        checkoutEnabled: true,
        codEnabled: true,
        shippingFlatMinor: 0,
        taxRateBasisPoints: 0,
        supportEmail: "",
      })}::jsonb
    )
    ON CONFLICT (key) DO NOTHING
  `);

  for (const [index, material] of materialSeed.entries()) {
    await db.execute(sql`
      INSERT INTO materials (slug, name, family, description, position)
      VALUES (${material.slug}, ${material.name}, ${material.family}, ${material.description}, ${index})
      ON CONFLICT (slug) DO UPDATE SET
        name = EXCLUDED.name,
        family = EXCLUDED.family,
        description = EXCLUDED.description,
        position = EXCLUDED.position,
        updated_at = now()
    `);
  }

  for (const [index, cat] of categorySeed.entries()) {
    await db.execute(sql`
      INSERT INTO categories (id, name, slug, description, position)
      VALUES (md5(${`category:${cat.slug}`})::uuid, ${cat.name}, ${cat.slug}, ${cat.description}, ${index})
      ON CONFLICT (slug) DO UPDATE SET
        name = EXCLUDED.name,
        description = EXCLUDED.description,
        position = EXCLUDED.position,
        updated_at = now()
    `);
  }

  for (const [index, col] of collectionSeed.entries()) {
    await db.execute(sql`
      INSERT INTO collections (id, name, slug, description, status, position, published_at)
      VALUES (
        md5(${`collection:${col.slug}`})::uuid,
        ${col.name},
        ${col.slug},
        ${col.description},
        'published',
        ${index},
        now()
      )
      ON CONFLICT (slug) DO UPDATE SET
        name = EXCLUDED.name,
        description = EXCLUDED.description,
        status = EXCLUDED.status,
        position = EXCLUDED.position,
        published_at = COALESCE(collections.published_at, EXCLUDED.published_at),
        updated_at = now()
    `);
  }

  for (const [index, product] of productSeed.entries()) {
    const productId = sql`md5(${`product:${product.slug}`})::uuid`;
    const variantId = sql`md5(${`variant:${product.slug}:default`})::uuid`;
    const sku = `CAN-${product.slug.toUpperCase().replace(/[^A-Z0-9]+/g, "-")}`;

    await db.execute(sql`
      INSERT INTO products (
        id, category_id, name, slug, subtitle, description, composition, care_instructions, country_of_origin,
        status, featured, seo_title, seo_description, published_at
      )
      VALUES (
        ${productId},
        (SELECT id FROM categories WHERE slug = ${product.category} LIMIT 1),
        ${product.name},
        ${product.slug},
        ${product.subtitle},
        ${product.description},
        ${titleCase(product.materialSlug) + " fibre"},
        ${"Hand wash cold or gentle cycle. Dry in shade. Do not bleach."},
        ${"Nepal"},
        'active',
        ${product.featured ?? false},
        ${product.name},
        ${product.description},
        now()
      )
      ON CONFLICT (slug) DO UPDATE SET
        category_id = EXCLUDED.category_id,
        name = EXCLUDED.name,
        subtitle = EXCLUDED.subtitle,
        description = EXCLUDED.description,
        composition = EXCLUDED.composition,
        care_instructions = EXCLUDED.care_instructions,
        country_of_origin = EXCLUDED.country_of_origin,
        status = EXCLUDED.status,
        featured = EXCLUDED.featured,
        seo_title = EXCLUDED.seo_title,
        seo_description = EXCLUDED.seo_description,
        published_at = COALESCE(products.published_at, EXCLUDED.published_at),
        updated_at = now()
    `);

    await db.execute(sql`
      INSERT INTO product_variants (id, product_id, sku, title, price_minor, compare_at_price_minor, currency, position, active)
      VALUES (${variantId}, ${productId}, ${sku}, ${"Default"}, ${product.priceMinor}, ${product.compareAtPriceMinor ?? null}, ${"NPR"}, 0, true)
      ON CONFLICT (sku) DO UPDATE SET
        product_id = EXCLUDED.product_id,
        title = EXCLUDED.title,
        price_minor = EXCLUDED.price_minor,
        compare_at_price_minor = EXCLUDED.compare_at_price_minor,
        currency = EXCLUDED.currency,
        active = EXCLUDED.active,
        updated_at = now()
    `);

    await db.execute(sql`
      INSERT INTO inventory (variant_id, quantity, reserved, safety_stock)
      VALUES (${variantId}, ${product.stock}, 0, 2)
      ON CONFLICT (variant_id) DO UPDATE SET
        quantity = EXCLUDED.quantity,
        safety_stock = EXCLUDED.safety_stock,
        updated_at = now()
    `);

    await db.execute(sql`
      INSERT INTO product_materials (product_id, material_id, position)
      SELECT ${productId}, m.id, 0
      FROM materials m WHERE m.slug = ${product.materialSlug}
      ON CONFLICT (product_id, material_id) DO UPDATE SET position = EXCLUDED.position
    `);

    const collectionSlug =
      product.materialSlug === "hemp"
        ? "everyday-hemp"
        : product.materialSlug === "nettle"
          ? "nettle-essentials"
          : product.materialSlug === "flax"
            ? "flax-living"
            : product.materialSlug === "banana"
              ? "banana-fibre-edit"
              : product.materialSlug === "cotton"
                ? "cotton-comfort"
                : "wool-warmth";

    await db.execute(sql`
      INSERT INTO product_collections (product_id, collection_id, position)
      SELECT ${productId}, c.id, ${index}
      FROM collections c WHERE c.slug = ${collectionSlug}
      ON CONFLICT (product_id, collection_id) DO UPDATE SET position = EXCLUDED.position
    `);
  }
}
