import { z } from "zod";

export const MEDIA_ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp", "image/avif"] as const;
export const MEDIA_MAX_BYTES = 10 * 1024 * 1024;
export const MEDIA_MAX_DIMENSION = 8000;
export const MEDIA_MAX_PIXELS = 40_000_000;

export type MediaContentType = (typeof MEDIA_ALLOWED_TYPES)[number];

export const mediaVisibilitySchema = z.enum(["public", "private"]);

export const mediaAltSchema = z.string().trim().max(300, "Use no more than 300 characters.");

export const mediaIdSchema = z.guid("Choose a valid media item.");

export const mediaUploadRequestSchema = z.object({
  filename: z.string().trim().min(1).max(180),
  contentType: z.enum(MEDIA_ALLOWED_TYPES),
  sizeBytes: z.number().int().positive().max(MEDIA_MAX_BYTES, "Use an image of 10 MB or smaller."),
  alt: mediaAltSchema.default(""),
  visibility: mediaVisibilitySchema.default("public"),
});

export const mediaUploadPayloadSchema = z.object({
  mediaId: mediaIdSchema,
});

export const mediaUploadCompletionSchema = z.object({
  mediaId: mediaIdSchema,
  userId: z.string().min(1),
});

export const mediaUpdateSchema = z.object({
  id: mediaIdSchema,
  alt: mediaAltSchema,
});

export type MediaUploadRequest = z.infer<typeof mediaUploadRequestSchema>;
