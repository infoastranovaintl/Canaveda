import { z } from "zod";

export const catalogueIdSchema = z.guid("Choose a valid catalogue item.");
export const productStatusSchema = z.enum(["draft", "active", "archived"]);
export const collectionStatusSchema = z.enum(["draft", "published", "archived"]);

const optionalUuid = z.guid().nullable().optional();
const currencySchema = z
  .string()
  .trim()
  .toUpperCase()
  .pipe(z.string().regex(/^[A-Z]{3}$/, "Use a three-letter ISO currency code."));

export const productInputSchema = z.object({
  id: z.guid().optional(),
  name: z.string().trim().min(2, "Use at least 2 characters.").max(160),
  slug: z.string().trim().max(90).default(""),
  subtitle: z.string().trim().max(200).default(""),
  description: z.string().trim().max(6000).default(""),
  composition: z.string().trim().max(3000).default(""),
  careInstructions: z.string().trim().max(3000).default(""),
  countryOfOrigin: z
    .string()
    .trim()
    .toUpperCase()
    .refine((value) => value === "" || /^[A-Z]{2}$/.test(value), "Use a two-letter country code.")
    .default(""),
  categoryId: optionalUuid,
  status: productStatusSchema.default("draft"),
  featured: z.boolean().default(false),
  seoTitle: z.string().trim().max(70, "Use 70 characters or less.").default(""),
  seoDescription: z.string().trim().max(160, "Use 160 characters or less.").default(""),
  materialIds: z
    .array(z.guid())
    .max(20)
    .refine((ids) => new Set(ids).size === ids.length, "Remove duplicate materials.")
    .default([]),
  collectionIds: z
    .array(z.guid())
    .max(20)
    .refine((ids) => new Set(ids).size === ids.length, "Remove duplicate collections.")
    .default([]),
  mediaIds: z
    .array(z.guid())
    .max(20)
    .refine((ids) => new Set(ids).size === ids.length, "Remove duplicate images.")
    .default([]),
});

export const variantInputSchema = z.object({
  id: z.guid().optional(),
  productId: z.guid(),
  title: z.string().trim().min(1, "Enter a variant title.").max(120),
  sku: z
    .string()
    .trim()
    .min(1, "Enter a SKU.")
    .max(64)
    .regex(/^[A-Za-z0-9._-]+$/, "Use letters, numbers, dots, hyphens or underscores."),
  price: z.string().trim().min(1, "Enter a price.").max(24),
  compareAtPrice: z.string().trim().max(24).default(""),
  currency: currencySchema,
  weightGrams: z.string().trim().max(12).default(""),
  stockQuantity: z.string().trim().max(12).default("0"),
  barcode: z.string().trim().max(64).default(""),
  active: z.boolean().default(true),
});

export const categoryInputSchema = z.object({
  id: z.guid().optional(),
  name: z.string().trim().min(2, "Use at least 2 characters.").max(120),
  slug: z.string().trim().max(90).default(""),
  description: z.string().trim().max(1000).default(""),
  parentId: optionalUuid,
  position: z.coerce.number().int().min(0).max(10_000).default(0),
});

export const collectionInputSchema = z.object({
  id: z.guid().optional(),
  name: z.string().trim().min(2, "Use at least 2 characters.").max(120),
  slug: z.string().trim().max(90).default(""),
  description: z.string().trim().max(3000).default(""),
  status: collectionStatusSchema.default("draft"),
  position: z.coerce.number().int().min(0).max(10_000).default(0),
});

export type ProductInput = z.infer<typeof productInputSchema>;
export type VariantInput = z.infer<typeof variantInputSchema>;
export type CategoryInput = z.infer<typeof categoryInputSchema>;
export type CollectionInput = z.infer<typeof collectionInputSchema>;
