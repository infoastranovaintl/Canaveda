"use client";

import { formatMoney } from "@canaveda/domain";
import { Badge, Button, cn } from "@canaveda/ui";
import { ArrowUpRight, ShoppingBag } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

import type { OrderListItem } from "@/lib/orders";

type FilterKey = "all" | "active" | "fulfilled" | "closed";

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

function matchesFilter(order: OrderListItem, filter: FilterKey): boolean {
  if (filter === "all") return true;
  if (filter === "active") return ["pending", "confirmed", "processing"].includes(order.status);
  if (filter === "fulfilled") return order.status === "fulfilled";
  return ["cancelled", "refunded"].includes(order.status);
}

export function OrdersList({ orders }: { orders: OrderListItem[] }) {
  const [filter, setFilter] = useState<FilterKey>("all");
  const filters: { key: FilterKey; label: string }[] = [
    { key: "all", label: "All" },
    { key: "active", label: "In progress" },
    { key: "fulfilled", label: "Fulfilled" },
    { key: "closed", label: "Cancelled" },
  ];
  const filtered = orders.filter((order) => matchesFilter(order, filter));

  return (
    <div className="mt-6">
      <div
        className="flex flex-wrap items-center gap-2 rounded-2xl border border-border bg-surface p-2"
        role="group"
        aria-label="Filter orders by status"
      >
        {filters.map((item) => {
          const count = orders.filter((order) => matchesFilter(order, item.key)).length;
          const active = filter === item.key;

          return (
            <button
              key={item.key}
              type="button"
              aria-pressed={active}
              onClick={() => setFilter(item.key)}
              className={cn(
                "inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm transition-colors",
                active
                  ? "bg-primary font-medium text-primary-foreground"
                  : "text-muted-foreground hover:bg-surface-muted hover:text-foreground",
              )}
            >
              {item.label}
              <span
                className={cn(
                  "rounded-full px-1.5 py-0.5 text-[11px] tabular-nums",
                  active ? "bg-primary-foreground/15" : "bg-surface-muted text-muted-foreground",
                )}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {filtered.length === 0 ? (
        <div className="mt-4 rounded-2xl border border-dashed border-border-strong bg-surface px-6 py-12 text-center">
          <p className="font-display text-2xl">No matching orders</p>
          <p className="mx-auto mt-2 max-w-sm text-sm text-muted-foreground">
            There are no orders in this view.
          </p>
          <Button type="button" variant="outline" className="mt-5" onClick={() => setFilter("all")}>
            Show all orders
          </Button>
        </div>
      ) : (
        <ul className="mt-4 grid gap-3">
          {filtered.map((order) => (
            <li key={order.id}>
              <Link
                href={`/account/orders/${order.orderNumber}`}
                className="group flex flex-col gap-4 rounded-2xl border border-border bg-surface p-4 transition-[border-color,box-shadow] hover:border-border-strong hover:shadow-soft sm:flex-row sm:items-center sm:justify-between sm:p-5"
              >
                <div className="flex min-w-0 items-start gap-4">
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-surface-muted text-muted-foreground">
                    <ShoppingBag className="size-4" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-medium text-foreground">{order.orderNumber}</p>
                      <Badge variant={orderStatusVariant(order.status)} className="capitalize">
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
                </div>

                <div className="flex items-center justify-between gap-4 sm:justify-end">
                  <p className="font-medium tabular-nums text-foreground">
                    {formatMoney({ amount: order.totalMinor, currency: order.currency })}
                  </p>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-border-strong px-3.5 py-2 text-xs font-medium text-foreground transition-colors group-hover:border-accent-fill">
                    View order
                    <ArrowUpRight className="size-3.5" aria-hidden="true" />
                  </span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
