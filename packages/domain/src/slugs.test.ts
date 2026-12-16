import { describe, expect, it } from "vitest";

import { slugify } from "./slugs";

describe("slugify", () => {
  it("normalizes spaces, case and accents", () => {
    expect(slugify("  Hemp — Everyday Cloth  ")).toBe("hemp-everyday-cloth");
    expect(slugify("Café Nettle")).toBe("cafe-nettle");
  });

  it("removes apostrophes and repeated separators", () => {
    expect(slugify("Maker's  Mark")).toBe("makers-mark");
  });

  it("returns an empty string when there are no usable characters", () => {
    expect(slugify("—")).toBe("");
  });

  it("limits the slug length without a trailing hyphen", () => {
    const slug = slugify("a".repeat(100));
    expect(slug).toHaveLength(80);
    expect(slug.endsWith("-")).toBe(false);
  });
});
