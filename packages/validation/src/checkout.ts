import { z } from "zod";

export const checkoutSchema = z.object({
  addressId: z.guid("Choose a shipping address."),
  customerNote: z.string().trim().max(500, "Use 500 characters or less.").default(""),
});

export type CheckoutInput = z.infer<typeof checkoutSchema>;
