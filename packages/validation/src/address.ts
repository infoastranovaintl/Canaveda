import { z } from "zod";

const optionalText = (max: number) => z.string().trim().max(max).default("");

export const addressInputSchema = z.object({
  id: z.guid().optional(),
  label: z.string().trim().min(1, "Add a label.").max(60).default("Address"),
  fullName: z.string().trim().min(2, "Enter the full name.").max(120),
  company: optionalText(120),
  line1: z.string().trim().min(1, "Enter the street address.").max(180),
  line2: optionalText(180),
  city: z.string().trim().min(1, "Enter the city.").max(120),
  region: optionalText(120),
  postalCode: z.string().trim().min(1, "Enter the postal code.").max(24),
  countryCode: z
    .string()
    .trim()
    .toUpperCase()
    .pipe(z.string().regex(/^[A-Z]{2}$/, "Use a two-letter country code.")),
  phone: optionalText(40),
  isDefaultShipping: z.boolean().default(false),
  isDefaultBilling: z.boolean().default(false),
});

export const addressIdSchema = z.guid("Choose a valid address.");

export type AddressInput = z.infer<typeof addressInputSchema>;
