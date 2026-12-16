import "server-only";

import { calculateOrderTotals } from "@canaveda/domain";
import {
  cartItems,
  carts,
  inventory,
  media,
  productMedia,
  productVariants,
  products,
} from "@canaveda/database";
import { and, asc, eq, inArray } from "drizzle-orm";

import type { CartView } from "@/lib/cart-types";
import { getDb } from "@/lib/db";
import { getStoreSettings, settingsAreReady } from "@/lib/store-settings";

export async function findActiveCart(userId: string) {
  const [cart] = await getDb()
    .select()
    .from(carts)
    .where(and(eq(carts.userId, userId), eq(carts.status, "active")))
    .limit(1);

  return cart ?? null;
}

export async function getCartView(userId: string): Promise<CartView> {
  const settings = await getStoreSettings();
  const cart = await findActiveCart(userId);

  if (!cart) {
    return {
      id: null,
      currency: settings.currency,
      lines: [],
      subtotalMinor: 0,
      shippingMinor: 0,
      taxMinor: 0,
      totalMinor: 0,
      checkoutReady: false,
      checkoutMessage: "Add an item before checkout.",
      hasIssues: false,
    };
  }

  const rows = await getDb()
    .select({
      id: cartItems.id,
      variantId: cartItems.variantId,
      quantity: cartItems.quantity,
      productName: products.name,
      productSlug: products.slug,
      variantTitle: productVariants.title,
      priceMinor: productVariants.priceMinor,
      variantCurrency: productVariants.currency,
      variantActive: productVariants.active,
      productActive: products.status,
      productId: products.id,
      stock: inventory.quantity,
    })
    .from(cartItems)
    .innerJoin(productVariants, eq(productVariants.id, cartItems.variantId))
    .innerJoin(products, eq(products.id, productVariants.productId))
    .leftJoin(inventory, eq(inventory.variantId, productVariants.id))
    .where(eq(cartItems.cartId, cart.id))
    .orderBy(asc(cartItems.createdAt));

  const productIds = [...new Set(rows.map((row) => row.productId))];
  const images =
    productIds.length === 0
      ? []
      : await getDb()
          .select({
            productId: productMedia.productId,
            url: media.url,
            alt: media.alt,
          })
          .from(productMedia)
          .innerJoin(media, eq(media.id, productMedia.mediaId))
          .where(
            and(
              inArray(productMedia.productId, productIds),
              eq(media.status, "ready"),
              eq(media.visibility, "public"),
            ),
          )
          .orderBy(asc(productMedia.position));

  const lines = rows.map((row) => {
    const image = images.find((item) => item.productId === row.productId);
    const active = row.variantActive && row.productActive === "active";
    const available = Math.max(0, row.stock ?? 0);

    return {
      id: row.id,
      variantId: row.variantId,
      productName: row.productName,
      productSlug: row.productSlug,
      variantTitle: row.variantTitle,
      imageUrl: image?.url ?? null,
      imageAlt: image?.alt || row.productName,
      unitPriceMinor: row.priceMinor,
      quantity: row.quantity,
      lineTotalMinor: row.priceMinor * row.quantity,
      available,
      active,
      currency: row.variantCurrency,
    };
  });

  const subtotalMinor = lines.reduce((total, line) => total + line.lineTotalMinor, 0);
  const shippingMinor = lines.length > 0 ? settings.shippingFlatMinor : 0;
  const totals = calculateOrderTotals({
    subtotalMinor,
    shippingMinor,
    taxRateBasisPoints: lines.length > 0 ? settings.taxRateBasisPoints : 0,
  });
  const currency = cart.currency || settings.currency;
  const hasIssues = lines.some(
    (line) => !line.active || line.quantity > line.available || line.currency !== settings.currency,
  );
  let checkoutMessage: string | null = null;

  if (!settingsAreReady(settings)) {
    checkoutMessage = "Checkout is closed until the store currency and payment method are set.";
  } else if (currency !== settings.currency) {
    checkoutMessage = "This cart uses a different currency. Remove the items and add them again.";
  } else if (!cart.currency) {
    checkoutMessage = "This cart has no currency. Remove the items and add them again.";
  } else if (hasIssues) {
    checkoutMessage = "Change the marked items before checkout.";
  }

  return {
    id: cart.id,
    currency,
    lines,
    subtotalMinor,
    shippingMinor,
    taxMinor: totals.taxMinor,
    totalMinor: totals.totalMinor,
    checkoutReady: checkoutMessage === null,
    checkoutMessage,
    hasIssues,
  };
}
