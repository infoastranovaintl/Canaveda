"use server";

import { getStoreProductCards } from "@/lib/storefront";

export async function loadShopProducts(input: {
  query?: string;
  material?: string;
  collectionSlug?: string;
  offset?: number;
  limit?: number;
}) {
  const limit = Math.min(input.limit ?? 24, 60);
  const offset = Math.max(input.offset ?? 0, 0);
  const query = input.query?.trim() ?? "";
  const material = input.material?.trim() ?? "";
  const collectionSlug = input.collectionSlug?.trim() ?? "";

  const rows = await getStoreProductCards({
    query: query || undefined,
    materialSlug: material || undefined,
    collectionSlug: collectionSlug || undefined,
    limit: limit + 1,
    offset,
  });

  return {
    products: rows.slice(0, limit),
    hasMore: rows.length > limit,
    nextOffset: offset + Math.min(rows.length, limit),
  };
}
