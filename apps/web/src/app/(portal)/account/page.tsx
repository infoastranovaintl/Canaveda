import { formatMoney, isRole } from "@canaveda/domain";
import { Badge, Button, Container } from "@canaveda/ui";
import {
  ArrowRight,
  ArrowUpRight,
  MapPin,
  Package,
  RotateCcw,
  ShoppingBag,
  User,
} from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

import { getAddresses } from "@/lib/addresses";
import { requireSession } from "@/lib/auth";
import { getOrdersForUser, getReturnsForUser } from "@/lib/orders";

export const metadata: Metadata = {
  title: "Your account",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

const dateFormatter = new Intl.DateTimeFormat("en", { dateStyle: "medium" });

function orderStatusVariant(status: string) {
  if (status === "fulfilled") return "success" as const;
  if (status === "confirmed" || status === "processing") return "accent" as const;
  if (status === "cancelled" || status === "refunded") return "danger" as const;
  return "warning" as const;
}

function paymentStatusVariant(status: string) {
  if (status === "paid") return "success" as const;
  if (status === "failed") return "danger" as const;
  if (status === "authorized" || status === "partially_refunded") return "accent" as const;
  return "neutral" as const;
}

function returnStatusVariant(status: string) {
  if (status === "requested") return "warning" as const;
  if (status === "rejected") return "danger" as const;
  if (status === "approved" || status === "received") return "accent" as const;
  if (status === "refunded") return "success" as const;
  return "neutral" as const;
}

function initialsFor(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean).slice(0, 2);

  if (parts.length === 0) return "CA";
  return parts.map((part) => part[0]?.toUpperCase() ?? "").join("");
}

