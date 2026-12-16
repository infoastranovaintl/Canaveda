import "server-only";

import {
  categories,
  collections,
  inventory,
  materials,
  media,
  productCollections,
  productMaterials,
  productMedia,
  productReviews,
  productVariants,
  products,
  users,
} from "@canaveda/database";
import { and, asc, desc, eq, inArray, or, sql } from "drizzle-orm";

import { getDb } from "@/lib/db";
import { materialImages } from "@/lib/material-images";

export interface StoreProductCard {
  id: string;
  name: string;
  slug: string;
  subtitle: string | null;
  categoryName: string | null;
  priceFromMinor: number | null;
  currency: string;
  imageUrl: string | null;
  imageAlt: string;
  inStock: boolean;
  materials: string[];
}

export interface StoreProductReview {
  id: string;
  rating: number;
  title: string;
  body: string;
  createdAt: Date;
  authorName: string;
}

export interface StoreProductDetail extends StoreProductCard {
  description: string | null;
  composition: string | null;
  careInstructions: string | null;
  countryOfOrigin: string | null;
  seoTitle: string | null;
  seoDescription: string | null;
  images: { id: string; url: string; alt: string }[];
  variants: {
    id: string;
    sku: string;
    title: string;
    priceMinor: number;
    currency: string;
    available: number;
  }[];
  collections: { name: string; slug: string }[];
  reviews: StoreProductReview[];
  reviewSummary: { average: number; count: number };
}

export interface StoreCollection {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  heroUrl: string | null;
  heroAlt: string;
  productCount: number;
}

export interface StoreMaterial {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  productCount: number;
}

const PUBLIC_IMAGE = and(
  eq(media.status, "ready"),
  eq(media.visibility, "public"),
  sql`${media.url} IS NOT NULL`,
);

async function productIdsForCollection(slug: string): Promise<string[] | null> {
  const [collection] = await getDb()
    .select({ id: collections.id })
    .from(collections)
    .where(and(eq(collections.slug, slug), eq(collections.status, "published")))
    .limit(1);

  if (!collection) {
    return null;
  }

  const rows = await getDb()
    .select({ productId: productCollections.productId })
    .from(productCollections)
    .where(eq(productCollections.collectionId, collection.id));

  return rows.map((row) => row.productId);
}

async function productIdsForMaterial(slug: string): Promise<string[] | null> {
  const [material] = await getDb()
    .select({ id: materials.id })
    .from(materials)
    .where(eq(materials.slug, slug))
    .limit(1);

  if (!material) {
    return null;
  }

  const rows = await getDb()
    .select({ productId: productMaterials.productId })
    .from(productMaterials)
    .where(eq(productMaterials.materialId, material.id));

  return rows.map((row) => row.productId);
}

export async function getStoreProductCards(
  options: {
    collectionSlug?: string;
    materialSlug?: string;
    featuredOnly?: boolean;
    query?: string;
    limit?: number;
    offset?: number;
    sort?: "featured" | "newest";
  } = {},
): Promise<StoreProductCard[]> {
  const conditions = [eq(products.status, "active")];

  if (options.featuredOnly) {
    conditions.push(eq(products.featured, true));
  }

  if (options.query?.trim()) {
    const pattern = `%${options.query.trim()}%`;
    conditions.push(
      or(
        sql`${products.name} ILIKE ${pattern}`,
        sql`${products.subtitle} ILIKE ${pattern}`,
        sql`exists (select 1 from product_materials pm join materials m on m.id = pm.material_id where pm.product_id = ${products.id} and m.name ILIKE ${pattern})`,
      )!,
    );
  }

  if (options.collectionSlug) {
    const ids = await productIdsForCollection(options.collectionSlug);

    if (!ids || ids.length === 0) {
      return [];
    }

    conditions.push(inArray(products.id, ids));
  }

  if (options.materialSlug) {
    const ids = await productIdsForMaterial(options.materialSlug);

    if (!ids || ids.length === 0) {
      return [];
    }

    conditions.push(inArray(products.id, ids));
  }

  const limit = Math.min(options.limit ?? 24, 100);
  const offset = Math.max(options.offset ?? 0, 0);

  const orderBy =
    options.sort === "newest"
      ? [desc(products.createdAt), desc(products.featured), asc(products.name)]
      : [desc(products.featured), asc(products.name)];

  const rows = await getDb()
    .select({
      id: products.id,
      name: products.name,
      slug: products.slug,
      subtitle: products.subtitle,
      categoryName: categories.name,
    })
    .from(products)
    .leftJoin(categories, eq(categories.id, products.categoryId))
    .where(and(...conditions))
    .orderBy(...orderBy)
    .limit(limit)
    .offset(offset);

  if (rows.length === 0) {
    return [];
  }

  const ids = rows.map((row) => row.id);
  const [variantRows, mediaRows, materialRows] = await Promise.all([
    getDb()
      .select({
        productId: productVariants.productId,
        priceMinor: productVariants.priceMinor,
        currency: productVariants.currency,
        quantity: inventory.quantity,
      })
      .from(productVariants)
      .leftJoin(inventory, eq(inventory.variantId, productVariants.id))
      .where(and(inArray(productVariants.productId, ids), eq(productVariants.active, true))),
    getDb()
      .select({
        productId: productMedia.productId,
        url: media.url,
        alt: media.alt,
      })
      .from(productMedia)
      .innerJoin(media, eq(media.id, productMedia.mediaId))
      .where(and(inArray(productMedia.productId, ids), PUBLIC_IMAGE))
      .orderBy(asc(productMedia.position)),
    getDb()
      .select({ productId: productMaterials.productId, name: materials.name })
      .from(productMaterials)
      .innerJoin(materials, eq(materials.id, productMaterials.materialId))
      .where(inArray(productMaterials.productId, ids))
      .orderBy(asc(materials.name)),
  ]);

  return rows.map((row) => {
    const variants = variantRows.filter((variant) => variant.productId === row.id);
    const first = variants[0];
    const image = mediaRows.find((item) => item.productId === row.id);

    return {
      id: row.id,
      name: row.name,
      slug: row.slug,
      subtitle: row.subtitle,
      categoryName: row.categoryName,
      priceFromMinor: first ? Math.min(...variants.map((variant) => variant.priceMinor)) : null,
      currency: first?.currency ?? "",
      imageUrl: image?.url ?? null,
      imageAlt: image?.alt || row.name,
      inStock: variants.some((variant) => (variant.quantity ?? 0) > 0),
      materials: materialRows
        .filter((material) => material.productId === row.id)
        .map((material) => material.name),
    };
  });
}

