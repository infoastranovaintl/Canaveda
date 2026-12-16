import { can } from "@canaveda/auth";
import {
  categories,
  collections,
  inventory,
  media,
  orderItems,
  orders,
  productVariants,
  products,
  returns,
} from "@canaveda/database";
import { formatMoney, isRole } from "@canaveda/domain";
import { Badge, Button, cn, Container } from "@canaveda/ui";
import { and, asc, desc, eq, lte, sql } from "drizzle-orm";
import {
  AlertTriangle,
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  ChevronRight,
  FileText,
  Image as ImageIcon,
  Images,
  Package,
  Plus,
  RotateCcw,
  Settings,
  ShoppingBag,
  Store,
  TrendingUp,
} from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { requireSession } from "@/lib/auth";
import { getDb } from "@/lib/db";

export const metadata: Metadata = {
  title: { absolute: "Dashboard · CANAVEDA Admin" },
};

export const dynamic = "force-dynamic";

const dateFormatter = new Intl.DateTimeFormat("en", { dateStyle: "medium" });
const todayFormatter = new Intl.DateTimeFormat("en", {
  weekday: "long",
  day: "numeric",
  month: "long",
  year: "numeric",
});

function orderStatusVariant(status: string) {
  if (status === "fulfilled") return "success" as const;
  if (status === "confirmed" || status === "processing") return "accent" as const;
  if (status === "cancelled" || status === "refunded") return "danger" as const;
  return "warning" as const;
}

