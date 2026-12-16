import { relations } from "drizzle-orm";

import { accounts, sessions, users } from "./auth";
import {
  categories,
  collections,
  inventory,
  materials,
  productCollections,
  productMaterials,
  productMedia,
  productOptionValues,
  productOptions,
  productVariants,
  products,
  variantOptionValues,
} from "./catalogue";
import {
  addresses,
  cartItems,
  carts,
  fulfillments,
  orderItems,
  orders,
  payments,
  returnItems,
  returns,
} from "./commerce";
import { contentPages } from "./content";
import { media } from "./media";
import { auditLogs, inventoryMovements, storeSettings } from "./operations";
import { productReviews } from "./reviews";

export const usersRelations = relations(users, ({ many }) => ({
  sessions: many(sessions),
  accounts: many(accounts),
  media: many(media),
  addresses: many(addresses),
  carts: many(carts),
  orders: many(orders),
  createdProducts: many(products),
  returns: many(returns),
  inventoryMovements: many(inventoryMovements),
  auditLogs: many(auditLogs),
  updatedSettings: many(storeSettings),
  productReviews: many(productReviews),
  createdContent: many(contentPages, { relationName: "content_created_by" }),
  updatedContent: many(contentPages, { relationName: "content_updated_by" }),
}));

export const sessionsRelations = relations(sessions, ({ one }) => ({
  user: one(users, { fields: [sessions.userId], references: [users.id] }),
}));

export const accountsRelations = relations(accounts, ({ one }) => ({
  user: one(users, { fields: [accounts.userId], references: [users.id] }),
}));

export const mediaRelations = relations(media, ({ one, many }) => ({
  uploader: one(users, { fields: [media.uploadedById], references: [users.id] }),
  productMedia: many(productMedia),
  heroCollections: many(collections, { relationName: "collection_hero_media" }),
}));

export const materialsRelations = relations(materials, ({ many }) => ({
  productMaterials: many(productMaterials),
}));

export const categoriesRelations = relations(categories, ({ one, many }) => ({
  parent: one(categories, {
    fields: [categories.parentId],
    references: [categories.id],
    relationName: "category_parent",
  }),
  children: many(categories, { relationName: "category_parent" }),
  products: many(products),
}));

export const collectionsRelations = relations(collections, ({ one, many }) => ({
  heroMedia: one(media, {
    fields: [collections.heroMediaId],
    references: [media.id],
    relationName: "collection_hero_media",
  }),
  productCollections: many(productCollections),
}));

export const productsRelations = relations(products, ({ one, many }) => ({
  category: one(categories, { fields: [products.categoryId], references: [categories.id] }),
  createdBy: one(users, { fields: [products.createdById], references: [users.id] }),
  media: many(productMedia),
  materials: many(productMaterials),
  collections: many(productCollections),
  options: many(productOptions),
  variants: many(productVariants),
  reviews: many(productReviews),
}));

export const productMediaRelations = relations(productMedia, ({ one }) => ({
  product: one(products, { fields: [productMedia.productId], references: [products.id] }),
  media: one(media, { fields: [productMedia.mediaId], references: [media.id] }),
}));

export const productMaterialsRelations = relations(productMaterials, ({ one }) => ({
  product: one(products, { fields: [productMaterials.productId], references: [products.id] }),
  material: one(materials, {
    fields: [productMaterials.materialId],
    references: [materials.id],
  }),
}));

export const productCollectionsRelations = relations(productCollections, ({ one }) => ({
  product: one(products, {
    fields: [productCollections.productId],
    references: [products.id],
  }),
  collection: one(collections, {
    fields: [productCollections.collectionId],
    references: [collections.id],
  }),
}));

export const productOptionsRelations = relations(productOptions, ({ one, many }) => ({
  product: one(products, { fields: [productOptions.productId], references: [products.id] }),
  values: many(productOptionValues),
}));

export const productOptionValuesRelations = relations(productOptionValues, ({ one, many }) => ({
  option: one(productOptions, {
    fields: [productOptionValues.optionId],
    references: [productOptions.id],
  }),
  variantOptionValues: many(variantOptionValues),
}));

