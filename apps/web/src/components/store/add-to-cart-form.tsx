"use client";

import { formatMoney } from "@canaveda/domain";
import {
  Alert,
  AlertDescription,
  Button,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@canaveda/ui";
import { Minus, Plus, ShoppingCart } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { addToCart } from "@/app/(store)/cart/actions";
import { AuthDialog } from "@/components/auth/auth-dialog";

interface Variant {
  id: string;
  title: string;
  priceMinor: number;
  currency: string;
  available: number;
}

export function AddToCartForm({ variants }: { variants: Variant[] }) {
  const router = useRouter();
  const firstAvailable = variants.find((variant) => variant.available > 0) ?? variants[0];
  const [variantId, setVariantId] = useState(firstAvailable?.id ?? "");
  const [quantity, setQuantity] = useState(1);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [authOpen, setAuthOpen] = useState(false);
  const selected = variants.find((variant) => variant.id === variantId);
  const max = Math.max(1, selected?.available ?? 1);

  if (variants.length === 0) {
    return (
      <p className="mt-6 rounded-xl border border-dashed border-border px-4 py-4 text-sm text-muted-foreground">
        This product has no active variant. It cannot be purchased.
      </p>
    );
  }

  function changeQty(next: number) {
    setQuantity(Math.min(max, Math.max(1, next)));
  }

  async function submitPurchase() {
    if (!selected || selected.available === 0) return;
    setError(null);
    setSaving(true);

    try {
      const result = await addToCart({
        variantId,
        quantity,
      });

      if (!result.ok) {
        if (result.code === "AUTH_REQUIRED") {
          setAuthOpen(true);
          return;
        }
        setError(result.error);
        return;
      }

      router.push("/checkout");
      router.refresh();
    } catch {
      setError("Could not start checkout. Check the connection and try again.");
    } finally {
      setSaving(false);
    }
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    await submitPurchase();
  }

  return (
    <>
      <form onSubmit={handleSubmit} className="mt-8 space-y-5">
        {error ? (
          <Alert variant="danger">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        ) : null}

        {variants.length > 1 ? (
          <div className="grid gap-2">
            <label htmlFor="variant" className="text-sm font-medium text-foreground">
              Variant
            </label>
            <Select
              value={variantId}
              onValueChange={(value) => {
                setVariantId(value);
                setQuantity(1);
              }}
            >
              <SelectTrigger id="variant" className="h-11 rounded-xl">
                <SelectValue placeholder="Choose a variant" />
              </SelectTrigger>
              <SelectContent>
                {variants.map((variant) => (
                  <SelectItem
                    key={variant.id}
                    value={variant.id}
                    disabled={variant.available === 0}
                  >
                    {variant.title} ·{" "}
                    {formatMoney({ amount: variant.priceMinor, currency: variant.currency })}
                    {variant.available === 0 ? " · out of stock" : ""}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        ) : null}

        <div className="grid gap-2">
          <div className="flex items-center justify-between gap-3">
            <span className="text-sm font-medium text-foreground">Quantity</span>
            {selected ? (
              <p
                className={`text-sm ${selected.available > 0 ? "text-muted-foreground" : "text-danger"}`}
              >
                {selected.available > 0 ? `${selected.available} in stock` : "Out of stock"}
              </p>
            ) : null}
          </div>
          <div className="inline-flex w-fit items-center rounded-xl border border-border bg-background">
            <button
              type="button"
              aria-label="Decrease quantity"
              onClick={() => changeQty(quantity - 1)}
              disabled={quantity <= 1 || saving}
              className="inline-flex h-11 w-11 items-center justify-center text-muted-foreground transition-colors hover:text-foreground disabled:opacity-40"
            >
              <Minus className="size-4" aria-hidden="true" />
            </button>
            <input
              id="quantity"
              name="quantity"
              inputMode="numeric"
              value={quantity}
              onChange={(event) => {
                const raw = event.target.value.replace(/[^\d]/g, "");
                if (!raw) {
                  setQuantity(1);
                  return;
                }
                changeQty(Number(raw));
              }}
              className="h-11 w-14 border-x border-border bg-transparent text-center text-sm font-medium text-foreground outline-none"
              aria-label="Quantity"
            />
            <button
              type="button"
              aria-label="Increase quantity"
              onClick={() => changeQty(quantity + 1)}
              disabled={quantity >= max || saving}
              className="inline-flex h-11 w-11 items-center justify-center text-muted-foreground transition-colors hover:text-foreground disabled:opacity-40"
            >
              <Plus className="size-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="pt-1">
          {selected ? (
            <div className="mb-3 flex items-center justify-between gap-4 rounded-xl bg-surface px-4 py-3 text-sm">
              <span className="text-muted-foreground">Total</span>
              <span className="text-lg font-semibold text-foreground">
                {formatMoney({
                  amount: selected.priceMinor * quantity,
                  currency: selected.currency,
                })}
              </span>
            </div>
          ) : null}

          <Button
            type="submit"
            size="lg"
            loading={saving}
            disabled={!selected || selected.available === 0}
            className="w-full rounded-full"
          >
            <ShoppingCart className="size-4" aria-hidden="true" />
            {selected && selected.available === 0 ? "Out of stock" : "Buy now"}
          </Button>
          <p className="mt-3 text-center text-xs text-muted-foreground sm:text-left">
            Cash on delivery · Sign-in required to place an order
          </p>
        </div>
      </form>

      <AuthDialog
        open={authOpen}
        onOpenChange={setAuthOpen}
        nextPath="/checkout"
        onSuccess={async () => {
          await submitPurchase();
        }}
      />
    </>
  );
}
