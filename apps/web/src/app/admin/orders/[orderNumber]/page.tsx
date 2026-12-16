import { formatMoney } from "@canaveda/domain";
import { Badge, Button, Card, CardContent, CardHeader, CardTitle, Container } from "@canaveda/ui";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { AdminOrderPanel } from "@/components/admin/orders/order-panel";
import { requirePermission } from "@/lib/auth";
import { getAdminOrder } from "@/lib/admin-orders";

export const metadata: Metadata = {
  title: "Order",
};

export const dynamic = "force-dynamic";

export default async function AdminOrderPage({
  params,
}: {
  params: Promise<{ orderNumber: string }>;
}) {
  await requirePermission("orders:read");
  const { orderNumber } = await params;
  const order = await getAdminOrder(decodeURIComponent(orderNumber));

  if (!order) {
    notFound();
  }

  return (
    <Container className="py-10 lg:py-14">
      <Link
        href="/admin/orders"
        className="text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
      >
        ← All orders
      </Link>

      <div className="mt-5 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="mt-2 font-display text-4xl leading-tight">{order.orderNumber}</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            {order.email} ·{" "}
            {new Intl.DateTimeFormat("en", { dateStyle: "long", timeStyle: "short" }).format(
              new Date(order.placedAt),
            )}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Badge variant="outline">{order.status}</Badge>
          <Badge variant={order.paymentStatus === "paid" ? "success" : "warning"}>
            payment {order.paymentStatus}
          </Badge>
          <Badge variant="neutral">{order.fulfillmentStatus}</Badge>
        </div>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1.15fr_0.85fr] lg:items-start">
        <div className="grid gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Items</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="divide-y divide-border">
                {order.items.map((item) => (
                  <li key={item.id} className="flex justify-between gap-4 py-4 text-sm">
                    <div>
                      <p className="font-medium">{item.productName}</p>
                      <p className="mt-1 text-muted-foreground">
                        {item.variantTitle} · {item.sku} · {item.quantity} ×{" "}
                        {formatMoney({ amount: item.unitPriceMinor, currency: order.currency })}
                      </p>
                      {item.returnedQuantity > 0 ? (
                        <p className="mt-1 text-xs text-muted-foreground">
                          {item.returnedQuantity} in a return
                        </p>
                      ) : null}
                    </div>
                    <p>{formatMoney({ amount: item.totalMinor, currency: order.currency })}</p>
                  </li>
                ))}
              </ul>
              <dl className="mt-4 grid gap-2 border-t border-border pt-4 text-sm">
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">Subtotal</dt>
                  <dd>{formatMoney({ amount: order.subtotalMinor, currency: order.currency })}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">Shipping</dt>
                  <dd>{formatMoney({ amount: order.shippingMinor, currency: order.currency })}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">Tax</dt>
                  <dd>{formatMoney({ amount: order.taxMinor, currency: order.currency })}</dd>
                </div>
                <div className="flex justify-between border-t border-border pt-3 font-medium">
                  <dt>Total</dt>
                  <dd>{formatMoney({ amount: order.totalMinor, currency: order.currency })}</dd>
                </div>
              </dl>
            </CardContent>
          </Card>

          <div className="grid gap-6 sm:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="text-xl">Shipping address</CardTitle>
              </CardHeader>
              <CardContent>
                <address className="text-sm leading-relaxed text-muted-foreground not-italic">
                  {order.shippingAddress.fullName}
                  <br />
                  {order.shippingAddress.line1}
                  {order.shippingAddress.line2 ? (
                    <>
                      <br />
                      {order.shippingAddress.line2}
                    </>
                  ) : null}
                  <br />
                  {order.shippingAddress.city} {order.shippingAddress.postalCode}
                  <br />
                  {order.shippingAddress.countryCode}
                  {order.shippingAddress.phone ? (
                    <>
                      <br />
                      {order.shippingAddress.phone}
                    </>
                  ) : null}
                </address>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-xl">Customer note</CardTitle>
              </CardHeader>
              <CardContent className="text-sm text-muted-foreground">
                {order.customerNote || "No customer note."}
              </CardContent>
            </Card>
          </div>

          {order.returns.length > 0 ? (
            <Card>
              <CardHeader>
                <CardTitle>Returns</CardTitle>
              </CardHeader>
              <CardContent className="grid gap-3 text-sm">
                {order.returns.map((entry) => (
                  <div key={entry.id} className="border-b border-border pb-3 last:border-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant="outline">{entry.status}</Badge>
                      <span className="text-muted-foreground">
                        {new Intl.DateTimeFormat("en", { dateStyle: "medium" }).format(
                          new Date(entry.requestedAt),
                        )}
                      </span>
                    </div>
                    <p className="mt-2 text-muted-foreground">{entry.reason}</p>
                    <p className="mt-1">
                      {entry.items
                        .map((item) => `${item.quantity} × ${item.productName}`)
                        .join(", ")}
                    </p>
                  </div>
                ))}
                <Button asChild variant="outline" size="sm">
                  <Link href="/admin/returns">Open returns</Link>
                </Button>
              </CardContent>
            </Card>
          ) : null}
        </div>

        <AdminOrderPanel order={order} />
      </div>
    </Container>
  );
}