export const productVariantsRelations = relations(productVariants, ({ one, many }) => ({
  product: one(products, { fields: [productVariants.productId], references: [products.id] }),
  inventory: one(inventory, {
    fields: [productVariants.id],
    references: [inventory.variantId],
  }),
  optionValues: many(variantOptionValues),
  cartItems: many(cartItems),
  orderItems: many(orderItems),
  inventoryMovements: many(inventoryMovements),
}));

export const variantOptionValuesRelations = relations(variantOptionValues, ({ one }) => ({
  variant: one(productVariants, {
    fields: [variantOptionValues.variantId],
    references: [productVariants.id],
  }),
  optionValue: one(productOptionValues, {
    fields: [variantOptionValues.optionValueId],
    references: [productOptionValues.id],
  }),
}));

export const inventoryRelations = relations(inventory, ({ one }) => ({
  variant: one(productVariants, {
    fields: [inventory.variantId],
    references: [productVariants.id],
  }),
}));

export const cartsRelations = relations(carts, ({ one, many }) => ({
  user: one(users, { fields: [carts.userId], references: [users.id] }),
  items: many(cartItems),
  orders: many(orders),
}));

export const cartItemsRelations = relations(cartItems, ({ one }) => ({
  cart: one(carts, { fields: [cartItems.cartId], references: [carts.id] }),
  variant: one(productVariants, {
    fields: [cartItems.variantId],
    references: [productVariants.id],
  }),
}));

export const addressesRelations = relations(addresses, ({ one }) => ({
  user: one(users, { fields: [addresses.userId], references: [users.id] }),
}));

export const ordersRelations = relations(orders, ({ one, many }) => ({
  user: one(users, { fields: [orders.userId], references: [users.id] }),
  cart: one(carts, { fields: [orders.cartId], references: [carts.id] }),
  items: many(orderItems),
  payments: many(payments),
  fulfillments: many(fulfillments),
  returns: many(returns),
  inventoryMovements: many(inventoryMovements),
}));

export const orderItemsRelations = relations(orderItems, ({ one, many }) => ({
  order: one(orders, { fields: [orderItems.orderId], references: [orders.id] }),
  variant: one(productVariants, {
    fields: [orderItems.variantId],
    references: [productVariants.id],
  }),
  returnItems: many(returnItems),
}));

export const paymentsRelations = relations(payments, ({ one }) => ({
  order: one(orders, { fields: [payments.orderId], references: [orders.id] }),
}));

export const fulfillmentsRelations = relations(fulfillments, ({ one }) => ({
  order: one(orders, { fields: [fulfillments.orderId], references: [orders.id] }),
}));

export const returnsRelations = relations(returns, ({ one, many }) => ({
  order: one(orders, { fields: [returns.orderId], references: [orders.id] }),
  user: one(users, { fields: [returns.userId], references: [users.id] }),
  items: many(returnItems),
}));

export const returnItemsRelations = relations(returnItems, ({ one }) => ({
  return: one(returns, { fields: [returnItems.returnId], references: [returns.id] }),
  orderItem: one(orderItems, {
    fields: [returnItems.orderItemId],
    references: [orderItems.id],
  }),
}));

export const inventoryMovementsRelations = relations(inventoryMovements, ({ one }) => ({
  variant: one(productVariants, {
    fields: [inventoryMovements.variantId],
    references: [productVariants.id],
  }),
  order: one(orders, { fields: [inventoryMovements.orderId], references: [orders.id] }),
  actor: one(users, { fields: [inventoryMovements.actorId], references: [users.id] }),
}));

export const auditLogsRelations = relations(auditLogs, ({ one }) => ({
  actor: one(users, { fields: [auditLogs.actorId], references: [users.id] }),
}));

export const storeSettingsRelations = relations(storeSettings, ({ one }) => ({
  updatedBy: one(users, { fields: [storeSettings.updatedById], references: [users.id] }),
}));

export const productReviewsRelations = relations(productReviews, ({ one }) => ({
  product: one(products, { fields: [productReviews.productId], references: [products.id] }),
  user: one(users, { fields: [productReviews.userId], references: [users.id] }),
}));

export const contentPagesRelations = relations(contentPages, ({ one }) => ({
  createdBy: one(users, {
    fields: [contentPages.createdById],
    references: [users.id],
    relationName: "content_created_by",
  }),
  updatedBy: one(users, {
    fields: [contentPages.updatedById],
    references: [users.id],
    relationName: "content_updated_by",
  }),
}));
