export const ROLES = [
  "customer",
  "admin",
  "super_admin",
  "product_manager",
  "order_manager",
  "inventory_manager",
  "content_manager",
  "support_staff",
] as const;

export type Role = (typeof ROLES)[number];

export function isRole(value: unknown): value is Role {
  return typeof value === "string" && (ROLES as readonly string[]).includes(value);
}
