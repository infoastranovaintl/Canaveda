import { formatMoney } from "@canaveda/domain";
import { Badge } from "@canaveda/ui";

import type { OrderDetail } from "@/lib/orders";

const dateFormatter = new Intl.DateTimeFormat("en", { dateStyle: "medium" });

function returnStatusVariant(status: string) {
  if (status === "requested") return "warning" as const;
  if (status === "rejected") return "danger" as const;
  if (status === "approved" || status === "received") return "accent" as const;
  if (status === "refunded") return "success" as const;
  return "neutral" as const;
}

export function OrderSummary({ order }: { order: OrderDetail }) {
  return (
    <div className="grid gap-6">
      <section className="overflow-hidden rounded-2xl border border-border bg-surface">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border p-5 sm:p-6">
          <h2 className="font-display text-2xl leading-tight">Items</h2>
          <Badge variant="outline">
            {order.itemCount} {order.itemCount === 1 ? "item" : "items"}
          </Badge>
        </div>
        <ul className="divide-y divide-border">
          {order.items.map((item) => (
            <li
              key={item.id}
              className="flex flex-wrap items-start justify-between gap-4 p-5 sm:px-6"
            >
              <div className="min-w-0">
                <p className="font-medium text-foreground">{item.productName}</p>
                <p className="mt-1 text-xs tracking-wide text-muted-foreground">
                  {item.variantTitle} · {item.sku}
                </p>
                <p className="mt-2 text-sm text-muted-foreground">
                  {item.quantity} ×{" "}
                  {formatMoney({ amount: item.unitPriceMinor, currency: order.currency })}
                </p>
              </div>
              <p className="shrink-0 font-medium tabular-nums text-foreground">
                {formatMoney({ amount: item.totalMinor, currency: order.currency })}
              </p>
            </li>
          ))}
        </ul>

        <dl className="grid gap-2.5 border-t border-border bg-surface-muted/30 p-5 text-sm sm:px-6">
          <div className="flex justify-between gap-4">
            <dt className="text-muted-foreground">Subtotal</dt>
            <dd className="tabular-nums">
              {formatMoney({ amount: order.subtotalMinor, currency: order.currency })}
            </dd>
          </div>
          {order.discountMinor > 0 ? (
            <div className="flex justify-between gap-4">
              <dt className="text-muted-foreground">Discount</dt>
              <dd className="tabular-nums text-success">
                −{formatMoney({ amount: order.discountMinor, currency: order.currency })}
              </dd>
            </div>
          ) : null}
          <div className="flex justify-between gap-4">
            <dt className="text-muted-foreground">Shipping</dt>
            <dd className="tabular-nums">
              {formatMoney({ amount: order.shippingMinor, currency: order.currency })}
            </dd>
          </div>
          {order.taxMinor > 0 ? (
            <div className="flex justify-between gap-4">
              <dt className="text-muted-foreground">Tax</dt>
              <dd className="tabular-nums">
                {formatMoney({ amount: order.taxMinor, currency: order.currency })}
              </dd>
            </div>
          ) : null}
          <div className="mt-1 flex items-baseline justify-between gap-4 border-t border-border pt-3">
            <dt className="font-medium text-foreground">Total</dt>
            <dd className="font-display text-2xl leading-none tabular-nums text-foreground">
              {formatMoney({ amount: order.totalMinor, currency: order.currency })}
            </dd>
          </div>
        </dl>
      </section>

      {order.returns.length > 0 ? (
        <section className="overflow-hidden rounded-2xl border border-border bg-surface">
          <div className="flex items-center justify-between gap-3 border-b border-border p-5 sm:p-6">
            <h2 className="font-display text-2xl leading-tight">Return requests</h2>
            <Badge variant="outline">{order.returns.length}</Badge>
          </div>
          <ul className="divide-y divide-border">
            {order.returns.map((entry) => (
              <li key={entry.id} className="grid gap-2 p-5 text-sm sm:px-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <Badge variant={returnStatusVariant(entry.status)} className="capitalize">
                    {entry.status}
                  </Badge>
                  <span className="text-xs text-muted-foreground">
                    Requested {dateFormatter.format(new Date(entry.requestedAt))}
                  </span>
                </div>
                <p className="text-muted-foreground">{entry.reason}</p>
                <p className="text-foreground">
                  {entry.items.map((item) => `${item.quantity} × ${item.productName}`).join(", ")}
                </p>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}
