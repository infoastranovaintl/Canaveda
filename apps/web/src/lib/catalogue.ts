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
  productVariants,
  products,
} from "@canaveda/database";
import { and, asc, count, desc, eq, ilike, inArray, ne, or, type SQL } from "drizzle-orm";

import { getDb } from "./db";
import type {
  CatalogueCounts,
  CatalogueOptions,
  CategoryListItem,
  CollectionListItem,
  ProductEditorData,
  ProductListItem,
  ProductStatus,
  VariantItem,
} from "./catalogue-types";

const PRODUCT_STATUSES: readonly ProductStatus[] = ["draft", "active", "archived"];

export async function getCatalogueOptions(): Promise<CatalogueOptions> {
  const db = getDb();
  const [categoryRows, materialRows, collectionRows, mediaRows] = await Promise.all([
    db
      .select({ id: categories.id, name: categories.name })
      .from(categories)
      .orderBy(asc(categories.position), asc(categories.name)),
    db
      .select({ id: materials.id, name: materials.name })
      .from(materials)
      .orderBy(asc(materials.position), asc(materials.name)),
    db
      .select({ id: collections.id, name: collections.name, status: collections.status })
      .from(collections)
      .where(ne(collections.status, "archived"))
      .orderBy(asc(collections.position), asc(collections.name)),
    db
      .select({
        id: media.id,
        alt: media.alt,
        width: media.width,
        height: media.height,
      })
      .from(media)
      .where(and(eq(media.status, "ready"), eq(media.visibility, "public")))
      .orderBy(asc(media.pathname))
      .limit(500),
  ]);

  return {
    categories: categoryRows,
    materials: materialRows,
    collections: collectionRows,
    media: mediaRows,
  };
}