export default async function AdminDashboardPage() {
  const session = await requireSession();
  const role = isRole(session.user.role) ? session.user.role : null;

  if (!role || role === "customer") {
    notFound();
  }

  const db = getDb();
  const canViewOrders = can(role, "orders:read");
  const canViewCatalogue = can(role, "products:read");
  const canViewMedia = can(role, "media:read");
  const canViewContent = can(role, "content:read");
  const canViewSettings = can(role, "settings:read");
  const canCreateProduct = can(role, "products:create");

  const [
    productCounts,
    orderSummaryRows,
    pendingOrdersRows,
    requestedReturnsRows,
    mediaCountRows,
    lowStockRows,
    itemsSoldRows,
    recentOrders,
    categoryMix,
    publishedCollectionsRows,
  ] = await Promise.all([
    db
      .select({ status: products.status, count: sql<number>`count(*)::int` })
      .from(products)
      .groupBy(products.status),
    db
      .select({
        orderCount: sql<number>`count(*)::int`,
        revenueMinor: sql<number>`coalesce(sum(case when ${orders.status} not in ('cancelled', 'refunded') then ${orders.totalMinor} else 0 end), 0)::int`,
        currency: sql<string | null>`max(${orders.currency})`,
      })
      .from(orders),
    db
      .select({ count: sql<number>`count(*)::int` })
      .from(orders)
      .where(eq(orders.status, "pending")),
    db
      .select({ count: sql<number>`count(*)::int` })
      .from(returns)
      .where(eq(returns.status, "requested")),
    db.select({ count: sql<number>`count(*)::int` }).from(media),
    db
      .select({
        variantId: productVariants.id,
        variantTitle: productVariants.title,
        sku: productVariants.sku,
        quantity: inventory.quantity,
        productId: products.id,
        productName: products.name,
        total: sql<number>`count(*) over()::int`,
      })
      .from(inventory)
      .innerJoin(productVariants, eq(productVariants.id, inventory.variantId))
      .innerJoin(products, eq(products.id, productVariants.productId))
      .where(
        and(
          eq(productVariants.active, true),
          eq(products.status, "active"),
          lte(inventory.quantity, 3),
        ),
      )
      .orderBy(asc(inventory.quantity), asc(products.name))
      .limit(6),
    db
      .select({ total: sql<number>`coalesce(sum(${orderItems.quantity}), 0)::int` })
      .from(orderItems),
    canViewOrders
      ? db
          .select({
            id: orders.id,
            orderNumber: orders.orderNumber,
            email: orders.email,
            status: orders.status,
            paymentStatus: orders.paymentStatus,
            totalMinor: orders.totalMinor,
            currency: orders.currency,
            placedAt: orders.placedAt,
          })
          .from(orders)
          .orderBy(desc(orders.placedAt))
          .limit(6)
      : Promise.resolve([]),
    db
      .select({
        name: sql<string>`coalesce(${categories.name}, 'Uncategorised')`,
        count: sql<number>`count(${products.id})::int`,
      })
      .from(products)
      .leftJoin(categories, eq(categories.id, products.categoryId))
      .groupBy(categories.name)
      .orderBy(desc(sql`count(${products.id})`))
      .limit(8),
    db
      .select({ count: sql<number>`count(*)::int` })
      .from(collections)
      .where(eq(collections.status, "published")),
  ]);

  const activeProducts = productCounts.find((row) => row.status === "active")?.count ?? 0;
  const draftProducts = productCounts.find((row) => row.status === "draft")?.count ?? 0;
  const orderSummary = orderSummaryRows[0];
  const orderCount = orderSummary?.orderCount ?? 0;
  const revenueMinor = orderSummary?.revenueMinor ?? 0;
  const currency = orderSummary?.currency ?? null;
  const pendingOrders = pendingOrdersRows[0]?.count ?? 0;
  const requestedReturns = requestedReturnsRows[0]?.count ?? 0;
  const mediaCount = mediaCountRows[0]?.count ?? 0;
  const itemsSold = itemsSoldRows[0]?.total ?? 0;
  const lowStockCount = lowStockRows[0]?.total ?? 0;
  const publishedCollections = publishedCollectionsRows[0]?.count ?? 0;
  const maxCategoryCount = Math.max(...categoryMix.map((row) => row.count), 1);
  const firstName = session.user.name?.split(" ")[0] || "Admin";

  const kpis = [
    {
      label: "Net revenue",
      value: orderCount > 0 && currency ? formatMoney({ amount: revenueMinor, currency }) : "—",
      detail:
        orderCount > 0
          ? `Across ${orderCount} ${orderCount === 1 ? "order" : "orders"}`
          : "No orders recorded yet",
      icon: TrendingUp,
      href: canViewOrders ? "/admin/orders" : undefined,
    },
    {
      label: "Orders",
      value: String(orderCount),
      detail:
        orderCount > 0
          ? `${pendingOrders} pending · ${itemsSold} items sold`
          : "Orders appear after checkout",
      icon: ShoppingBag,
      href: canViewOrders ? "/admin/orders" : undefined,
    },
    {
      label: "Active products",
      value: String(activeProducts),
      detail: `${draftProducts} ${draftProducts === 1 ? "draft" : "drafts"} · ${publishedCollections} published ${publishedCollections === 1 ? "collection" : "collections"}`,
      icon: Package,
      href: canViewCatalogue ? "/admin/catalogue" : undefined,
    },
    {
      label: "Low stock variants",
      value: String(lowStockCount),
      detail: lowStockCount > 0 ? "At or below 3 units remaining" : "Every variant is well stocked",
      icon: AlertTriangle,
      href: canViewCatalogue ? "/admin/catalogue" : undefined,
      attention: lowStockCount > 0,
    },
  ];

  const miniStats = [
    {
      label: "Pending orders",
      value: pendingOrders,
      icon: ShoppingBag,
      href: canViewOrders ? "/admin/orders" : undefined,
    },
    {
      label: "Return requests",
      value: requestedReturns,
      icon: RotateCcw,
      href: canViewOrders ? "/admin/returns" : undefined,
    },
    {
      label: "Draft products",
      value: draftProducts,
      icon: FileText,
      href: canViewCatalogue ? "/admin/catalogue?status=draft" : undefined,
    },
    {
      label: "Media assets",
      value: mediaCount,
      icon: Images,
      href: canViewMedia ? "/admin/media" : undefined,
    },
  ];

  const quickActions = [
    {
      href: "/admin/catalogue/new",
      label: "Add new product",
      description: "Start a draft with variants and images",
      icon: Plus,
      show: canCreateProduct,
    },
    {
      href: "/admin/catalogue",
      label: "Manage catalogue",
      description: "Products, categories and collections",
      icon: Package,
      show: canViewCatalogue,
    },
    {
      href: "/admin/orders",
      label: "Manage orders",
      description: "Payment, fulfilment and notes",
      icon: ShoppingBag,
      show: canViewOrders,
    },
    {
      href: "/admin/returns",
      label: "Review returns",
      description: "Approve, receive and record refunds",
      icon: RotateCcw,
      show: canViewOrders,
    },
    {
      href: "/admin/media",
      label: "Media library",
      description: "Product photography and alt text",
      icon: ImageIcon,
      show: canViewMedia,
    },
    {
      href: "/admin/content",
      label: "Edit content pages",
      description: "Policies and storefront copy",
      icon: FileText,
      show: canViewContent,
    },
    {
      href: "/admin/settings",
      label: "Store settings",
      description: "Checkout currency and fulfilment",
      icon: Settings,
      show: canViewSettings,
    },
  ].filter((action) => action.show);

  return (
    <Container className="py-8 lg:py-12">
      <header className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-xs font-medium tracking-[0.16em] text-muted-foreground uppercase">
            {todayFormatter.format(new Date())}
          </p>
          <h1 className="mt-2 font-display text-4xl leading-tight sm:text-5xl">
            Welcome back, {firstName}.
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
            Here is what is happening across the CANAVEDA studio and storefront today.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {canCreateProduct ? (
            <Button asChild>
              <Link href="/admin/catalogue/new">
                <Plus className="size-4" aria-hidden="true" />
                New product
              </Link>
            </Button>
          ) : null}
          {canViewOrders ? (
            <Button asChild variant="outline">
              <Link href="/admin/orders">
                <ShoppingBag className="size-4" aria-hidden="true" />
                View orders
              </Link>
            </Button>
          ) : null}
        </div>
      </header>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          const body = (
            <>
              <div className="flex items-start justify-between gap-4">
                <p className="text-sm text-muted-foreground">{kpi.label}</p>
                <span
                  className={cn(
                    "flex size-9 items-center justify-center rounded-xl bg-surface-muted text-muted-foreground transition-colors",
                    kpi.attention && "text-warning",
                  )}
                >
                  <Icon className="size-4" aria-hidden="true" />
                </span>
              </div>
              <p className="mt-4 truncate font-display text-3xl leading-none text-foreground sm:text-4xl">
                {kpi.value}
              </p>
              <p className="mt-2.5 flex items-center gap-1.5 text-xs text-muted-foreground">
                {kpi.detail}
                {kpi.href ? (
                  <ArrowUpRight
                    className="size-3.5 opacity-0 transition-opacity group-hover:opacity-100"
                    aria-hidden="true"
                  />
                ) : null}
              </p>
            </>
          );

          return kpi.href ? (
            <Link
              key={kpi.label}
              href={kpi.href}
              className="group rounded-2xl border border-border bg-surface p-5 transition-[border-color,box-shadow] hover:border-border-strong hover:shadow-soft"
            >
              {body}
            </Link>
          ) : (
            <div key={kpi.label} className="rounded-2xl border border-border bg-surface p-5">
              {body}
            </div>
          );
        })}
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {miniStats.map((stat) => {
          const Icon = stat.icon;
          const body = (
            <>
              <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-surface-muted text-muted-foreground">
                <Icon className="size-4" aria-hidden="true" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-xs text-muted-foreground">{stat.label}</span>
                <span className="mt-0.5 block font-display text-2xl leading-none text-foreground">
                  {stat.value}
                </span>
              </span>
              {stat.href ? (
                <ChevronRight
                  className="size-4 shrink-0 text-muted-foreground"
                  aria-hidden="true"
                />
              ) : null}
            </>
          );

          return stat.href ? (
            <Link
              key={stat.label}
              href={stat.href}
              className="flex items-center gap-3 rounded-2xl border border-border bg-surface px-4 py-3.5 transition-[border-color,box-shadow] hover:border-border-strong hover:shadow-soft"
            >
              {body}
            </Link>
          ) : (
            <div
              key={stat.label}
              className="flex items-center gap-3 rounded-2xl border border-border bg-surface px-4 py-3.5"
            >
              {body}
            </div>
          );
        })}
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)] xl:items-start">
        <div className="grid gap-6">
          {canViewOrders ? (
            <section className="overflow-hidden rounded-2xl border border-border bg-surface">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border p-5 sm:p-6">
                <div>
                  <h2 className="font-display text-2xl leading-tight">Recent orders</h2>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Latest customer orders across the storefront.
                  </p>
                </div>
                <Button asChild size="sm" variant="ghost">
                  <Link href="/admin/orders">
                    All orders <ArrowRight className="size-4" aria-hidden="true" />
                  </Link>
                </Button>
              </div>

              {recentOrders.length === 0 ? (
                <div className="px-6 py-12 text-center">
                  <div className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-surface-muted text-muted-foreground">
                    <ShoppingBag className="size-5" aria-hidden="true" />
                  </div>
                  <p className="mt-4 font-display text-2xl">No orders yet</p>
                  <p className="mx-auto mt-2 max-w-sm text-sm text-muted-foreground">
                    Orders will appear here as soon as a customer completes checkout.
                  </p>
                </div>
              ) : (
                <ul className="divide-y divide-border">
                  {recentOrders.map((order) => (
                    <li key={order.id}>
                      <Link
                        href={`/admin/orders/${order.orderNumber}`}
                        className="group flex flex-wrap items-center justify-between gap-3 p-4 transition-colors hover:bg-surface-muted/40 sm:px-6"
                      >
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="font-medium text-foreground">{order.orderNumber}</p>
                            <Badge
                              variant={orderStatusVariant(order.status)}
                              className="capitalize"
                            >
                              {order.status}
                            </Badge>
                          </div>
                          <p className="mt-1 truncate text-xs text-muted-foreground">
                            {order.email} · {dateFormatter.format(new Date(order.placedAt))}
                          </p>
                        </div>
                        <div className="flex items-center gap-3">
                          <p className="font-medium tabular-nums text-foreground">
                            {formatMoney({ amount: order.totalMinor, currency: order.currency })}
                          </p>
                          <ChevronRight
                            className="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5"
                            aria-hidden="true"
                          />
                        </div>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          ) : null}

          {canViewCatalogue ? (
            <section className="rounded-2xl border border-border bg-surface p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-display text-2xl leading-tight">Catalogue mix</h2>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Products grouped by category.
                  </p>
                </div>
                <Button asChild size="sm" variant="ghost">
                  <Link href="/admin/catalogue">
                    Catalogue <ArrowRight className="size-4" aria-hidden="true" />
                  </Link>
                </Button>
              </div>
              {categoryMix.length === 0 ? (
                <p className="mt-6 text-sm text-muted-foreground">No products recorded yet.</p>
              ) : (
                <ul className="mt-5 grid gap-4">
                  {categoryMix.map((row) => (
                    <li key={row.name}>
                      <div className="flex items-baseline justify-between gap-3 text-sm">
                        <span className="text-foreground">{row.name}</span>
                        <span className="text-xs tabular-nums text-muted-foreground">
                          {row.count} {row.count === 1 ? "product" : "products"}
                        </span>
                      </div>
                      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-surface-muted">
                        <div
                          className="h-full rounded-full bg-primary"
                          style={{
                            width: `${Math.max(6, Math.round((row.count / maxCategoryCount) * 100))}%`,
                          }}
                        />
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          ) : null}
        </div>

        <div className="grid gap-6">
          {canViewCatalogue ? (
            <section className="rounded-2xl border border-border bg-surface">
              <div className="flex items-center justify-between gap-3 border-b border-border p-5">
                <div className="flex items-center gap-3">
                  <span
                    className={cn(
                      "flex size-9 items-center justify-center rounded-xl bg-surface-muted text-muted-foreground",
                      lowStockCount > 0 && "text-warning",
                    )}
                  >
                    <AlertTriangle className="size-4" aria-hidden="true" />
                  </span>
                  <div>
                    <h2 className="font-display text-xl leading-tight">Stock watch</h2>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      Active variants with 3 units or fewer
                    </p>
                  </div>
                </div>
                {lowStockCount > 0 ? <Badge variant="warning">{lowStockCount}</Badge> : null}
              </div>

              {lowStockRows.length === 0 ? (
                <div className="flex items-start gap-3 p-5">
                  <CheckCircle2
                    className="mt-0.5 size-4 shrink-0 text-success"
                    aria-hidden="true"
                  />
                  <p className="text-sm text-muted-foreground">
                    All active variants are well stocked.
                  </p>
                </div>
              ) : (
                <ul className="divide-y divide-border">
                  {lowStockRows.map((row) => (
                    <li key={row.variantId}>
                      <Link
                        href={`/admin/catalogue/${row.productId}`}
                        className="flex items-center justify-between gap-3 p-4 transition-colors hover:bg-surface-muted/40"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium text-foreground">
                            {row.productName}
                          </p>
                          <p className="mt-0.5 truncate text-xs text-muted-foreground">
                            {row.variantTitle} · {row.sku}
                          </p>
                        </div>
                        <Badge
                          variant={row.quantity <= 0 ? "danger" : "warning"}
                          className="shrink-0 tabular-nums"
                        >
                          {row.quantity} left
                        </Badge>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          ) : null}

          <section className="rounded-2xl border border-border bg-surface p-5">
            <h2 className="font-display text-xl leading-tight">Quick actions</h2>
            <p className="mt-1 text-sm text-muted-foreground">Common studio tasks.</p>
            <div className="mt-4 grid gap-2">
              {quickActions.map((action) => {
                const Icon = action.icon;

                return (
                  <Link
                    key={action.href}
                    href={action.href}
                    className="group flex items-center gap-3 rounded-xl border border-border p-3 transition-colors hover:bg-surface-muted"
                  >
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-surface-muted text-muted-foreground transition-colors group-hover:text-foreground">
                      <Icon className="size-4" aria-hidden="true" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-medium text-foreground">
                        {action.label}
                      </span>
                      <span className="mt-0.5 block truncate text-xs text-muted-foreground">
                        {action.description}
                      </span>
                    </span>
                    <ArrowUpRight
                      className="size-4 shrink-0 text-muted-foreground"
                      aria-hidden="true"
                    />
                  </Link>
                );
              })}
              <Link
                href="/"
                target="_blank"
                rel="noreferrer"
                className="group flex items-center gap-3 rounded-xl border border-dashed border-border p-3 text-sm text-muted-foreground transition-colors hover:bg-surface-muted hover:text-foreground"
              >
                <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-surface-muted">
                  <Store className="size-4" aria-hidden="true" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-medium text-foreground">Open storefront</span>
                  <span className="mt-0.5 block text-xs">Preview the public site</span>
                </span>
                <ArrowUpRight className="size-4 shrink-0" aria-hidden="true" />
              </Link>
            </div>
          </section>
        </div>
      </div>
    </Container>
  );
}
