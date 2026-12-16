import { z } from "zod";

export const emailSchema = z.string().trim().toLowerCase().pipe(z.email());

/**
 * Length is the only hard rule. Composition rules are intentionally avoided because
 * they push users toward predictable patterns.
 */
export const passwordSchema = z
  .string()
  .min(12, "Use at least 12 characters.")
  .max(128, "Use no more than 128 characters.");

export const slugSchema = z
  .string()
  .trim()
  .toLowerCase()
  .min(1, "A slug is required.")
  .max(120, "Use no more than 120 characters.")
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, numbers and single hyphens.");

export const paginationSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(24),
});

export type Pagination = z.infer<typeof paginationSchema>;
