"use server";

import { cartItems, carts, inventory, productVariants, products } from "@canaveda/database";
import { addToCartSchema, removeCartItemSchema, updateCartItemSchema } from "@canaveda/validation";
import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";

import { getSession } from "@/lib/auth";
import { findActiveCart } from "@/lib/cart";
import { getDb } from "@/lib/db";
import { getStoreSettings } from "@/lib/store-settings";

export type CartActionResult = { ok: true } | { ok: false; error: string; code?: "AUTH_REQUIRED" };

function cartError(error: unknown): CartActionResult {
  if (error instanceof Error && error.message === "Sign in to continue.") {
    return { ok: false, error: "Sign in to continue.", code: "AUTH_REQUIRED" };
  }

  return { ok: false, error: "The cart could not be updated. Try again." };
}

async function cartUser() {
  const session = await getSession();

  if (!session) {
    throw new Error("Sign in to continue.");
  }

  return session.user;
}

async function getOrCreateCart(userId: string, currency: string) {
  const existing = await findActiveCart(userId);

  if (existing) {
    return existing;
  }

  const [created] = await getDb()
    .insert(carts)
    .values({ userId, currency })
    .onConflictDoNothing()
    .returning();

  if (created) {
    return created;
  }

  return findActiveCart(userId);
}

export async function addToCart(input: unknown): Promise<CartActionResult> {
  try {
    const user = await cartUser();
    const parsed = addToCartSchema.safeParse(input);

    if (!parsed.success) {
      return {
        ok: false,
        error: parsed.error.issues[0]?.message ?? "Check the item and try again.",
      };
    }

    const settings = await getStoreSettings();

    if (!settings.currency) {
      return { ok: false, error: "The store currency is not set yet." };
    }

    const [variant] = await getDb()
      .select({
        id: productVariants.id,
        productId: products.id,
        priceMinor: productVariants.priceMinor,
        currency: productVariants.currency,
        variantActive: productVariants.active,
        productStatus: products.status,
        stock: inventory.quantity,
      })
      .from(productVariants)
      .innerJoin(products, eq(products.id, productVariants.productId))
      .leftJoin(inventory, eq(inventory.variantId, productVariants.id))
      .where(eq(productVariants.id, parsed.data.variantId))
      .limit(1);

    if (!variant) {
      return { ok: false, error: "This item does not exist." };
    }

    if (!variant.variantActive || variant.productStatus !== "active") {
      return { ok: false, error: "This item is not available." };
    }

    if (variant.currency !== settings.currency) {
      return { ok: false, error: "This item uses a different store currency." };
    }

    const available = Math.max(0, variant.stock ?? 0);

    if (available === 0) {
      return { ok: false, error: "This item is out of stock." };
    }

    const cart = await getOrCreateCart(user.id, settings.currency);

    if (!cart) {
      return { ok: false, error: "The cart could not be created." };
    }

    const [existing] = await getDb()
      .select({ id: cartItems.id, quantity: cartItems.quantity })
      .from(cartItems)
      .where(and(eq(cartItems.cartId, cart.id), eq(cartItems.variantId, variant.id)))
      .limit(1);

    const requested = (existing?.quantity ?? 0) + parsed.data.quantity;

    if (requested > available) {
      return {
        ok: false,
        error:
          available === 0
            ? "This item is out of stock."
            : `Only ${available} available. Your cart already has ${existing?.quantity ?? 0}.`,
      };
    }

    if (existing) {
      await getDb()
        .update(cartItems)
        .set({ quantity: requested, unitPriceMinor: variant.priceMinor, updatedAt: new Date() })
        .where(eq(cartItems.id, existing.id));
    } else {
      await getDb().insert(cartItems).values({
        cartId: cart.id,
        variantId: variant.id,
        quantity: parsed.data.quantity,
        unitPriceMinor: variant.priceMinor,
      });
    }

    await getDb().update(carts).set({ updatedAt: new Date() }).where(eq(carts.id, cart.id));
    revalidatePath("/cart");

    return { ok: true };
  } catch (error) {
    return cartError(error);
  }
}

export async function updateCartItem(input: unknown): Promise<CartActionResult> {
  try {
    const user = await cartUser();
    const parsed = updateCartItemSchema.safeParse(input);

    if (!parsed.success) {
      return {
        ok: false,
        error: parsed.error.issues[0]?.message ?? "Check the quantity and try again.",
      };
    }

    const [row] = await getDb()
      .select({
        id: cartItems.id,
        cartId: carts.id,
        variantId: cartItems.variantId,
        stock: inventory.quantity,
      })
      .from(cartItems)
      .innerJoin(carts, eq(carts.id, cartItems.cartId))
      .leftJoin(inventory, eq(inventory.variantId, cartItems.variantId))
      .where(
        and(
          eq(cartItems.id, parsed.data.itemId),
          eq(carts.userId, user.id),
          eq(carts.status, "active"),
        ),
      )
      .limit(1);

    if (!row) {
      return { ok: false, error: "This cart item does not exist." };
    }

    if (parsed.data.quantity > (row.stock ?? 0)) {
      return { ok: false, error: `Only ${row.stock ?? 0} available.` };
    }

    await getDb()
      .update(cartItems)
      .set({ quantity: parsed.data.quantity, updatedAt: new Date() })
      .where(eq(cartItems.id, row.id));
    await getDb().update(carts).set({ updatedAt: new Date() }).where(eq(carts.id, row.cartId));
    revalidatePath("/cart");

    return { ok: true };
  } catch (error) {
    return cartError(error);
  }
}

export async function removeCartItem(input: unknown): Promise<CartActionResult> {
  try {
    const user = await cartUser();
    const parsed = removeCartItemSchema.safeParse(input);

    if (!parsed.success) {
      return { ok: false, error: "Invalid cart item." };
    }

    const [row] = await getDb()
      .select({ id: cartItems.id, cartId: carts.id })
      .from(cartItems)
      .innerJoin(carts, eq(carts.id, cartItems.cartId))
      .where(
        and(
          eq(cartItems.id, parsed.data.itemId),
          eq(carts.userId, user.id),
          eq(carts.status, "active"),
        ),
      )
      .limit(1);

    if (!row) {
      return { ok: false, error: "This cart item does not exist." };
    }

    await getDb().delete(cartItems).where(eq(cartItems.id, row.id));
    await getDb().update(carts).set({ updatedAt: new Date() }).where(eq(carts.id, row.cartId));
    revalidatePath("/cart");

    return { ok: true };
  } catch (error) {
    return cartError(error);
  }
}
