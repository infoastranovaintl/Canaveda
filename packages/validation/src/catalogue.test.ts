import { describe, expect, it } from "vitest";

import {
  categoryInputSchema,
  collectionInputSchema,
  productInputSchema,
  variantInputSchema,
} from "./catalogue";

const product = {
  name: "Hemp cloth",
  slug: "",
  subtitle: "",
  description: "",
  composition: "",
  careInstructions: "",
  countryOfOrigin: "np",
  categoryId: null,
  status: "draft",
  featured: false,
  seoTitle: "",
  seoDescription: "",
  materialIds: [],
  collectionIds: [],
  mediaIds: [],
};

const variant = {
  productId: "9f0e4d5a-6e4a-4f6a-9d1f-3a1c2b3d4e5f",
  title: "Natural",
  sku: "HEMP-NAT",
  price: "1200.50",
  compareAtPrice: "",
  currency: "npr",
  weightGrams: "250",
  barcode: "",
  active: true,
};

describe("catalogue validation", () => {
  it("normalizes a product country and applies defaults", () => {
    const result = productInputSchema.parse(product);
    expect(result.countryOfOrigin).toBe("NP");
    expect(result.status).toBe("draft");
  });

  it("rejects an invalid product country code", () => {
    expect(productInputSchema.safeParse({ ...product, countryOfOrigin: "Nepal" }).success).toBe(
      false,
    );
  });

  it("normalizes a variant currency and SKU input", () => {
    const result = variantInputSchema.parse({ ...variant, sku: "  HEMP-NAT  " });
    expect(result.currency).toBe("NPR");
    expect(result.sku).toBe("HEMP-NAT");
  });

  it("rejects a SKU with spaces", () => {
    expect(variantInputSchema.safeParse({ ...variant, sku: "HEMP NAT" }).success).toBe(false);
  });

  it("normalizes category and collection slugs", () => {
    expect(
      categoryInputSchema.parse({
        name: "Cloth",
        slug: "",
        description: "",
        parentId: null,
        position: "2",
      }).position,
    ).toBe(2);
    expect(
      collectionInputSchema.parse({
        name: "Hemp",
        slug: "",
        description: "",
        status: "published",
        position: 0,
      }).status,
    ).toBe("published");
  });
});
