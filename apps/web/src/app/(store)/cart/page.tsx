import { formatMoney } from "@canaveda/domain";
import { Alert, AlertDescription, Button, Card, CardContent, Container } from "@canaveda/ui";
import type { Metadata } from "next";
import Link from "next/link";

import { CartItems } from "@/components/store/cart-items";
import { requireSession } from "@/lib/auth";
import { getCartView } from "@/lib/cart";

export const metadata: Metadata = {
  title: "Your cart",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function CartPage() {
  const session = await requireSession();
  const cart = await getCartView(session.user.id);

  return (
    <main id="main">
      <Container className="py-14 lg:py-20">
        <h1 className="mt-3 font-display text-4xl leading-tight sm:text-5xl">Your cart</h1>

        {cart.lines.length === 0 ? (
          <div className="mt-10 rounded-2xl border border-dashed border-border-strong px-6 py-16 text-center">
            <p className="font-display text-2xl">Your cart is empty</p>
            <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
              Add a piece from the shop to start an order.
            </p>
            <Button asChild className="mt-6">
              <Link href="/shop">Go to the shop</Link>
            </Button>
          </div>
        ) : (
          <div className="mt-10 grid gap-10 lg:grid-cols-[1.35fr_0.65fr] lg:items-start">
            <div>
              <CartItems lines={cart.lines} />
              <Button asChild variant="ghost" className="mt-4">
                <Link href="/shop">Continue shopping</Link>
              </Button>
            </div>

            <Card className="lg:sticky lg:top-24">
              <CardContent className="grid gap-4 pt-6">
                <h2 className="font-display text-2xl">Summary</h2>

                <div className="grid gap-2 border-y border-border py-4 text-sm">
                  <div className="flex justify-between gap-4">
                    <span className="text-muted-foreground">Subtotal</span>
                    <span>
                      {formatMoney({ amount: cart.subtotalMinor, currency: cart.currency })}
                    </span>
                  </div>
                  <div className="flex justify-between gap-4">
                    <span className="text-muted-foreground">Shipping</span>
                    <span>
                      {formatMoney({ amount: cart.shippingMinor, currency: cart.currency })}
                    </span>
                  </div>
                  {cart.taxMinor > 0 ? (
                    <div className="flex justify-between gap-4">
                      <span className="text-muted-foreground">Tax</span>
                      <span>{formatMoney({ amount: cart.taxMinor, currency: cart.currency })}</span>
                    </div>
                  ) : null}
                  <div className="mt-2 flex justify-between gap-4 border-t border-border pt-3 text-base font-medium">
                    <span>Total</span>
                    <span>{formatMoney({ amount: cart.totalMinor, currency: cart.currency })}</span>
                  </div>
                </div>

                {cart.checkoutMessage ? (
                  <Alert>
                    <AlertDescription>{cart.checkoutMessage}</AlertDescription>
                  </Alert>
                ) : null}

                {cart.checkoutReady ? (
                  <Button asChild size="lg" className="w-full">
                    <Link href="/checkout">Go to checkout</Link>
                  </Button>
                ) : (
                  <Button size="lg" className="w-full" disabled>
                    Go to checkout
                  </Button>
                )}

                <p className="text-xs leading-relaxed text-muted-foreground">
                  Prices are checked again on the server when you place the order.
                </p>
              </CardContent>
            </Card>
          </div>
        )}
      </Container>
    </main>
  );
}
