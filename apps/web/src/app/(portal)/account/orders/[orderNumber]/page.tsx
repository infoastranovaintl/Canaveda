import { Badge, Button, cn, Container } from "@canaveda/ui";
import { ArrowLeft, Check, CreditCard, MapPin, RotateCcw, Truck } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { OrderSummary } from "@/components/account/order-summary";
import { ReturnRequestForm } from "@/components/account/return-request-form";
import { requireSession } from "@/lib/auth";
import { getOrderForUser } from "@/lib/orders";

export const metadata: Metadata = {
  title: "Order",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

const placedFormatter = new Intl.DateTimeFormat("en", {
  dateStyle: "long",
  timeStyle: "short",
});

const steps = [
  { label: "Placed", detail: "Order received" },
  { label: "Confirmed", detail: "Details verified" },
  { label: "Processing", detail: "Being prepared" },
  { label: "Fulfilled", detail: "Handed to delivery" },
];

const statusRank: Record<string, number> = {
  pending: 0,
  confirmed: 1,
  processing: 2,
  fulfilled: 3,
};

function statusVariant(status: string) {
  if (["paid", "fulfilled", "delivered"].includes(status)) return "success" as const;
  if (["cancelled", "failed", "refunded", "rejected"].includes(status)) return "danger" as const;
  if (["shipped", "processing", "confirmed", "authorized"].includes(status))
    return "accent" as const;
  return "warning" as const;
}

export default async function OrderDetailPage({
  params,
}: {
  params: Promise<{ orderNumber: string }>;
}) {
  const session = await requireSession();
  const { orderNumber } = await params;
  const order = await getOrderForUser(session.user.id, orderNumber);

  if (!order) {
    notFound();
  }

  const rank = statusRank[order.status] ?? -1;
  const closed = order.status === "cancelled" || order.status === "refunded";
  const delivered = order.fulfillmentStatus === "delivered";
  const trackingHref =
    order.fulfillment?.trackingUrl && /^https?:\/\//i.test(order.fulfillment.trackingUrl)
      ? order.fulfillment.trackingUrl
      : null;

  return (
    <main id="main">
      <Container className="py-8 lg:py-12">
        <Link
          href="/account/orders"
          className="inline-flex items-center gap-2 text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          All orders
        </Link>

        <div className="mt-5 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-xs font-medium tracking-[0.16em] text-muted-foreground uppercase">
              Order
            </p>
            <h1 className="mt-2 font-display text-4xl leading-tight break-all sm:text-5xl">
              {order.orderNumber}
            </h1>
            <p className="mt-2 text-sm text-muted-foreground">
              Placed {placedFormatter.format(new Date(order.placedAt))}
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <Badge variant={statusVariant(order.status)} className="capitalize">
                {order.status}
              </Badge>
              <Badge variant={statusVariant(order.paymentStatus)} className="capitalize">
                payment {order.paymentStatus}
              </Badge>
              <Badge variant="neutral" className="capitalize">
                {order.fulfillmentStatus}
              </Badge>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            {order.returns.length > 0 ? (
              <Button asChild variant="outline">
                <Link href="/account/returns">
                  <RotateCcw className="size-4" aria-hidden="true" />
                  Return requests
                </Link>
              </Button>
            ) : null}
            <Button asChild variant="outline">
              <Link href="/shop">Continue shopping</Link>
            </Button>
          </div>
        </div>

        {closed ? (
          <section className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-border bg-surface p-5 sm:p-6">
            <div>
              <p className="font-medium text-foreground">This order is marked {order.status}.</p>
              <p className="mt-1 text-sm text-muted-foreground">
                Contact the studio if you have a question about this order or its payment.
              </p>
            </div>
            <Badge variant="danger" className="capitalize">
              {order.status}
            </Badge>
          </section>
        ) : (
          <section className="mt-8 rounded-2xl border border-border bg-surface p-5 sm:p-6">
            <ol className="grid grid-cols-2 gap-x-4 gap-y-5 sm:grid-cols-4">
              {steps.map((step, index) => {
                const reached = index <= rank;
                const current = index === rank;

                return (
                  <li key={step.label}>
                    <div
                      className={cn(
                        "h-1 rounded-full",
                        reached ? "bg-primary" : "bg-surface-muted",
                      )}
                    />
                    <div className="mt-3 flex items-center gap-2">
                      <span
                        className={cn(
                          "flex size-5 shrink-0 items-center justify-center rounded-full text-[10px] font-medium",
                          current
                            ? "bg-primary text-primary-foreground"
                            : reached
                              ? "bg-primary/15 text-primary"
                              : "bg-surface-muted text-muted-foreground",
                        )}
                      >
                        {reached && !current ? (
                          <Check className="size-3" aria-hidden="true" />
                        ) : (
                          index + 1
                        )}
                      </span>
                      <p
                        className={cn(
                          "text-sm font-medium",
                          reached ? "text-foreground" : "text-muted-foreground",
                        )}
                      >
                        {step.label}
                      </p>
                    </div>
                    <p className="mt-1 pl-7 text-xs text-muted-foreground">{step.detail}</p>
                  </li>
                );
              })}
            </ol>
            {delivered ? (
              <p className="mt-5 flex items-center gap-2 border-t border-border pt-4 text-sm text-success">
                <Check className="size-4" aria-hidden="true" />
                Delivered — you can request a return below.
              </p>
            ) : null}
          </section>
        )}

        <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] lg:items-start">
          <OrderSummary order={order} />

          <div className="grid gap-6">
            <section className="rounded-2xl border border-border bg-surface">
              <div className="flex items-center gap-3 border-b border-border p-5">
                <span className="flex size-9 items-center justify-center rounded-xl bg-surface-muted text-muted-foreground">
                  <MapPin className="size-4" aria-hidden="true" />
                </span>
                <h2 className="font-display text-xl leading-tight">Shipping address</h2>
              </div>
              <div className="p-5">
                <address className="text-sm leading-relaxed text-muted-foreground not-italic">
                  <span className="font-medium text-foreground">
                    {order.shippingAddress.fullName}
                  </span>
                  {order.shippingAddress.company ? (
                    <>
                      <br />
                      {order.shippingAddress.company}
                    </>
                  ) : null}
                  <br />
                  {order.shippingAddress.line1}
                  {order.shippingAddress.line2 ? (
                    <>
                      <br />
                      {order.shippingAddress.line2}
                    </>
                  ) : null}
                  <br />
                  {order.shippingAddress.city}
                  {order.shippingAddress.region ? `, ${order.shippingAddress.region}` : ""}{" "}
                  {order.shippingAddress.postalCode}
                  <br />
                  {order.shippingAddress.countryCode}
                </address>
              </div>
            </section>

            {order.fulfillment &&
            (order.fulfillment.carrier ||
              order.fulfillment.trackingNumber ||
              order.fulfillment.trackingUrl) ? (
              <section className="rounded-2xl border border-border bg-surface">
                <div className="flex items-center gap-3 border-b border-border p-5">
                  <span className="flex size-9 items-center justify-center rounded-xl bg-surface-muted text-muted-foreground">
                    <Truck className="size-4" aria-hidden="true" />
                  </span>
                  <h2 className="font-display text-xl leading-tight">Delivery</h2>
                </div>
                <dl className="grid gap-3 p-5 text-sm">
                  <div className="flex items-baseline justify-between gap-4">
                    <dt className="text-muted-foreground">Status</dt>
                    <dd className="font-medium capitalize text-foreground">
                      {order.fulfillment.status}
                    </dd>
                  </div>
                  {order.fulfillment.carrier ? (
                    <div className="flex items-baseline justify-between gap-4">
                      <dt className="text-muted-foreground">Carrier</dt>
                      <dd className="text-right font-medium text-foreground">
                        {order.fulfillment.carrier}
                      </dd>
                    </div>
                  ) : null}
                  {order.fulfillment.trackingNumber ? (
                    <div className="flex items-baseline justify-between gap-4">
                      <dt className="text-muted-foreground">Tracking number</dt>
                      <dd className="text-right font-medium break-all text-foreground">
                        {trackingHref ? (
                          <a
                            href={trackingHref}
                            target="_blank"
                            rel="noreferrer"
                            className="underline underline-offset-4 hover:decoration-current"
                          >
                            {order.fulfillment.trackingNumber}
                          </a>
                        ) : (
                          order.fulfillment.trackingNumber
                        )}
                      </dd>
                    </div>
                  ) : null}
                </dl>
              </section>
            ) : null}

            <section className="rounded-2xl border border-border bg-surface">
              <div className="flex items-center gap-3 border-b border-border p-5">
                <span className="flex size-9 items-center justify-center rounded-xl bg-surface-muted text-muted-foreground">
                  <CreditCard className="size-4" aria-hidden="true" />
                </span>
                <h2 className="font-display text-xl leading-tight">Payment</h2>
              </div>
              <div className="grid gap-3 p-5 text-sm">
                <div className="flex items-baseline justify-between gap-4">
                  <span className="text-muted-foreground">Method</span>
                  <span className="text-right font-medium capitalize text-foreground">
                    {order.payment ? order.payment.provider.replaceAll("_", " ") : "Not recorded"}
                  </span>
                </div>
                <div className="flex items-baseline justify-between gap-4">
                  <span className="text-muted-foreground">Status</span>
                  <Badge
                    variant={statusVariant(order.payment?.status ?? order.paymentStatus)}
                    className="capitalize"
                  >
                    {order.payment?.status ?? order.paymentStatus}
                  </Badge>
                </div>
                <div className="flex items-baseline justify-between gap-4 border-t border-border pt-3">
                  <span className="text-muted-foreground">Email</span>
                  <span className="truncate text-right text-foreground">{order.email}</span>
                </div>
                {order.customerNote ? (
                  <div className="border-t border-border pt-3">
                    <p className="text-muted-foreground">Your note</p>
                    <p className="mt-1 leading-relaxed text-foreground">{order.customerNote}</p>
                  </div>
                ) : null}
              </div>
            </section>
          </div>
        </div>

        {delivered ? (
          <div className="mt-6">
            <ReturnRequestForm
              orderNumber={order.orderNumber}
              items={order.items.map((item) => ({
                id: item.id,
                productName: item.productName,
                quantity: item.quantity,
              }))}
            />
          </div>
        ) : null}
      </Container>
    </main>
  );
}
