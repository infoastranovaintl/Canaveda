import { describe, expect, it } from "vitest";

import { emailSchema, paginationSchema, passwordSchema, slugSchema } from "./common";

describe("validation schemas", () => {
  it("normalizes an email address", () => {
    expect(emailSchema.parse("  Hello@Canaveda.Example ")).toBe("hello@canaveda.example");
  });

  it("rejects an invalid email address", () => {
    expect(emailSchema.safeParse("hello@").success).toBe(false);
  });

  it("enforces password length", () => {
    expect(passwordSchema.safeParse("short").success).toBe(false);
    expect(passwordSchema.safeParse("a".repeat(11)).success).toBe(false);
    expect(passwordSchema.safeParse("a".repeat(12)).success).toBe(true);
    expect(passwordSchema.safeParse("a".repeat(129)).success).toBe(false);
  });

  it("accepts readable slugs and rejects malformed ones", () => {
    expect(slugSchema.parse(" Natural-Hemp ")).toBe("natural-hemp");
    expect(slugSchema.safeParse("natural--hemp").success).toBe(false);
    expect(slugSchema.safeParse("natural hemp").success).toBe(false);
  });

  it("coerces pagination values and applies defaults", () => {
    expect(paginationSchema.parse({})).toEqual({ page: 1, pageSize: 24 });
    expect(paginationSchema.parse({ page: "3", pageSize: "50" })).toEqual({
      page: 3,
      pageSize: 50,
    });
    expect(paginationSchema.safeParse({ pageSize: "500" }).success).toBe(false);
  });
});
