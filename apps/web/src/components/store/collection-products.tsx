"use client";

import { Input } from "@canaveda/ui";
import { useCallback, useEffect, useRef, useState, useTransition } from "react";

import { loadShopProducts } from "@/app/(store)/shop/actions";
import { Reveal } from "@/components/motion/reveal";
import type { StoreProductCard } from "@/lib/storefront";

import { ProductCard } from "./product-card";
import { ProductGridSkeleton } from "./product-card-skeleton";

export function CollectionProducts({
  collectionSlug,
  materialSlug,
  initialProducts,
  initialHasMore,
  pageSize = 24,
  title,
}: {
  collectionSlug?: string;
  materialSlug?: string;
  initialProducts: StoreProductCard[];
  initialHasMore: boolean;
  pageSize?: number;
  title?: string;
}) {
  const [query, setQuery] = useState("");
  const [products, setProducts] = useState(initialProducts);
  const [offset, setOffset] = useState(initialProducts.length);
  const [hasMore, setHasMore] = useState(initialHasMore);
  const [isPending, startTransition] = useTransition();
  const [isLoadingMore, setIsLoadingMore] = useState(false);

  const sentinelRef = useRef<HTMLDivElement | null>(null);
  const requestIdRef = useRef(0);
  const queryRef = useRef("");
  const offsetRef = useRef(initialProducts.length);
  const hasMoreRef = useRef(initialHasMore);
  const loadingMoreRef = useRef(false);

  useEffect(() => {
    offsetRef.current = offset;
  }, [offset]);
  useEffect(() => {
    hasMoreRef.current = hasMore;
  }, [hasMore]);
  useEffect(() => {
    loadingMoreRef.current = isLoadingMore;
  }, [isLoadingMore]);

  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed === queryRef.current) return;
    const t = window.setTimeout(() => {
      queryRef.current = trimmed;
      const id = ++requestIdRef.current;
      startTransition(async () => {
        const res = await loadShopProducts({
          query: trimmed,
          collectionSlug,
          material: materialSlug,
          offset: 0,
          limit: pageSize,
        });
        if (id !== requestIdRef.current) return;
        setProducts(res.products);
        setOffset(res.nextOffset);
        setHasMore(res.hasMore);
      });
    }, 350);
    return () => window.clearTimeout(t);
  }, [query, collectionSlug, materialSlug, pageSize]);

  const loadMore = useCallback(async () => {
    if (loadingMoreRef.current || !hasMoreRef.current) return;
    loadingMoreRef.current = true;
    setIsLoadingMore(true);
    const id = requestIdRef.current;
    try {
      const res = await loadShopProducts({
        query: queryRef.current,
        collectionSlug,
        material: materialSlug,
        offset: offsetRef.current,
        limit: pageSize,
      });
      if (id !== requestIdRef.current) return;
      setProducts((prev) => {
        const seen = new Set(prev.map((p) => p.id));
        return [...prev, ...res.products.filter((p) => !seen.has(p.id))];
      });
      setOffset(res.nextOffset);
      setHasMore(res.hasMore);
    } finally {
      if (id === requestIdRef.current) {
        loadingMoreRef.current = false;
        setIsLoadingMore(false);
      }
    }
  }, [collectionSlug, materialSlug, pageSize]);

  useEffect(() => {
    const node = sentinelRef.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) void loadMore();
      },
      { rootMargin: "400px 0px" },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [loadMore]);

  return (
    <div>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <Reveal y={8}>
          {title ? (
            <h2 className="font-display text-3xl leading-tight sm:text-4xl">{title}</h2>
          ) : (
            <div />
          )}
        </Reveal>
        <Reveal y={8} delay={0.04} className="w-full max-w-sm">
          <label htmlFor="collection-search" className="sr-only">
            Search collection products
          </label>
          <Input
            id="collection-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search products"
            aria-label="Search products"
            className="rounded-full"
            autoComplete="off"
          />
        </Reveal>
      </div>

      <div className="mt-8">
        <span role="status" aria-live="polite" className="sr-only">
          {isPending ? "Loading products" : isLoadingMore ? "Loading more products" : ""}
        </span>
        {isPending ? (
          <ProductGridSkeleton count={6} />
        ) : products.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border-strong px-6 py-16 text-center">
            <p className="font-display text-2xl">No products found</p>
            <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
              {query.trim()
                ? "No products match this search."
                : "Products in this collection will appear here."}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-x-5 gap-y-10 sm:gap-x-6 sm:gap-y-12 lg:grid-cols-3 lg:gap-x-8">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}

        <div ref={sentinelRef} className="h-px w-full" aria-hidden="true" />
        {isLoadingMore && !isPending ? <ProductGridSkeleton count={3} className="mt-12" /> : null}
        {!hasMore && products.length > 0 && !isPending && (
          <p className="py-8 text-center text-sm text-muted-foreground">
            You’ve seen all products.
          </p>
        )}
      </div>
    </div>
  );
}
