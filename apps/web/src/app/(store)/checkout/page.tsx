import { Alert, AlertDescription, Button, Container } from "@canaveda/ui";
import type { Metadata } from "next";
import Link from "next/link";

import { CheckoutForm } from "@/components/store/checkout-form";
import { getAddresses } from "@/lib/addresses";
import { requireSession } from "@/lib/auth";
import { getCartView } from "@/lib/cart";

export const metadata: Metadata = {
  title: "Checkout",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function CheckoutPage() {
  const session = await requireSession();
  const [cart, addresses] = await Promise.all([
    getCartView(session.user.id),
    getAddresses(session.user.id),
  ]);

  return (
    <main id="main">
      <Container className="py-14 lg:py-20">
        <h1 className="mt-3 font-display text-4xl leading-tight sm:text-5xl">Place your order</h1>

        {cart.lines.length === 0 ? (
          <div className="mt-8">
            <Alert>
              <AlertDescription>Your cart is empty.</AlertDescription>
            </Alert>
            <Button asChild className="mt-6">
              <Link href="/shop">Go to the shop</Link>
            </Button>
          </div>
        ) : !cart.checkoutReady ? (
          <div className="mt-8">
            <Alert variant="danger">
              <AlertDescription>
                {cart.checkoutMessage ?? "Checkout is not available."}
              </AlertDescription>
            </Alert>
            <Button asChild variant="outline" className="mt-6">
              <Link href="/cart">Back to cart</Link>
            </Button>
          </div>
        ) : addresses.length === 0 ? (
          <div className="mt-8">
            <Alert>
              <AlertDescription>
                Add a shipping address before you place the order.
              </AlertDescription>
            </Alert>
            <Button asChild className="mt-6">
              <Link href="/account/addresses">Add an address</Link>
            </Button>
          </div>
        ) : (
          <div className="mt-10">
            <CheckoutForm cart={cart} addresses={addresses} />
          </div>
        )}
      </Container>
    </main>
  );
}
