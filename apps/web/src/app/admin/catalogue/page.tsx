import { can } from "@canaveda/auth";
import { formatMoney, isRole } from "@canaveda/domain";
import {
  Badge,
  Button,
  cn,
  Container,
  Input,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@canaveda/ui";
import { ChevronRight, ExternalLink, Package, Plus, Search, Star } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

import { requirePermission } from "@/lib/auth";
import { getCatalogueCounts, getProductList } from "@/lib/catalogue";
import type { ProductListItem, ProductStatus } from "@/lib/catalogue-types";

export const metadata: Metadata = {
  title: "Catalogue",
};

export const dynamic = "force-dynamic";

const statusFilters: readonly { value: string; label: string }[] = [
  { value: "", label: "All" },
  { value: "draft", label: "Drafts" },
  { value: "active", label: "Active" },
  { value: "archived", label: "Archived" },
];

const dateFormatter = new Intl.DateTimeFormat("en", { dateStyle: "medium" });

function statusVariant(status: ProductStatus) {
  if (status === "active") return "success" as const;
  if (status === "archived") return "neutral" as const;
  return "warning" as const;
}

function StatusBadge({ status }: { status: ProductStatus }) {
  return (
    <Badge variant={statusVariant(status)} className="gap-1.5 capitalize">
      <span className="size-1.5 rounded-full bg-current" aria-hidden="true" />
      {status}
    </Badge>
  );
}

function ProductThumbnail({ item, className }: { item: ProductListItem; className?: string }) {
  return (
    <div
      className={cn(
        "relative shrink-0 overflow-hidden rounded-xl border border-border bg-surface-muted",
        className ?? "size-11",
      )}
    >
      {item.imageId ? (
        <Image
          src={`/api/admin/media/${item.imageId}/image`}
          alt={item.imageAlt || item.name}
          fill
          unoptimized
          sizes="48px"
          className="object-cover"
        />
      ) : (
        <Package
          className="absolute inset-0 m-auto size-4 text-muted-foreground"
          aria-hidden="true"
        />
      )}
    </div>
  );
}

function priceLabel(item: ProductListItem) {
  if (item.priceFromMinor === null || !item.currency) {
    return "—";
  }

  return formatMoney({ amount: item.priceFromMinor, currency: item.currency });
}

function variantLabel(item: ProductListItem) {
  if (item.variantCount === 0) return "No variants";
  if (item.variantCount === 1) return "1 variant";
  return `${item.variantCount} variants`;
}

function stockTone(quantity: number) {
  if (quantity <= 0) return "text-danger";
  if (quantity <= 3) return "text-warning";
  return "text-foreground";
}

function stockLabel(quantity: number) {
  if (quantity <= 0) return "Out of stock";
  if (quantity <= 3) return "Low stock";
  return "In stock";
}

function catalogueHref({
  status,
  query,
  page,
}: {
  status?: string;
  query?: string;
  page?: number;
}) {
  const params = new URLSearchParams();
  if (status) params.set("status", status);
  if (query) params.set("q", query);
  if (page && page > 1) params.set("page", String(page));
  const search = params.toString();
  return `/admin/catalogue${search ? `?${search}` : ""}`;
}

function ProductRowActions({ item }: { item: ProductListItem }) {
  return (
    <div className="flex items-center justify-end gap-1">
      <Button asChild size="sm" variant="ghost" className="px-2">
        <Link
          href={`/shop/${item.slug}`}
          target="_blank"
          rel="noreferrer"
          aria-label={`View ${item.name} in the store`}
        >
          <ExternalLink className="size-4" aria-hidden="true" />
        </Link>
      </Button>
      <Button asChild size="sm" variant="outline">
        <Link href={`/admin/catalogue/${item.id}`}>Edit</Link>
      </Button>
    </div>
  );
}

export default async function CataloguePage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; q?: string; page?: string }>;
}) {
  const params = await searchParams;
  const session = await requirePermission("products:read");
  const role = isRole(session.user.role) ? session.user.role : null;
  const canCreate = role ? can(role, "products:create") : false;
  const statusParam = params.status ?? "";
  const status = statusFilters.some((filter) => filter.value === statusParam) ? statusParam : "";
  const query = (params.q ?? "").slice(0, 80);
  const requestedPage = Number.parseInt(params.page ?? "1", 10);
  const pageSize = 20;
  const [{ items, total, page: currentPage, totalPages }, counts] = await Promise.all([
    getProductList({
      status,
      query,
      page: Number.isFinite(requestedPage) ? requestedPage : 1,
      pageSize,
    }),
    getCatalogueCounts(),
  ]);

  const listTitle = status
    ? `${status.charAt(0).toUpperCase()}${status.slice(1)} products`
    : "All products";
  const firstItem = total === 0 ? 0 : (currentPage - 1) * pageSize + 1;
  const lastItem = Math.min(currentPage * pageSize, total);

  return (
    <Container className="py-10 lg:py-14">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium tracking-[0.16em] text-muted-foreground uppercase">
            Catalogue
          </p>
          <h1 className="mt-2 font-display text-4xl leading-tight sm:text-5xl">Products</h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground">
            Product records start as drafts. Add a variant before a product can become active.
          </p>
        </div>
        {canCreate ? (
          <Button asChild>
            <Link href="/admin/catalogue/new">
              <Plus className="size-4" aria-hidden="true" />
              New product
            </Link>
          </Button>
        ) : null}
      </div>

      <div className="mt-6 flex flex-wrap gap-2" aria-label="Catalogue counts">
        <Badge variant="outline">{counts.products} products</Badge>
        <Badge variant="outline">{counts.draft} drafts</Badge>
        <Badge variant="outline">{counts.active} active</Badge>
        <Badge variant="outline">{counts.categories} categories</Badge>
        <Badge variant="outline">{counts.collections} collections</Badge>
      </div>

      <div className="mt-8 rounded-2xl border border-border bg-surface p-3">
        <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
          <div className="flex flex-wrap gap-1" role="group" aria-label="Filter by status">
            {statusFilters.map((filter) => {
              const active = status === filter.value;
              const href = catalogueHref({ status: filter.value, query });

              return (
                <Link
                  key={filter.label}
                  href={href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "rounded-full px-4 py-2 text-sm transition-colors",
                    active
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground hover:bg-surface-muted hover:text-foreground",
                  )}
                >
                  {filter.label}
                </Link>
              );
            })}
          </div>

          <form action="/admin/catalogue" className="flex w-full gap-2 xl:w-auto">
            {status ? <input type="hidden" name="status" value={status} /> : null}
            <div className="relative min-w-0 flex-1 xl:w-80">
              <Search
                className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden="true"
              />
              <Input
                type="search"
                name="q"
                defaultValue={query}
                placeholder="Search products"
                aria-label="Search products"
                className="pl-9"
              />
            </div>
            <Button type="submit" variant="outline">
              Search
            </Button>
          </form>
        </div>
      </div>

      {items.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-dashed border-border-strong bg-surface px-6 py-16 text-center">
          <div className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-surface-muted text-muted-foreground">
            <Package className="size-5" aria-hidden="true" />
          </div>
          <p className="mt-4 font-display text-2xl">No products found</p>
          <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
            {query || status
              ? "Change the search or status filter."
              : "Create the first product record. You do not need prices or stock to start a draft."}
          </p>
          {canCreate && !query && !status ? (
            <Button asChild className="mt-6">
              <Link href="/admin/catalogue/new">
                <Plus className="size-4" aria-hidden="true" />
                New product
              </Link>
            </Button>
          ) : null}
        </div>
      ) : (
        <div className="mt-8 overflow-hidden rounded-2xl border border-border bg-surface">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-4 py-3 sm:px-5">
            <div>
              <p className="text-sm font-medium text-foreground">{listTitle}</p>
              <p className="text-xs text-muted-foreground">
                Showing {firstItem}–{lastItem} of {total} {total === 1 ? "product" : "products"}
                {query ? ` for “${query}”` : ""}
              </p>
            </div>
            {status || query ? (
              <Link
                href="/admin/catalogue"
                className="text-xs text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
              >
                Clear filters
              </Link>
            ) : null}
          </div>

          {/* Desktop table */}
          <div className="hidden xl:block">
            <Table className="min-w-[900px]">
              <TableHeader className="bg-surface-muted/40">
                <TableRow className="hover:bg-transparent">
                  <TableHead className="h-10 w-[30%] pl-5 text-[11px] font-medium tracking-[0.12em] uppercase">
                    Product
                  </TableHead>
                  <TableHead className="h-10 w-[14%] text-[11px] font-medium tracking-[0.12em] uppercase">
                    Category
                  </TableHead>
                  <TableHead className="h-10 w-[13%] text-[11px] font-medium tracking-[0.12em] uppercase">
                    Price
                  </TableHead>
                  <TableHead className="h-10 w-[11%] text-[11px] font-medium tracking-[0.12em] uppercase">
                    Stock
                  </TableHead>
                  <TableHead className="h-10 w-[11%] text-[11px] font-medium tracking-[0.12em] uppercase">
                    Status
                  </TableHead>
                  <TableHead className="h-10 w-[12%] text-[11px] font-medium tracking-[0.12em] uppercase">
                    Updated
                  </TableHead>
                  <TableHead className="h-10 w-[9%] pr-5 text-right text-[11px] font-medium tracking-[0.12em] uppercase">
                    Actions
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {items.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell className="py-3 pl-5">
                      <div className="flex items-center gap-3">
                        <ProductThumbnail item={item} />
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <Link
                              href={`/admin/catalogue/${item.id}`}
                              className="truncate font-medium text-foreground underline-offset-4 hover:underline"
                            >
                              {item.name}
                            </Link>
                            {item.featured ? (
                              <span className="inline-flex items-center gap-1 text-[11px] font-medium text-accent">
                                <Star className="size-3 fill-current" aria-hidden="true" />
                                Featured
                              </span>
                            ) : null}
                          </div>
                          <p className="truncate text-xs text-muted-foreground">/{item.slug}</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <span className="text-sm text-muted-foreground">
                        {item.categoryName ?? "Uncategorised"}
                      </span>
                    </TableCell>
                    <TableCell>
                      <p className="text-sm font-medium text-foreground tabular-nums">
                        {priceLabel(item)}
                      </p>
                      <p className="text-xs text-muted-foreground">{variantLabel(item)}</p>
                    </TableCell>
                    <TableCell>
                      <p
                        className={cn(
                          "text-sm font-medium tabular-nums",
                          stockTone(item.stockQuantity),
                        )}
                      >
                        {item.stockQuantity}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {stockLabel(item.stockQuantity)}
                      </p>
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={item.status} />
                    </TableCell>
                    <TableCell>
                      <span className="text-sm whitespace-nowrap text-muted-foreground">
                        {dateFormatter.format(new Date(item.updatedAt))}
                      </span>
                    </TableCell>
                    <TableCell className="pr-5 text-right">
                      <ProductRowActions item={item} />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          {/* Compact rows for tablet and mobile */}
          <ul className="divide-y divide-border xl:hidden">
            {items.map((item) => (
              <li key={item.id}>
                <Link
                  href={`/admin/catalogue/${item.id}`}
                  className="flex gap-3 p-4 transition-colors hover:bg-surface-muted/50"
                >
                  <ProductThumbnail item={item} className="size-12" />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-foreground">{item.name}</p>
                        <p className="truncate text-xs text-muted-foreground">/{item.slug}</p>
                      </div>
                      <StatusBadge status={item.status} />
                    </div>
                    <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                      <span>{item.categoryName ?? "Uncategorised"}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-medium text-foreground">{priceLabel(item)}</span>
                      <span aria-hidden="true">·</span>
                      <span className={stockTone(item.stockQuantity)}>
                        {item.stockQuantity} {item.stockQuantity === 1 ? "unit" : "units"} in stock
                      </span>
                    </div>
                  </div>
                  <ChevronRight
                    className="mt-1 size-4 shrink-0 text-muted-foreground"
                    aria-hidden="true"
                  />
                </Link>
              </li>
            ))}
          </ul>

          {totalPages > 1 ? (
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border px-4 py-3 sm:px-5">
              <p className="text-xs text-muted-foreground">
                Page {currentPage} of {totalPages}
              </p>
              <div className="flex items-center gap-2">
                {currentPage > 1 ? (
                  <Button asChild size="sm" variant="outline">
                    <Link href={catalogueHref({ status, query, page: currentPage - 1 })}>
                      Previous
                    </Link>
                  </Button>
                ) : (
                  <Button size="sm" variant="outline" disabled>
                    Previous
                  </Button>
                )}
                {currentPage < totalPages ? (
                  <Button asChild size="sm" variant="outline">
                    <Link href={catalogueHref({ status, query, page: currentPage + 1 })}>Next</Link>
                  </Button>
                ) : (
                  <Button size="sm" variant="outline" disabled>
                    Next
                  </Button>
                )}
              </div>
            </div>
          ) : null}
        </div>
      )}
    </Container>
  );
}