export async function getStoreProduct(slug: string): Promise<StoreProductDetail | null> {
  const [product] = await getDb()
    .select({
      id: products.id,
      name: products.name,
      slug: products.slug,
      subtitle: products.subtitle,
      description: products.description,
      composition: products.composition,
      careInstructions: products.careInstructions,
      countryOfOrigin: products.countryOfOrigin,
      seoTitle: products.seoTitle,
      seoDescription: products.seoDescription,
      categoryName: categories.name,
    })
    .from(products)
    .leftJoin(categories, eq(categories.id, products.categoryId))
    .where(and(eq(products.slug, slug), eq(products.status, "active")))
    .limit(1);

  if (!product) {
    return null;
  }

  const [variantRows, mediaRows, materialRows, collectionRows, reviewRows] = await Promise.all([
    getDb()
      .select({
        id: productVariants.id,
        sku: productVariants.sku,
        title: productVariants.title,
        priceMinor: productVariants.priceMinor,
        currency: productVariants.currency,
        quantity: inventory.quantity,
      })
      .from(productVariants)
      .leftJoin(inventory, eq(inventory.variantId, productVariants.id))
      .where(and(eq(productVariants.productId, product.id), eq(productVariants.active, true)))
      .orderBy(asc(productVariants.position), asc(productVariants.createdAt)),
    getDb()
      .select({ id: media.id, url: media.url, alt: media.alt })
      .from(productMedia)
      .innerJoin(media, eq(media.id, productMedia.mediaId))
      .where(and(eq(productMedia.productId, product.id), PUBLIC_IMAGE))
      .orderBy(asc(productMedia.position)),
    getDb()
      .select({ name: materials.name })
      .from(productMaterials)
      .innerJoin(materials, eq(materials.id, productMaterials.materialId))
      .where(eq(productMaterials.productId, product.id))
      .orderBy(asc(materials.name)),
    getDb()
      .select({ name: collections.name, slug: collections.slug })
      .from(productCollections)
      .innerJoin(collections, eq(collections.id, productCollections.collectionId))
      .where(and(eq(productCollections.productId, product.id), eq(collections.status, "published")))
      .orderBy(asc(collections.position)),
    getDb()
      .select({
        id: productReviews.id,
        rating: productReviews.rating,
        title: productReviews.title,
        body: productReviews.body,
        createdAt: productReviews.createdAt,
        authorName: users.name,
      })
      .from(productReviews)
      .innerJoin(users, eq(users.id, productReviews.userId))
      .where(eq(productReviews.productId, product.id))
      .orderBy(desc(productReviews.createdAt))
      .limit(50),
  ]);

  const images = mediaRows.flatMap((image) =>
    image.url ? [{ id: image.id, url: image.url, alt: image.alt || product.name }] : [],
  );
  const first = variantRows[0];
  const reviewCount = reviewRows.length;
  const reviewAverage =
    reviewCount > 0 ? reviewRows.reduce((sum, r) => sum + r.rating, 0) / reviewCount : 0;

  return {
    ...product,
    priceFromMinor: first ? Math.min(...variantRows.map((variant) => variant.priceMinor)) : null,
    currency: first?.currency ?? "",
    imageUrl: images[0]?.url ?? null,
    imageAlt: images[0]?.alt ?? product.name,
    inStock: variantRows.some((variant) => (variant.quantity ?? 0) > 0),
    materials: materialRows.map((material) => material.name),
    images,
    variants: variantRows.map((variant) => ({
      id: variant.id,
      sku: variant.sku,
      title: variant.title,
      priceMinor: variant.priceMinor,
      currency: variant.currency,
      available: Math.max(0, variant.quantity ?? 0),
    })),
    collections: collectionRows,
    reviews: reviewRows.map((r) => ({
      id: r.id,
      rating: r.rating,
      title: r.title || "",
      body: r.body || "",
      createdAt: r.createdAt,
      authorName: r.authorName || "Customer",
    })),
    reviewSummary: { average: reviewAverage, count: reviewCount },
  };
}

