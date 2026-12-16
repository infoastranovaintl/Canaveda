import { z } from "zod";

export const orderStatusUpdateSchema = z.object({
  orderNumber: z.string().trim().min(1).max(64),
  status: z.enum(["confirmed", "processing", "fulfilled", "cancelled"]),
});

export const markOrderPaidSchema = z.object({
  orderNumber: z.string().trim().min(1).max(64),
});

export const fulfillmentUpdateSchema = z.object({
  orderNumber: z.string().trim().min(1).max(64),
  status: z.enum(["unfulfilled", "preparing", "shipped", "delivered", "cancelled"]),
  carrier: z.string().trim().max(120).default(""),
  trackingNumber: z.string().trim().max(120).default(""),
  trackingUrl: z.union([z.literal(""), z.url("Use a full URL, including https://.")]).default(""),
});

export const orderNoteSchema = z.object({
  orderNumber: z.string().trim().min(1).max(64),
  internalNote: z.string().trim().max(2000).default(""),
});

export const returnItemRequestSchema = z.object({
  orderItemId: z.guid("Choose a valid order item."),
  quantity: z.coerce.number().int().min(1).max(99),
});

export const returnRequestSchema = z.object({
  orderNumber: z.string().trim().min(1).max(64),
  reason: z.string().trim().min(5, "Explain the return reason.").max(1000),
  items: z.array(returnItemRequestSchema).min(1, "Choose at least one item."),
});

export const returnStatusUpdateSchema = z.object({
  returnId: z.guid("Choose a valid return."),
  status: z.enum(["approved", "rejected", "received", "refunded", "cancelled"]),
});

export type ReturnRequestInput = z.infer<typeof returnRequestSchema>;
