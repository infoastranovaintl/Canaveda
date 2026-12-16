import { describe, expect, it } from "vitest";

import { PERMISSIONS, ROLE_PERMISSIONS, assertCan, can } from "./permissions";

describe("permissions", () => {
  it("gives the super administrator every permission", () => {
    for (const permission of PERMISSIONS) {
      expect(can("super_admin", permission)).toBe(true);
    }
  });

  it("does not let a customer manage products", () => {
    expect(can("customer", "products:read")).toBe(true);
    expect(can("customer", "products:create")).toBe(false);
    expect(can("customer", "users:manage")).toBe(false);
  });

  it("keeps settings and role management with the super administrator", () => {
    expect(can("admin", "orders:refund")).toBe(true);
    expect(can("admin", "settings:read")).toBe(true);
    expect(can("admin", "settings:update")).toBe(false);
    expect(can("admin", "roles:manage")).toBe(false);
  });

  it("limits product managers to catalogue work", () => {
    expect(can("product_manager", "products:delete")).toBe(true);
    expect(can("product_manager", "orders:refund")).toBe(false);
  });

  it("allows order managers to refund but not change products", () => {
    expect(can("order_manager", "payments:refund")).toBe(true);
    expect(can("order_manager", "products:update")).toBe(false);
  });

  it("throws when an operation is not permitted", () => {
    expect(() => assertCan("support_staff", "orders:refund")).toThrow(/orders:refund/);
    expect(() => assertCan("order_manager", "orders:update")).not.toThrow();
  });

  it("contains no duplicate permission in a role", () => {
    for (const role of Object.keys(ROLE_PERMISSIONS)) {
      const permissions = ROLE_PERMISSIONS[role as keyof typeof ROLE_PERMISSIONS];
      expect(new Set(permissions).size).toBe(permissions.length);
    }
  });
});
