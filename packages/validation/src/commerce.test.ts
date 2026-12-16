import { describe, expect, it } from "vitest";

import { addressInputSchema } from "./address";
import { addToCartSchema, updateCartItemSchema } from "./cart";
import { checkoutSchema } from "./checkout";
import { contentPageInputSchema } from "./content";
import { returnRequestSchema } from "./orders";
import { storeSettingsSchema } from "./store";

const cartId = "9f0e4d5a-6e4a-4f6a-9d1f-3a1c2b3d4e5f";

describe("commerce validation", () => {
  it("defaults a cart quantity to one and rejects zero", () => {
    expect(addToCartSchema.parse({ variantId: cartId }).quantity).toBe(1);
    expect(addToCartSchema.safeParse({ variantId: cartId, quantity: 0 }).success).toBe(false);
    expect(updateCartItemSchema.safeParse({ itemId: cartId, quantity: 100 }).success).toBe(false);
  });

  it("normalizes an address country code", () => {
    const result = addressInputSchema.parse({
      label: "Home",
      fullName: "Test Person",
      line1: "1 Road",
      city: "Kathmandu",
      postalCode: "44600",
      countryCode: "np",
    });

    expect(result.countryCode).toBe("NP");
    expect(result.isDefaultShipping).toBe(false);
  });

  it("requires a currency and cash on delivery when checkout is enabled", () => {
    const withoutCurrency = storeSettingsSchema.safeParse({
      checkoutEnabled: true,
      codEnabled: true,
      shippingFlat: "0",
      taxRatePercent: "0",
    });
    const withoutCod = storeSettingsSchema.safeParse({
      currency: "NPR",
      checkoutEnabled: true,
      codEnabled: false,
      shippingFlat: "0",
      taxRatePercent: "0",
    });

    expect(withoutCurrency.success).toBe(false);
    expect(withoutCod.success).toBe(false);
    expect(
      storeSettingsSchema.safeParse({
        currency: "npr",
        checkoutEnabled: true,
        codEnabled: true,
        shippingFlat: "250",
        taxRatePercent: "13",
      }).success,
    ).toBe(true);
  });

  it("rejects a tax rate above 100 percent", () => {
    expect(
      storeSettingsSchema.safeParse({
        currency: "NPR",
        checkoutEnabled: false,
        codEnabled: false,
        shippingFlat: "0",
        taxRatePercent: "101",
      }).success,
    ).toBe(false);
  });

  it("requires a valid address for checkout", () => {
    expect(checkoutSchema.safeParse({ addressId: "not-a-uuid" }).success).toBe(false);
    expect(checkoutSchema.parse({ addressId: cartId }).customerNote).toBe("");
  });

  it("requires body text before publishing a content page", () => {
    expect(
      contentPageInputSchema.safeParse({
        title: "Shipping",
        status: "published",
        body: "",
      }).success,
    ).toBe(false);
    expect(
      contentPageInputSchema.safeParse({
        title: "Shipping",
        status: "published",
        body: "Delivery details.",
      }).success,
    ).toBe(true);
  });

  it("requires at least one item and a reason for a return", () => {
    expect(
      returnRequestSchema.safeParse({
        orderNumber: "CV-1",
        reason: "Too small",
        items: [],
      }).success,
    ).toBe(false);
    expect(
      returnRequestSchema.safeParse({
        orderNumber: "CV-1",
        reason: "Too small",
        items: [{ orderItemId: cartId, quantity: 1 }],
      }).success,
    ).toBe(true);
  });
});
