"use server";

import { calculateOrderTotals } from "@canaveda/domain";
import {
  addresses,
  cartItems,
  carts,
  inventory,
  inventoryMovements,
  orderItems,
  orders,
  payments,
  productVariants,
  products,
} from "@canaveda/database";
import type { AddressSnapshot } from "@canaveda/database";
import { checkoutSchema } from "@canaveda/validation";
import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { randomBytes } from "node:crypto";

import { getSession } from "@/lib/auth";
import { getTransactionDb } from "@/lib/db";
import { getStoreSettings, settingsAreReady } from "@/lib/store-settings";

export type CheckoutResult = { ok: true; orderNumber: string } | { ok: false; error: string };

class CheckoutError extends Error {}

function orderNumber(now: Date): string {
  const date = now.toISOString().slice(0, 10).replaceAll("-", "");
  return `CV-${date}-${randomBytes(4).toString("hex").toUpperCase()}`;
}

function snapshot(address: typeof addresses.$inferSelect): AddressSnapshot {
  return {
    fullName: address.fullName,
    company: address.company,
    line1: address.line1,
    line2: address.line2,
    city: address.city,
    region: address.region,
    postalCode: address.postalCode,
    countryCode: address.countryCode,
    phone: address.phone,
  };
}

export async function placeOrder(input: unknown): Promise<CheckoutResult> {
  const session = await getSession();

  if (!session) {
    return { ok: false, error: "Sign in to place the order." };
  }

  const parsed = checkoutSchema.safeParse(input);

  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Check the order and try again.",
    };
  }

  const settings = await getStoreSettings();

  if (!settingsAreReady(settings)) {
    return {
      ok: false,
      error: "Checkout is closed until the store currency and payment method are set.",
    };
  }

  const connection = getTransactionDb();

  try {
    const result = await connection.db.transaction(async (tx) => {
      const [address] = await tx
        .select()
        .from(addresses)
        .where(and(eq(addresses.id, parsed.data.addressId), eq(addresses.userId, session.user.id)))
        .limit(1);

      if (!address) {
        throw new CheckoutError("Choose a saved shipping address.");
      }

      const [cart] = await tx
        .select()
        .from(carts)
        .where(and(eq(carts.userId, session.user.id), eq(carts.status, "active")))
        .limit(1)
        .for("update");

      if (!cart) {
        throw new CheckoutError("Your bag is empty.");
      }

      const items = await tx
        .select()
        .from(cartItems)
        .where(eq(cartItems.cartId, cart.id))
        .for("update");

      if (items.length === 0) {
        throw new CheckoutError("Your bag is empty.");
      }

      const priced = [];
      let subtotalMinor = 0;

      for (const item of items) {
        const [row] = await tx
          .select({
            variantId: productVariants.id,
            variantTitle: productVariants.title,
            sku: productVariants.sku,
            priceMinor: productVariants.priceMinor,
            currency: productVariants.currency,
            variantActive: productVariants.active,
            productName: products.name,
            productStatus: products.status,
            stock: inventory.quantity,
          })
          .from(productVariants)
          .innerJoin(products, eq(products.id, productVariants.productId))
          .innerJoin(inventory, eq(inventory.variantId, productVariants.id))
          .where(eq(productVariants.id, item.variantId))
          .limit(1)
          .for("update");

        if (!row || !row.variantActive || row.productStatus !== "active") {
          throw new CheckoutError("An item in your bag is no longer available.");
        }

        if (row.currency !== settings.currency || row.currency !== cart.currency) {
          throw new CheckoutError("The bag currency does not match the store currency.");
        }

        if (row.stock < item.quantity) {
          throw new CheckoutError(`Only ${row.stock} of ${row.productName} remain in stock.`);
        }

        const lineTotal = row.priceMinor * item.quantity;
        subtotalMinor += lineTotal;
        priced.push({ ...row, quantity: item.quantity, lineTotal });
      }

      const totals = calculateOrderTotals({
        subtotalMinor,
        shippingMinor: settings.shippingFlatMinor,
        taxRateBasisPoints: settings.taxRateBasisPoints,
      });
      const shippingMinor = totals.shippingMinor;
      const taxMinor = totals.taxMinor;
      const totalMinor = totals.totalMinor;
      const now = new Date();
      const number = orderNumber(now);

      const [order] = await tx
        .insert(orders)
        .values({
          orderNumber: number,
          userId: session.user.id,
          cartId: cart.id,
          email: session.user.email,
          status: "pending",
          paymentStatus: "pending",
          fulfillmentStatus: "unfulfilled",
          currency: settings.currency,
          subtotalMinor,
          discountMinor: 0,
          shippingMinor,
          taxMinor,
          totalMinor,
          shippingAddress: snapshot(address),
          billingAddress: snapshot(address),
          customerNote: parsed.data.customerNote || null,
          placedAt: now,
        })
        .returning({ id: orders.id });

      if (!order) {
        throw new CheckoutError("The order could not be created.");
      }

      await tx.insert(orderItems).values(
        priced.map((line) => ({
          orderId: order.id,
          variantId: line.variantId,
          productName: line.productName,
          variantTitle: line.variantTitle,
          sku: line.sku,
          unitPriceMinor: line.priceMinor,
          quantity: line.quantity,
          totalMinor: line.lineTotal,
        })),
      );

      await tx.insert(payments).values({
        orderId: order.id,
        provider: "cash_on_delivery",
        status: "pending",
        amountMinor: totalMinor,
        currency: settings.currency,
      });

      for (const line of priced) {
        await tx
          .update(inventory)
          .set({ quantity: line.stock - line.quantity, updatedAt: now })
          .where(eq(inventory.variantId, line.variantId));

        await tx.insert(inventoryMovements).values({
          variantId: line.variantId,
          orderId: order.id,
          delta: -line.quantity,
          reason: "order",
          note: `Order ${number}`,
        });
      }

      await tx
        .update(carts)
        .set({ status: "converted", updatedAt: now })
        .where(eq(carts.id, cart.id));

      return { orderNumber: number };
    });

    revalidatePath("/cart");
    revalidatePath("/account/orders");

    return { ok: true, orderNumber: result.orderNumber };
  } catch (error) {
    if (error instanceof CheckoutError) {
      return { ok: false, error: error.message };
    }

    return {
      ok: false,
      error: "The order could not be placed. No stock or payment was changed. Try again.",
    };
  } finally {
    await connection.close();
  }
}
