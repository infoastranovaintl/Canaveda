"use client";

import { formatMoney } from "@canaveda/domain";
import { Alert, AlertDescription, Button } from "@canaveda/ui";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { removeCartItem, updateCartItem } from "@/app/(store)/cart/actions";
import type { CartLine } from "@/lib/cart-types";

import { WovenPlaceholder } from "./woven-placeholder";

export function CartItems({ lines }: { lines: CartLine[] }) {
  const router = useRouter();
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function changeQuantity(line: CartLine, quantity: number) {
    setBusyId(line.id);
    setError(null);

    try {
      const result = await updateCartItem({ itemId: line.id, quantity });

      if (!result.ok) {
        setError(result.error);
        return;
      }

      router.refresh();
    } catch {
      setError("The quantity could not be changed. Try again.");
    } finally {
      setBusyId(null);
    }
  }

  async function remove(line: CartLine) {
    setBusyId(line.id);
    setError(null);

    try {
      const result = await removeCartItem({ itemId: line.id });

      if (!result.ok) {
        setError(result.error);
        return;
      }

      router.refresh();
    } catch {
      setError("The item could not be removed. Try again.");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div>
      {error ? (
        <Alert variant="danger" className="mb-4">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      ) : null}

      <ul className="divide-y divide-border border-y border-border">
        {lines.map((line) => {
          const blocked = !line.active || line.quantity > line.available;

          return (
            <li
              key={line.id}
              className="grid grid-cols-[5rem_minmax(0,1fr)] gap-4 py-6 sm:grid-cols-[7rem_1fr_auto] sm:gap-5"
            >
              <div className="relative aspect-square w-20 self-start overflow-hidden rounded-xl bg-surface-muted sm:w-full sm:self-auto">
                {line.imageUrl ? (
                  <Image
                    src={line.imageUrl}
                    alt={line.imageAlt}
                    fill
                    sizes="112px"
                    className="object-cover"
                  />
                ) : (
                  <WovenPlaceholder />
                )}
              </div>

              <div>
                <Link
                  href={`/shop/${line.productSlug}`}
                  className="font-display text-2xl underline-offset-4 hover:underline"
                >
                  {line.productName}
                </Link>
                <p className="mt-1 text-sm text-muted-foreground">{line.variantTitle}</p>
                <p className="mt-2 text-sm">
                  {formatMoney({ amount: line.unitPriceMinor, currency: line.currency })} each
                </p>
                {!line.active ? (
                  <p className="mt-2 text-sm font-medium text-danger">No longer available</p>
                ) : null}
                {line.active && line.quantity > line.available ? (
                  <p className="mt-2 text-sm font-medium text-danger">
                    Only {line.available} in stock
                  </p>
                ) : null}

                <div className="mt-4 flex flex-wrap items-center gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={busyId === line.id || line.quantity <= 1 || blocked}
                    onClick={() => changeQuantity(line, line.quantity - 1)}
                    aria-label={`Decrease ${line.productName}`}
                  >
                    −
                  </Button>
                  <span className="min-w-8 text-center text-sm" aria-live="polite">
                    {line.quantity}
                  </span>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={busyId === line.id || blocked || line.quantity >= line.available}
                    onClick={() => changeQuantity(line, line.quantity + 1)}
                    aria-label={`Increase ${line.productName}`}
                  >
                    +
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    disabled={busyId === line.id}
                    onClick={() => remove(line)}
                  >
                    Remove
                  </Button>
                </div>
              </div>

              <p className="col-span-2 text-right font-medium sm:col-span-1 sm:col-start-3 sm:row-start-1">
                {formatMoney({ amount: line.lineTotalMinor, currency: line.currency })}
              </p>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