export default async function AccountPage() {
  const session = await requireSession();
  const role = isRole(session.user.role) ? session.user.role : null;
  const [orders, addresses, returns] = await Promise.all([
    getOrdersForUser(session.user.id),
    getAddresses(session.user.id),
    getReturnsForUser(session.user.id),
  ]);

  const displayName = session.user.name || "Account";
  const firstName = displayName.split(" ")[0] || "there";
  const openOrders = orders.filter((order) =>
    ["pending", "confirmed", "processing"].includes(order.status),
  );
  const billableOrders = orders.filter(
    (order) => !["cancelled", "refunded"].includes(order.status),
  );
  const currency = billableOrders[0]?.currency;
  const lifetimeMinor = billableOrders.reduce((total, order) => total + order.totalMinor, 0);
  const activeReturns = returns.filter((entry) =>
    ["requested", "approved", "received"].includes(entry.status),
  );
  const defaultAddress = addresses.find((address) => address.isDefaultShipping) ?? addresses[0];
  const recentOrders = orders.slice(0, 4);
  const recentReturns = returns.slice(0, 2);

  const stats = [
    {
      label: "Total orders",
      value: String(orders.length),
      detail: openOrders.length > 0 ? `${openOrders.length} in progress` : "All caught up",
      icon: Package,
      href: "/account/orders",
    },
    {
      label: "Lifetime total",
      value: currency ? formatMoney({ amount: lifetimeMinor, currency }) : "—",
      detail:
        billableOrders.length > 0
          ? `${billableOrders.length} ${billableOrders.length === 1 ? "order" : "orders"} recorded`
          : "No orders recorded yet",
      icon: ShoppingBag,
      href: "/account/orders",
    },
    {
      label: "Saved addresses",
      value: String(addresses.length),
      detail: defaultAddress ? `Default: ${defaultAddress.label}` : "Add a delivery address",
      icon: MapPin,
      href: "/account/addresses",
    },
    {
      label: "Return requests",
      value: String(returns.length),
      detail: activeReturns.length > 0 ? `${activeReturns.length} active` : "None active",
      icon: RotateCcw,
      href: "/account/returns",
    },
  ];

  return (
    <main id="main">
      <Container className="py-8 lg:py-12">
        <header className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-xs font-medium tracking-[0.16em] text-muted-foreground uppercase">
              Account overview
            </p>
            <h1 className="mt-2 font-display text-4xl leading-tight sm:text-5xl">
              Hello, {firstName}.
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
              Keep your details together and follow every order from placement to delivery.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button asChild>
              <Link href="/shop">
                Continue shopping
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/account/orders">View orders</Link>
            </Button>
          </div>
        </header>

        <section className="feature-panel mt-8 rounded-3xl p-6 sm:p-8">
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div className="flex items-center gap-4">
              <div className="flex size-16 shrink-0 items-center justify-center rounded-2xl border border-panel-foreground/15 bg-panel-foreground/[0.08] font-display text-2xl">
                {initialsFor(displayName)}
              </div>
              <div className="min-w-0">
                <p className="text-[11px] font-medium tracking-[0.18em] text-panel-muted uppercase">
                  Member profile
                </p>
                <h2 className="mt-1 truncate font-display text-2xl leading-tight sm:text-3xl">
                  {displayName}
                </h2>
                <p className="mt-1 truncate text-sm text-panel-muted">{session.user.email}</p>
              </div>
            </div>
            <dl className="grid grid-cols-2 gap-x-8 gap-y-3 text-sm sm:gap-x-12">
              <div>
                <dt className="text-[11px] font-medium tracking-[0.14em] text-panel-muted uppercase">
                  Account role
                </dt>
                <dd className="mt-1.5 flex items-center gap-2 capitalize">
                  <User className="size-3.5 text-panel-muted" aria-hidden="true" />
                  {role ? role.replaceAll("_", " ") : "Customer"}
                </dd>
              </div>
              <div>
                <dt className="text-[11px] font-medium tracking-[0.14em] text-panel-muted uppercase">
                  Default delivery
                </dt>
                <dd className="mt-1.5 flex items-center gap-2">
                  <MapPin className="size-3.5 text-panel-muted" aria-hidden="true" />
                  {defaultAddress
                    ? `${defaultAddress.city}, ${defaultAddress.countryCode}`
                    : "Not set yet"}
                </dd>
              </div>
            </dl>
          </div>
        </section>

        <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {stats.map((stat) => {
            const Icon = stat.icon;

            return (
              <Link
                key={stat.label}
                href={stat.href}
                className="group rounded-2xl border border-border bg-surface p-5 transition-[border-color,box-shadow] hover:border-border-strong hover:shadow-soft"
              >
                <div className="flex items-start justify-between gap-4">
                  <p className="text-sm text-muted-foreground">{stat.label}</p>
                  <span className="flex size-9 items-center justify-center rounded-xl bg-surface-muted text-muted-foreground transition-colors group-hover:text-foreground">
                    <Icon className="size-4" aria-hidden="true" />
                  </span>
                </div>
                <p className="mt-4 truncate font-display text-3xl leading-none text-foreground sm:text-4xl">
                  {stat.value}
                </p>
                <p className="mt-2.5 text-xs text-muted-foreground">{stat.detail}</p>
              </Link>
            );
          })}
        </div>

        <div className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)] xl:items-start">
          <div className="grid gap-6">
            <section className="overflow-hidden rounded-2xl border border-border bg-surface">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border p-5 sm:p-6">
                <div>
                  <h2 className="font-display text-2xl leading-tight">Recent orders</h2>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Order status and payment status show what staff have confirmed.
                  </p>
                </div>
                <Button asChild size="sm" variant="ghost">
                  <Link href="/account/orders">
                    All orders <ArrowRight className="size-4" aria-hidden="true" />
                  </Link>
                </Button>
              </div>

              {recentOrders.length === 0 ? (
                <div className="px-6 py-12 text-center">
                  <div className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-surface-muted text-muted-foreground">
                    <Package className="size-5" aria-hidden="true" />
                  </div>
                  <p className="mt-4 font-display text-2xl">No orders yet</p>
                  <p className="mx-auto mt-2 max-w-sm text-sm text-muted-foreground">
                    Your orders appear here after checkout.
                  </p>
                  <Button asChild className="mt-5">
                    <Link href="/shop">Go to the shop</Link>
                  </Button>
                </div>
              ) : (
                <ul className="divide-y divide-border">
                  {recentOrders.map((order) => (
                    <li key={order.id}>
                      <Link
                        href={`/account/orders/${order.orderNumber}`}
                        className="group flex flex-wrap items-center justify-between gap-4 p-5 transition-colors hover:bg-surface-muted/40 sm:px-6"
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
                            <Badge
                              variant={paymentStatusVariant(order.paymentStatus)}
                              className="capitalize"
                            >
                              payment {order.paymentStatus}
                            </Badge>
                          </div>
                          <p className="mt-2 text-sm text-muted-foreground">
                            {dateFormatter.format(new Date(order.placedAt))} · {order.itemCount}{" "}
                            {order.itemCount === 1 ? "item" : "items"}
                          </p>
                        </div>
                        <div className="flex items-center gap-4">
                          <p className="font-medium tabular-nums text-foreground">
                            {formatMoney({ amount: order.totalMinor, currency: order.currency })}
                          </p>
                          <ArrowUpRight
                            className="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                            aria-hidden="true"
                          />
                        </div>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            {recentReturns.length > 0 ? (
              <section className="overflow-hidden rounded-2xl border border-border bg-surface">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border p-5 sm:p-6">
                  <div>
                    <h2 className="font-display text-2xl leading-tight">Return requests</h2>
                    <p className="mt-1 text-sm text-muted-foreground">
                      Staff review every request before an item is sent back.
                    </p>
                  </div>
                  <Button asChild size="sm" variant="ghost">
                    <Link href="/account/returns">
                      All returns <ArrowRight className="size-4" aria-hidden="true" />
                    </Link>
                  </Button>
                </div>
                <ul className="divide-y divide-border">
                  {recentReturns.map((entry) => (
                    <li
                      key={entry.id}
                      className="flex flex-wrap items-start justify-between gap-3 p-5 sm:px-6"
                    >
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <Link
                            href={`/account/orders/${entry.orderNumber}`}
                            className="font-medium text-foreground underline-offset-4 hover:underline"
                          >
                            {entry.orderNumber}
                          </Link>
                          <Badge variant={returnStatusVariant(entry.status)} className="capitalize">
                            {entry.status}
                          </Badge>
                        </div>
                        <p className="mt-1.5 line-clamp-2 text-sm text-muted-foreground">
                          {entry.reason}
                        </p>
                      </div>
                      <p className="text-xs text-muted-foreground">
                        {dateFormatter.format(new Date(entry.requestedAt))}
                      </p>
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}
          </div>

          <div className="grid gap-6">
            <section className="rounded-2xl border border-border bg-surface">
              <div className="flex items-center justify-between gap-3 border-b border-border p-5">
                <div className="flex items-center gap-3">
                  <span className="flex size-9 items-center justify-center rounded-xl bg-surface-muted text-muted-foreground">
                    <MapPin className="size-4" aria-hidden="true" />
                  </span>
                  <h2 className="font-display text-xl leading-tight">Default address</h2>
                </div>
                {defaultAddress?.isDefaultShipping ? (
                  <Badge variant="outline">Shipping</Badge>
                ) : null}
              </div>
              <div className="p-5">
                {defaultAddress ? (
                  <>
                    <p className="text-sm font-medium text-foreground">{defaultAddress.label}</p>
                    <address className="mt-2 text-sm leading-relaxed text-muted-foreground not-italic">
                      {defaultAddress.fullName}
                      {defaultAddress.company ? `, ${defaultAddress.company}` : ""}
                      <br />
                      {defaultAddress.line1}
                      {defaultAddress.line2 ? `, ${defaultAddress.line2}` : ""}
                      <br />
                      {defaultAddress.city}
                      {defaultAddress.region ? `, ${defaultAddress.region}` : ""}{" "}
                      {defaultAddress.postalCode}
                      <br />
                      {defaultAddress.countryCode}
                    </address>
                    <Button asChild variant="outline" size="sm" className="mt-4">
                      <Link href="/account/addresses">Manage addresses</Link>
                    </Button>
                  </>
                ) : (
                  <>
                    <p className="text-sm text-muted-foreground">
                      Save an address now to make checkout faster later.
                    </p>
                    <Button asChild size="sm" className="mt-4">
                      <Link href="/account/addresses">Add an address</Link>
                    </Button>
                  </>
                )}
              </div>
            </section>

            <section className="rounded-2xl border border-border bg-surface p-5">
              <h2 className="font-display text-xl leading-tight">Need help with an order?</h2>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                Open an order to see its details, or request a return once it has been delivered.
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                <Button asChild size="sm" variant="outline">
                  <Link href="/account/orders">Orders</Link>
                </Button>
                <Button asChild size="sm" variant="ghost">
                  <Link href="/account/returns">Returns</Link>
                </Button>
              </div>
            </section>
          </div>
        </div>
      </Container>
    </main>
  );
}