async function heroImages(ids: string[]): Promise<Map<string, { url: string; alt: string }>> {
  if (ids.length === 0) {
    return new Map();
  }

  const rows = await getDb()
    .select({ id: media.id, url: media.url, alt: media.alt })
    .from(media)
    .where(and(inArray(media.id, ids), PUBLIC_IMAGE));

  return new Map(
    rows.flatMap((row) => (row.url ? [[row.id, { url: row.url, alt: row.alt }] as const] : [])),
  );
}

export async function getPublishedCollections(): Promise<StoreCollection[]> {
  const rows = await getDb()
    .select({
      id: collections.id,
      name: collections.name,
      slug: collections.slug,
      description: collections.description,
      heroMediaId: collections.heroMediaId,
    })
    .from(collections)
    .where(eq(collections.status, "published"))
    .orderBy(asc(collections.position), asc(collections.name));

  if (rows.length === 0) {
    return [];
  }

  const [heros, counts] = await Promise.all([
    heroImages(rows.flatMap((row) => (row.heroMediaId ? [row.heroMediaId] : []))),
    getDb()
      .select({
        collectionId: productCollections.collectionId,
        count: sql<number>`count(*)::int`,
      })
      .from(productCollections)
      .innerJoin(products, eq(products.id, productCollections.productId))
      .where(
        and(
          inArray(
            productCollections.collectionId,
            rows.map((row) => row.id),
          ),
          eq(products.status, "active"),
        ),
      )
      .groupBy(productCollections.collectionId),
  ]);

  return rows.map((row) => {
    const hero = row.heroMediaId ? heros.get(row.heroMediaId) : undefined;
    const materialKey = Object.keys(materialImages).find((key) => row.slug.includes(key));
    const fallback = materialKey ? materialImages[materialKey] : undefined;

    return {
      id: row.id,
      name: row.name,
      slug: row.slug,
      description: row.description,
      heroUrl: hero?.url ?? fallback?.src ?? null,
      heroAlt: hero?.alt || fallback?.alt || row.name,
      productCount: counts.find((count) => count.collectionId === row.id)?.count ?? 0,
    };
  });
}

export async function getPublishedCollection(slug: string): Promise<StoreCollection | null> {
  const all = await getPublishedCollections();
  return all.find((collection) => collection.slug === slug) ?? null;
}

export async function getStoreMaterials(): Promise<StoreMaterial[]> {
  const rows = await getDb()
    .select({
      id: materials.id,
      name: materials.name,
      slug: materials.slug,
      description: materials.description,
    })
    .from(materials)
    .orderBy(asc(materials.name));

  if (rows.length === 0) {
    return [];
  }

  const counts = await getDb()
    .select({
      materialId: productMaterials.materialId,
      count: sql<number>`count(*)::int`,
    })
    .from(productMaterials)
    .innerJoin(products, eq(products.id, productMaterials.productId))
    .where(
      and(
        inArray(
          productMaterials.materialId,
          rows.map((row) => row.id),
        ),
        eq(products.status, "active"),
      ),
    )
    .groupBy(productMaterials.materialId);

  return rows.map((row) => ({
    ...row,
    productCount: counts.find((count) => count.materialId === row.id)?.count ?? 0,
  }));
}

export async function getStoreMaterial(slug: string): Promise<StoreMaterial | null> {
  const all = await getStoreMaterials();
  return all.find((material) => material.slug === slug) ?? null;
}
