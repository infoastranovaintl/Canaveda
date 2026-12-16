import { formatMoney } from "@canaveda/domain";
import {
  Badge,
  Button,
  Container,
  Input,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@canaveda/ui";
import { ChevronRight, RotateCcw, Search, ShoppingBag } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

import { requirePermission } from "@/lib/auth";
import { getAdminOrders } from "@/lib/admin-orders";

export const metadata: Metadata = {
  title: "Orders",
};

export const dynamic = "force-dynamic";

const dateTimeFormatter = new Intl.DateTimeFormat("en", {
  dateStyle: "medium",
  timeStyle: "short",
});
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
  return "warning" as const;
}

function fulfillmentVariant(status: string) {
  if (status === "delivered") return "success" as const;
  if (status === "shipped" || status === "preparing") return "accent" as const;
  if (status === "cancelled") return "danger" as const;
  return "neutral" as const;
}

export default async function AdminOrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  await requirePermission("orders:read");
  const params = await searchParams;
  const query = params.q?.trim() ?? "";
  const orders = await getAdminOrders(query);

  return (
    <Container className="py-8 lg:py-12">
      <header className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium tracking-[0.16em] text-muted-foreground uppercase">
            Operations
          </p>
          <h1 className="mt-2 font-display text-4xl leading-tight sm:text-5xl">Orders</h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground">
            Payment and fulfilment status show what staff have confirmed. No payment provider is
            connected.
          </p>
        </div>
        <Button asChild variant="outline">
          <Link href="/admin/returns">
            <RotateCcw className="size-4" aria-hidden="true" />
            Returns
          </Link>
        </Button>
      </header>

      <form
        action="/admin/orders"
        className="mt-6 flex flex-col gap-2 rounded-2xl border border-border bg-surface p-3 sm:flex-row sm:items-center"
      >
        <div className="relative min-w-0 flex-1">
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            type="search"
            name="q"
            defaultValue={query}
            placeholder="Search by order number or email"
            aria-label="Search orders"
            className="h-11 pl-10"
          />
        </div>
        <div className="flex gap-2">
          <Button type="submit" variant="outline" className="flex-1 sm:flex-none">
            Search
          </Button>
          {query ? (
            <Button asChild variant="ghost" className="flex-1 sm:flex-none">
              <Link href="/admin/orders">Clear</Link>
            </Button>
          ) : null}
        </div>
      </form>

      <p className="mt-5 text-xs font-medium tracking-[0.14em] text-muted-foreground uppercase">
        {orders.length} {orders.length === 1 ? "order" : "orders"}
        {query ? ` for “${query}”` : ""}
      </p>

      {orders.length === 0 ? (
        <div className="mt-4 rounded-2xl border border-dashed border-border-strong bg-surface px-6 py-16 text-center">
          <div className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-surface-muted text-muted-foreground">
            <ShoppingBag className="size-5" aria-hidden="true" />
          </div>
          <p className="mt-4 font-display text-2xl">
            {query ? "No orders match your search" : "No orders yet"}
          </p>
          <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
            {query
              ? "Try a different order number or email address."
              : "Orders appear after a customer completes checkout."}
          </p>
          {query ? (
            <Button asChild variant="outline" className="mt-5">
              <Link href="/admin/orders">Show all orders</Link>
            </Button>
          ) : null}
        </div>
      ) : (
        <div className="mt-4">
          {/* Desktop table */}
          <div className="hidden overflow-hidden rounded-2xl border border-border bg-surface lg:block">
            <Table className="min-w-[920px]">
              <TableHeader className="bg-surface-muted/40">
                <TableRow className="hover:bg-transparent">
                  <TableHead className="h-11 pl-5 text-[11px] font-medium tracking-[0.12em] uppercase">
                    Order
                  </TableHead>
                  <TableHead className="h-11 text-[11px] font-medium tracking-[0.12em] uppercase">
                    Customer
                  </TableHead>
                  <TableHead className="h-11 text-[11px] font-medium tracking-[0.12em] uppercase">
                    Status
                  </TableHead>
                  <TableHead className="h-11 text-[11px] font-medium tracking-[0.12em] uppercase">
                    Payment
                  </TableHead>
                  <TableHead className="h-11 text-[11px] font-medium tracking-[0.12em] uppercase">
                    Fulfilment
                  </TableHead>
                  <TableHead className="h-11 text-[11px] font-medium tracking-[0.12em] uppercase">
                    Total
                  </TableHead>
                  <TableHead className="h-11 pr-5 text-right text-[11px] font-medium tracking-[0.12em] uppercase">
                    Action
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {orders.map((order) => (
                  <TableRow key={order.id}>
                    <TableCell className="py-3.5 pl-5">
                      <div className="flex flex-col gap-1">
                        <Link
                          href={`/admin/orders/${order.orderNumber}`}
                          className="font-medium text-foreground underline-offset-4 hover:underline"
                        >
                          {order.orderNumber}
                        </Link>
                        <span className="text-xs text-muted-foreground">
                          {dateTimeFormatter.format(new Date(order.placedAt))}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-col gap-1">
                        <span className="text-sm text-foreground">
                          {order.customerName ?? "Guest"}
                        </span>
                        <span className="text-xs text-muted-foreground">{order.email}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <Badge variant={orderStatusVariant(order.status)} className="capitalize">
                          {order.status}
                        </Badge>
                        {order.returnStatus ? (
                          <Badge variant="outline" className="capitalize">
                            return {order.returnStatus}
                          </Badge>
                        ) : null}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={paymentStatusVariant(order.paymentStatus)}
                        className="capitalize"
                      >
                        {order.paymentStatus}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={fulfillmentVariant(order.fulfillmentStatus)}
                        className="capitalize"
                      >
                        {order.fulfillmentStatus}
                      </Badge>
                    </TableCell>
                    <TableCell className="font-medium tabular-nums text-foreground">
                      {formatMoney({ amount: order.totalMinor, currency: order.currency })}
                    </TableCell>
                    <TableCell className="pr-5 text-right">
                      <Button asChild size="sm" variant="outline">
                        <Link href={`/admin/orders/${order.orderNumber}`}>Open</Link>
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          {/* Compact cards */}
          <ul className="grid gap-3 lg:hidden">
            {orders.map((order) => (
              <li key={order.id}>
                <Link
                  href={`/admin/orders/${order.orderNumber}`}
                  className="group flex items-center gap-3 rounded-2xl border border-border bg-surface p-4 transition-colors hover:border-border-strong"
                >
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-surface-muted text-muted-foreground">
                    <ShoppingBag className="size-4" aria-hidden="true" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-medium text-foreground">{order.orderNumber}</p>
                      <Badge variant={orderStatusVariant(order.status)} className="capitalize">
                        {order.status}
                      </Badge>
                    </div>
                    <p className="mt-1 truncate text-xs text-muted-foreground">
                      {order.customerName ?? "Guest"} · {order.email}
                    </p>
                    <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                      <span>{dateFormatter.format(new Date(order.placedAt))}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-medium text-foreground">
                        {formatMoney({ amount: order.totalMinor, currency: order.currency })}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="capitalize">payment {order.paymentStatus}</span>
                    </div>
                  </div>
                  <ChevronRight
                    className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </Container>
  );
}
