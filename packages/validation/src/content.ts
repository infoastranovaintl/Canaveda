import { z } from "zod";

export const contentStatusSchema = z.enum(["draft", "published", "archived"]);

export const contentPageInputSchema = z
  .object({
    id: z.guid().optional(),
    title: z.string().trim().min(2, "Use at least 2 characters.").max(160),
    slug: z.string().trim().max(90).default(""),
    excerpt: z.string().trim().max(300).default(""),
    body: z.string().trim().max(40_000).default(""),
    status: contentStatusSchema.default("draft"),
    seoTitle: z.string().trim().max(70, "Use 70 characters or less.").default(""),
    seoDescription: z.string().trim().max(160, "Use 160 characters or less.").default(""),
  })
  .superRefine((value, context) => {
    if (value.status === "published" && value.body === "") {
      context.addIssue({
        code: "custom",
        path: ["body"],
        message: "Add page content before you publish.",
      });
    }
  });

export type ContentPageInput = z.infer<typeof contentPageInputSchema>;