export async function getProductList(filters: {
  status?: string;
  query?: string;
  page?: number;
  pageSize?: number;
}): Promise<{
  items: ProductListItem[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}> {
  const db = getDb();
  const conditions: SQL[] = [];
  const pageSize = Math.min(Math.max(Math.floor(filters.pageSize ?? 20), 1), 100);
  const requestedPage = Math.max(Math.floor(filters.page ?? 1), 1);

  if (filters.status && PRODUCT_STATUSES.includes(filters.status as ProductStatus)) {
    conditions.push(eq(products.status, filters.status as ProductStatus));
  }

  const search = filters.query?.trim().slice(0, 80);

  if (search) {
    conditions.push(or(ilike(products.name, `%${search}%`), ilike(products.slug, `%${search}%`))!);
  }

  const where = conditions.length > 0 ? and(...conditions) : undefined;
  const [countRow] = await db
    .select({ total: count() })
    .from(products)
    .leftJoin(categories, eq(products.categoryId, categories.id))
    .where(where);
  const total = Number(countRow?.total ?? 0);
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const page = Math.min(requestedPage, totalPages);

  const rows = await db
    .select({
      id: products.id,
      name: products.name,
      slug: products.slug,
      status: products.status,
      featured: products.featured,
      categoryName: categories.name,
      updatedAt: products.updatedAt,
    })
    .from(products)
    .leftJoin(categories, eq(products.categoryId, categories.id))
    .where(where)
    .orderBy(desc(products.updatedAt), asc(products.id))
    .limit(pageSize)
    .offset((page - 1) * pageSize);

  if (rows.length === 0) {
    return { items: [], total, page, pageSize, totalPages };
  }

  const ids = rows.map((row) => row.id);

  const [variantRows, mediaRows] = await Promise.all([
    db
      .select({
        productId: productVariants.productId,
        priceMinor: productVariants.priceMinor,
        currency: productVariants.currency,
        active: productVariants.active,
        quantity: inventory.quantity,
      })
      .from(productVariants)
      .leftJoin(inventory, eq(inventory.variantId, productVariants.id))
      .where(inArray(productVariants.productId, ids)),
    db
      .select({
        productId: productMedia.productId,
        mediaId: media.id,
        alt: media.alt,
      })
      .from(productMedia)
      .innerJoin(media, eq(media.id, productMedia.mediaId))
      .where(and(inArray(productMedia.productId, ids), eq(media.status, "ready")))
      .orderBy(asc(productMedia.position), asc(media.createdAt)),
  ]);

  const variantsByProduct = new Map<string, (typeof variantRows)[number][]>();

  for (const variant of variantRows) {
    const list = variantsByProduct.get(variant.productId) ?? [];
    list.push(variant);
    variantsByProduct.set(variant.productId, list);
  }

  const imageByProduct = new Map<string, (typeof mediaRows)[number]>();

  for (const item of mediaRows) {
    if (!imageByProduct.has(item.productId)) {
      imageByProduct.set(item.productId, item);
    }
  }

  const items = rows.map((row) => {
    const variants = variantsByProduct.get(row.id) ?? [];
    const activeVariants = variants.filter((variant) => variant.active);
    const primaryPrice = activeVariants.reduce<(typeof activeVariants)[number] | null>(
      (lowest, variant) =>
        lowest === null || variant.priceMinor < lowest.priceMinor ? variant : lowest,
      null,
    );
    const stockQuantity = variants.reduce((total, variant) => total + (variant.quantity ?? 0), 0);
    const image = imageByProduct.get(row.id);

    return {
      ...row,
      variantCount: variants.length,
      priceFromMinor: primaryPrice?.priceMinor ?? null,
      currency: primaryPrice?.currency ?? null,
      stockQuantity,
      imageId: image?.mediaId ?? null,
      imageAlt: image?.alt ?? null,
      updatedAt: row.updatedAt.toISOString(),
    };
  });

  return { items, total, page, pageSize, totalPages };
}

export async function getProductForEdit(id: string): Promise<ProductEditorData | null> {
  const db = getDb();
  const [product] = await db.select().from(products).where(eq(products.id, id)).limit(1);

  if (!product) {
    return null;
  }

  const [materialRows, collectionRows, mediaRows, variantRows] = await Promise.all([
    db
      .select({ materialId: productMaterials.materialId })
      .from(productMaterials)
      .where(eq(productMaterials.productId, id))
      .orderBy(asc(productMaterials.position)),
    db
      .select({ collectionId: productCollections.collectionId })
      .from(productCollections)
      .where(eq(productCollections.productId, id))
      .orderBy(asc(productCollections.position)),
    db
      .select({ mediaId: productMedia.mediaId })
      .from(productMedia)
      .where(eq(productMedia.productId, id))
      .orderBy(asc(productMedia.position)),
    db
      .select({ variant: productVariants, stockQuantity: inventory.quantity })
      .from(productVariants)
      .leftJoin(inventory, eq(inventory.variantId, productVariants.id))
      .where(eq(productVariants.productId, id))
      .orderBy(asc(productVariants.position), asc(productVariants.createdAt)),
  ]);

  return {
    id: product.id,
    name: product.name,
    slug: product.slug,
    subtitle: product.subtitle,
    description: product.description,
    composition: product.composition,
    careInstructions: product.careInstructions,
    countryOfOrigin: product.countryOfOrigin ?? "",
    categoryId: product.categoryId,
    status: product.status,
    featured: product.featured,
    seoTitle: product.seoTitle ?? "",
    seoDescription: product.seoDescription ?? "",
    publishedAt: product.publishedAt?.toISOString() ?? null,
    materialIds: materialRows.map((row) => row.materialId),
    collectionIds: collectionRows.map((row) => row.collectionId),
    mediaIds: mediaRows.map((row) => row.mediaId),
    variants: variantRows.map(({ variant, stockQuantity }): VariantItem => ({
      id: variant.id,
      title: variant.title,
      sku: variant.sku,
      priceMinor: variant.priceMinor,
      compareAtPriceMinor: variant.compareAtPriceMinor,
      currency: variant.currency,
      weightGrams: variant.weightGrams,
      stockQuantity: stockQuantity ?? 0,
      barcode: variant.barcode,
      active: variant.active,
      position: variant.position,
    })),
  };
}

export async function getCategoryList(): Promise<CategoryListItem[]> {
  const db = getDb();
  const [categoryRows, countRows] = await Promise.all([
    db.select().from(categories).orderBy(asc(categories.position), asc(categories.name)),
    db
      .select({ categoryId: products.categoryId, total: count() })
      .from(products)
      .groupBy(products.categoryId),
  ]);

  const counts = new Map(
    countRows
      .filter((row): row is { categoryId: string; total: number } => row.categoryId !== null)
      .map((row) => [row.categoryId, Number(row.total)]),
  );
  const names = new Map(categoryRows.map((row) => [row.id, row.name]));

  return categoryRows.map((row) => ({
    id: row.id,
    name: row.name,
    slug: row.slug,
    description: row.description,
    parentId: row.parentId,
    parentName: row.parentId ? (names.get(row.parentId) ?? null) : null,
    position: row.position,
    productCount: counts.get(row.id) ?? 0,
    updatedAt: row.updatedAt.toISOString(),
  }));
}

export async function getCollectionList(): Promise<CollectionListItem[]> {
  const db = getDb();
  const [collectionRows, countRows] = await Promise.all([
    db.select().from(collections).orderBy(asc(collections.position), asc(collections.name)),
    db
      .select({ collectionId: productCollections.collectionId, total: count() })
      .from(productCollections)
      .groupBy(productCollections.collectionId),
  ]);

  const counts = new Map(countRows.map((row) => [row.collectionId, Number(row.total)]));

  return collectionRows.map((row) => ({
    id: row.id,
    name: row.name,
    slug: row.slug,
    description: row.description,
    status: row.status,
    position: row.position,
    productCount: counts.get(row.id) ?? 0,
    updatedAt: row.updatedAt.toISOString(),
  }));
}

export async function getCatalogueCounts(): Promise<CatalogueCounts> {
  const db = getDb();
  const [statusRows, categoryCount, collectionCount] = await Promise.all([
    db.select({ status: products.status, total: count() }).from(products).groupBy(products.status),
    db.select({ total: count() }).from(categories),
    db.select({ total: count() }).from(collections),
  ]);

  const byStatus = new Map(statusRows.map((row) => [row.status, Number(row.total)]));
  const draft = byStatus.get("draft") ?? 0;
  const active = byStatus.get("active") ?? 0;
  const archived = byStatus.get("archived") ?? 0;

  return {
    products: draft + active + archived,
    draft,
    active,
    archived,
    categories: Number(categoryCount[0]?.total ?? 0),
    collections: Number(collectionCount[0]?.total ?? 0),
  };
}
