import { Button, Container } from "@canaveda/ui";
import { ArrowRight, Package } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

import { OrdersList } from "@/components/account/orders-list";
import { requireSession } from "@/lib/auth";
import { getOrdersForUser } from "@/lib/orders";

export const metadata: Metadata = {
  title: "Orders",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function OrdersPage() {
  const session = await requireSession();
  const orders = await getOrdersForUser(session.user.id);

  return (
    <main id="main">
      <Container className="py-8 lg:py-12">
        <header className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-medium tracking-[0.16em] text-muted-foreground uppercase">
              Account
            </p>
            <h1 className="mt-2 font-display text-4xl leading-tight sm:text-5xl">Orders</h1>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground">
              Order status and payment status show what staff have confirmed. Open an order to see
              its items, delivery address and returns.
            </p>
          </div>
          <Button asChild variant="outline">
            <Link href="/shop">
              Continue shopping
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </Button>
        </header>

        {orders.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-dashed border-border-strong bg-surface px-6 py-16 text-center">
            <div className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-surface-muted text-muted-foreground">
              <Package className="size-5" aria-hidden="true" />
            </div>
            <p className="mt-4 font-display text-2xl">No orders yet</p>
            <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
              Your orders appear here after checkout.
            </p>
            <Button asChild className="mt-6">
              <Link href="/shop">Go to the shop</Link>
            </Button>
          </div>
        ) : (
          <>
            <p className="mt-5 text-xs font-medium tracking-[0.14em] text-muted-foreground uppercase">
              {orders.length} {orders.length === 1 ? "order" : "orders"} on record
            </p>
            <OrdersList orders={orders} />
          </>
        )}
      </Container>
    </main>
  );
}
