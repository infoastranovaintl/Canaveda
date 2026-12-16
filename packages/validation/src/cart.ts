import { z } from "zod";

export const cartQuantitySchema = z.coerce
  .number()
  .int("Use a whole quantity.")
  .min(1, "Use at least one.")
  .max(99, "Use no more than 99.");

export const addToCartSchema = z.object({
  variantId: z.guid("Choose a valid variant."),
  quantity: cartQuantitySchema.default(1),
});

export const updateCartItemSchema = z.object({
  itemId: z.guid("Choose a valid cart item."),
  quantity: cartQuantitySchema,
});

export const removeCartItemSchema = z.object({
  itemId: z.guid("Choose a valid cart item."),
});

export type AddToCartInput = z.infer<typeof addToCartSchema>;
export type UpdateCartItemInput = z.infer<typeof updateCartItemSchema>;
