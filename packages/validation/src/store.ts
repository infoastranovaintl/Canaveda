import { z } from "zod";

import { emailSchema } from "./common";

const optionalEmailSchema = z.union([z.literal(""), emailSchema]);

export const storeSettingsSchema = z
  .object({
    currency: z
      .string()
      .trim()
      .toUpperCase()
      .refine(
        (value) => value === "" || /^[A-Z]{3}$/.test(value),
        "Use a three-letter ISO currency code.",
      )
      .default(""),
    checkoutEnabled: z.boolean().default(false),
    codEnabled: z.boolean().default(false),
    shippingFlat: z.string().trim().max(24).default("0"),
    taxRatePercent: z.string().trim().max(8).default("0"),
    supportEmail: optionalEmailSchema.default(""),
  })
  .superRefine((value, context) => {
    if (value.checkoutEnabled && value.currency === "") {
      context.addIssue({
        code: "custom",
        path: ["currency"],
        message: "Set the store currency before you enable checkout.",
      });
    }

    if (value.checkoutEnabled && !value.codEnabled) {
      context.addIssue({
        code: "custom",
        path: ["codEnabled"],
        message:
          "Enable cash on delivery. Online payment is not connected, so checkout cannot take payment without it.",
      });
    }

    if (!/^\d+(\.\d{1,2})?$/.test(value.taxRatePercent)) {
      context.addIssue({
        code: "custom",
        path: ["taxRatePercent"],
        message: "Use a tax rate from 0 to 100 with up to two decimals.",
      });
      return;
    }

    if (Number(value.taxRatePercent) > 100) {
      context.addIssue({
        code: "custom",
        path: ["taxRatePercent"],
        message: "The tax rate cannot be more than 100 percent.",
      });
    }
  });

export type StoreSettingsInput = z.infer<typeof storeSettingsSchema>;
