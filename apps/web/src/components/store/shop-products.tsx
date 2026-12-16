"use client";

import { Input } from "@canaveda/ui";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useRef, useState, useTransition } from "react";

import { loadShopProducts } from "@/app/(store)/shop/actions";
import { Reveal } from "@/components/motion/reveal";
import type { StoreProductCard } from "@/lib/storefront";

import { ProductCard } from "./product-card";
import { ProductGridSkeleton } from "./product-card-skeleton";

type MaterialOption = { name: string; slug: string; count: number };

type Props = {
  initialProducts: StoreProductCard[];
  initialQuery: string;
  initialMaterial?: string;
  initialHasMore: boolean;
  pageSize?: number;
  materials?: MaterialOption[];
};

export function ShopProducts({
  initialProducts,
  initialQuery,
  initialMaterial = "",
  initialHasMore,
  pageSize = 24,
  materials = [],
}: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [query, setQuery] = useState(initialQuery);
  const [products, setProducts] = useState(initialProducts);
  const [offset, setOffset] = useState(initialProducts.length);
  const [hasMore, setHasMore] = useState(initialHasMore);
  const [isPending, startTransition] = useTransition();
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [filtersOpen, setFiltersOpen] = useState(false);

  useEffect(() => {
    if (!filtersOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setFiltersOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [filtersOpen]);

  const sentinelRef = useRef<HTMLDivElement | null>(null);
  const requestIdRef = useRef(0);
  const queryRef = useRef(initialQuery);
  const materialRef = useRef(initialMaterial);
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

  // Sync when URL changes (back/forward / external nav)
  useEffect(() => {
    const urlQuery = (searchParams.get("q") ?? "").trim();
    const urlMaterial = (searchParams.get("material") ?? "").trim();
    if (urlQuery === queryRef.current && urlMaterial === materialRef.current) return;
    queryRef.current = urlQuery;
    materialRef.current = urlMaterial;
    setQuery(urlQuery);
    const id = ++requestIdRef.current;
    startTransition(async () => {
      const res = await loadShopProducts({
        query: urlQuery,
        material: urlMaterial,
        offset: 0,
        limit: pageSize,
      });
      if (id !== requestIdRef.current) return;
      setProducts(res.products);
      setOffset(res.nextOffset);
      setHasMore(res.hasMore);
    });
  }, [searchParams, pageSize]);

  const runSearch = useCallback(
    (nextQuery: string) => {
      const trimmed = nextQuery.trim();
      const params = new URLSearchParams(searchParams.toString());
      if (trimmed) params.set("q", trimmed);
      else params.delete("q");
      const qs = params.toString();
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });

      queryRef.current = trimmed;
      const id = ++requestIdRef.current;
      startTransition(async () => {
        const res = await loadShopProducts({
          query: trimmed,
          material: materialRef.current,
          offset: 0,
          limit: pageSize,
        });
        if (id !== requestIdRef.current) return;
        setProducts(res.products);
        setOffset(res.nextOffset);
        setHasMore(res.hasMore);
      });
    },
    [pathname, router, searchParams, pageSize],
  );

  // Debounce search input
  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed === queryRef.current) return;
    const t = window.setTimeout(() => {
      runSearch(query);
    }, 350);
    return () => window.clearTimeout(t);
  }, [query, runSearch]);

  const setMaterial = useCallback(
    (nextMaterial: string) => {
      const params = new URLSearchParams(searchParams.toString());
      if (nextMaterial) params.set("material", nextMaterial);
      else params.delete("material");
      const qs = params.toString();
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
      materialRef.current = nextMaterial;
      const id = ++requestIdRef.current;
      startTransition(async () => {
        const res = await loadShopProducts({
          query: queryRef.current,
          material: nextMaterial,
          offset: 0,
          limit: pageSize,
        });
        if (id !== requestIdRef.current) return;
        setProducts(res.products);
        setOffset(res.nextOffset);
        setHasMore(res.hasMore);
      });
    },
    [pathname, router, searchParams, pageSize],
  );

  const loadMore = useCallback(async () => {
    if (loadingMoreRef.current || !hasMoreRef.current) return;
    loadingMoreRef.current = true;
    setIsLoadingMore(true);
    const id = requestIdRef.current;
    try {
      const res = await loadShopProducts({
        query: queryRef.current,
        material: materialRef.current,
        offset: offsetRef.current,
        limit: pageSize,
      });
      if (id !== requestIdRef.current) return;
      setProducts((prev) => {
        const seen = new Set(prev.map((p) => p.id));
        const next = res.products.filter((p) => !seen.has(p.id));
        return [...prev, ...next];
      });
      setOffset(res.nextOffset);
      setHasMore(res.hasMore);
    } finally {
      if (id === requestIdRef.current) {
        loadingMoreRef.current = false;
        setIsLoadingMore(false);
      }
    }
  }, [pageSize]);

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

  const activeMaterial = materialRef.current || initialMaterial;
  const title = activeMaterial
    ? `${activeMaterial.charAt(0).toUpperCase() + activeMaterial.slice(1)} products`
    : "Shop";
  const description = activeMaterial
    ? `Natural-fibre pieces made with ${activeMaterial}.`
    : "Pieces made with natural fibres. Every item shows the fibre, the price and the stock that staff have confirmed.";

  const filterContent = (
    <>
      <div className="flex items-center justify-between gap-3">
        <h2 className="font-display text-xl leading-tight">Filters</h2>
        <div className="flex items-center gap-2">
          {activeMaterial || query.trim() ? (
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setMaterial("");
              }}
              className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              <X className="size-3.5" aria-hidden="true" />
              Clear
            </button>
          ) : null}
          <button
            type="button"
            onClick={() => setFiltersOpen(false)}
            aria-label="Close filters"
            className="btn-fill inline-flex size-9 items-center justify-center rounded-full border border-border-strong bg-transparent text-foreground lg:hidden"
          >
            <X className="size-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      <div className="mt-5">
        <label
          htmlFor="shop-search"
          className="text-xs font-medium tracking-[0.06em] text-muted-foreground uppercase"
        >
          Search
        </label>
        <div className="relative mt-2">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            id="shop-search"
            type="search"
            name="q"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search products"
            aria-label="Search products"
            className="rounded-full pl-9"
            autoComplete="off"
          />
        </div>
      </div>

      <div className="mt-6">
        <p className="text-xs font-medium tracking-[0.06em] text-muted-foreground uppercase">
          Material
        </p>
        <div className="mt-3 flex flex-col gap-1">
          <button
            type="button"
            onClick={() => {
              setMaterial("");
              setFiltersOpen(false);
            }}
            className={`flex items-center justify-between rounded-lg px-3 py-2 text-left text-sm transition-colors ${
              !activeMaterial
                ? "bg-surface-muted text-foreground"
                : "text-muted-foreground hover:bg-surface-muted hover:text-foreground"
            }`}
          >
            <span>All materials</span>
          </button>
          {materials.map((m) => {
            const active = activeMaterial === m.slug;
            return (
              <button
                key={m.slug}
                type="button"
                onClick={() => {
                  setMaterial(active ? "" : m.slug);
                  setFiltersOpen(false);
                }}
                className={`flex items-center justify-between rounded-lg px-3 py-2 text-left text-sm transition-colors ${
                  active
                    ? "bg-surface-muted text-foreground"
                    : "text-muted-foreground hover:bg-surface-muted hover:text-foreground"
                }`}
              >
                <span>{m.name}</span>
                <span className="text-xs text-muted-foreground">{m.count}</span>
              </button>
            );
          })}
        </div>
      </div>
    </>
  );

  return (
    <div className="lg:grid lg:grid-cols-[240px_minmax(0,1fr)] lg:gap-10 xl:gap-14">
      <aside className="hidden lg:block lg:self-start lg:sticky lg:top-24">
        <Reveal immediate y={8}>
          <div
            id="shop-filters-desktop"
            className="rounded-2xl border border-border bg-surface p-5"
          >
            {filterContent}
          </div>
        </Reveal>
      </aside>

      {filtersOpen ? (
        <div
          className="fixed inset-0 z-[120] lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Filters"
        >
          <button
            type="button"
            aria-label="Close filters"
            className="absolute inset-0 bg-overlay/40"
            onClick={() => setFiltersOpen(false)}
          />
          <div className="absolute inset-x-4 top-24 max-h-[calc(100dvh-7rem)] overflow-y-auto rounded-2xl border border-border bg-surface p-5 shadow-lifted">
            <div id="shop-filters">{filterContent}</div>
          </div>
        </div>
      ) : null}

      <div className="mt-8 min-w-0 lg:mt-0">
        <Reveal immediate y={10}>
          <div>
            <div className="flex items-center justify-between gap-4">
              <h1 className="min-w-0 font-display text-4xl leading-tight sm:text-5xl">{title}</h1>
              <button
                type="button"
                onClick={() => setFiltersOpen(true)}
                aria-expanded={filtersOpen}
                aria-controls="shop-filters"
                aria-label="Open filters"
                className="btn-fill relative inline-flex size-11 shrink-0 items-center justify-center rounded-full border border-border-strong bg-transparent text-foreground lg:hidden"
              >
                <SlidersHorizontal className="size-4" aria-hidden="true" />
                {activeMaterial ? (
                  <span
                    className="absolute -top-1 -right-1 size-2.5 rounded-full bg-accent"
                    aria-hidden="true"
                  />
                ) : null}
              </button>
            </div>
            <div className="mt-3 flex flex-wrap items-end justify-between gap-4">
              <p className="max-w-xl text-base leading-relaxed text-muted-foreground">
                {description}
              </p>
              <p className="text-sm text-muted-foreground">
                {products.length} {products.length === 1 ? "product" : "products"}
                {hasMore ? "+" : ""}
              </p>
            </div>
          </div>
        </Reveal>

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
                {query.trim() || activeMaterial
                  ? "No products match this filter. Try a different search."
                  : "Products appear here after staff publish them with an active variant."}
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
    </div>
  );
}
