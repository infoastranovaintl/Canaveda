export const PERMISSIONS = [
  "products:read",
  "products:create",
  "products:update",
  "products:archive",
  "products:delete",
  "orders:read",
  "orders:update",
  "orders:cancel",
  "orders:refund",
  "inventory:read",
  "inventory:update",
  "inventory:adjust",
  "customers:read",
  "customers:update",
  "customers:suspend",
  "content:read",
  "content:create",
  "content:update",
  "content:publish",
  "media:read",
  "media:upload",
  "media:update",
  "media:delete",
  "discounts:read",
  "discounts:create",
  "discounts:update",
  "discounts:delete",
  "shipping:read",
  "shipping:update",
  "payments:read",
  "payments:refund",
  "settings:read",
  "settings:update",
  "users:read",
  "users:manage",
  "roles:manage",
  "audit:read",
] as const;

export type Permission = (typeof PERMISSIONS)[number];

import { ROLES, type Role } from "@canaveda/domain";

export { ROLES, type Role };

export const ROLE_PERMISSIONS: Readonly<Record<Role, readonly Permission[]>> = {
  customer: ["products:read", "content:read"],

  product_manager: [
    "products:read",
    "products:create",
    "products:update",
    "products:archive",
    "products:delete",
    "inventory:read",
    "content:read",
    "media:read",
    "media:upload",
    "media:update",
    "media:delete",
  ],

  order_manager: [
    "products:read",
    "orders:read",
    "orders:update",
    "orders:cancel",
    "orders:refund",
    "customers:read",
    "payments:read",
    "payments:refund",
    "shipping:read",
    "shipping:update",
    "content:read",
  ],

  inventory_manager: [
    "products:read",
    "inventory:read",
    "inventory:update",
    "inventory:adjust",
    "content:read",
  ],

  content_manager: [
    "products:read",
    "content:read",
    "content:create",
    "content:update",
    "content:publish",
    "media:read",
    "media:upload",
    "media:update",
    "media:delete",
  ],

  support_staff: [
    "products:read",
    "orders:read",
    "customers:read",
    "customers:update",
    "content:read",
  ],

  admin: PERMISSIONS.filter(
    (permission) =>
      permission !== "settings:update" &&
      permission !== "users:manage" &&
      permission !== "roles:manage",
  ),

  super_admin: [...PERMISSIONS],
};

export function can(role: Role, permission: Permission): boolean {
  return ROLE_PERMISSIONS[role].includes(permission);
}

export function assertCan(role: Role, permission: Permission): void {
  if (!can(role, permission)) {
    throw new Error(`Role "${role}" does not include permission "${permission}".`);
  }
}
