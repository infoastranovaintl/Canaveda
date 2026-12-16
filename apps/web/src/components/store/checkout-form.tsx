"use client";

import { formatMoney } from "@canaveda/domain";
import {
  Alert,
  AlertDescription,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Field,
  Textarea,
} from "@canaveda/ui";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { placeOrder } from "@/app/(store)/checkout/actions";
import type { AddressItem } from "@/lib/addresses";
import type { CartView } from "@/lib/cart-types";

export function CheckoutForm({ cart, addresses }: { cart: CartView; addresses: AddressItem[] }) {
  const router = useRouter();
  const defaultAddress =
    addresses.find((address) => address.isDefaultShipping)?.id ?? addresses[0]?.id ?? "";
  const [addressId, setAddressId] = useState(defaultAddress);
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSaving(true);

    try {
      const result = await placeOrder({ addressId, customerNote: note });

      if (!result.ok) {
        setError(result.error);
        return;
      }

      router.push(`/account/orders/${result.orderNumber}`);
      router.refresh();
    } catch {
      setError("The order could not be placed. Check the connection and try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr] lg:items-start">
      <div className="grid gap-6">
        {error ? (
          <Alert variant="danger">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        ) : null}

        <Card>
          <CardHeader>
            <CardTitle>Shipping address</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-3">
              {addresses.map((address) => (
                <label
                  key={address.id}
                  className="flex cursor-pointer gap-3 rounded-xl border border-border p-4 text-sm has-[:checked]:border-primary"
                >
                  <input
                    type="radio"
                    name="addressId"
                    value={address.id}
                    checked={addressId === address.id}
                    onChange={() => setAddressId(address.id)}
                    className="mt-1 accent-primary"
                  />
                  <span>
                    <span className="block font-medium">{address.label}</span>
                    <span className="mt-1 block text-muted-foreground">
                      {address.fullName}, {address.line1}
                      {address.line2 ? `, ${address.line2}` : ""}, {address.city}{" "}
                      {address.postalCode}, {address.countryCode}
                    </span>
                  </span>
                </label>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Payment</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-3 text-sm">
            <p className="font-medium">Cash on delivery</p>
            <p className="leading-relaxed text-muted-foreground">
              Pay when the order is delivered. The order starts with payment pending. Staff confirm
              payment after delivery.
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Order note</CardTitle>
          </CardHeader>
          <CardContent>
            <Field id="order-note" label="Note for staff" hint="Optional. 500 characters or less.">
              <Textarea
                value={note}
                rows={4}
                maxLength={500}
                onChange={(event) => setNote(event.target.value)}
              />
            </Field>
          </CardContent>
        </Card>
      </div>

      <Card className="lg:sticky lg:top-24">
        <CardHeader>
          <CardTitle>Your order</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4">
          <ul className="grid gap-3 border-b border-border pb-4 text-sm">
            {cart.lines.map((line) => (
              <li key={line.id} className="flex justify-between gap-4">
                <span className="text-muted-foreground">
                  {line.quantity} × {line.productName}
                  <span className="block text-xs">{line.variantTitle}</span>
                </span>
                <span className="shrink-0">
                  {formatMoney({ amount: line.lineTotalMinor, currency: line.currency })}
                </span>
              </li>
            ))}
          </ul>

          <div className="grid gap-2 text-sm">
            <div className="flex justify-between gap-4">
              <span className="text-muted-foreground">Subtotal</span>
              <span>{formatMoney({ amount: cart.subtotalMinor, currency: cart.currency })}</span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-muted-foreground">Shipping</span>
              <span>{formatMoney({ amount: cart.shippingMinor, currency: cart.currency })}</span>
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

          <Button type="submit" size="lg" loading={saving} disabled={!addressId}>
            Place order
          </Button>
          <p className="text-xs leading-relaxed text-muted-foreground">
            The server checks prices, stock and totals again. Cash is collected on delivery.
          </p>
        </CardContent>
      </Card>
    </form>
  );
}
