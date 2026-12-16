import { describe, expect, it } from "vitest";

import {
  MEDIA_MAX_BYTES,
  mediaUpdateSchema,
  mediaUploadPayloadSchema,
  mediaUploadRequestSchema,
} from "./media";

const validUpload = {
  filename: "hemp-field.png",
  contentType: "image/png",
  sizeBytes: 1024,
  alt: "  Hemp growing in a field  ",
  visibility: "public",
};

describe("media validation", () => {
  it("trims alt text and defaults visibility", () => {
    const result = mediaUploadRequestSchema.parse({
      ...validUpload,
      visibility: undefined,
    });

    expect(result.alt).toBe("Hemp growing in a field");
    expect(result.visibility).toBe("public");
  });

  it("rejects an unsupported content type", () => {
    expect(
      mediaUploadRequestSchema.safeParse({ ...validUpload, contentType: "image/gif" }).success,
    ).toBe(false);
  });

  it("rejects a file larger than 10 MB", () => {
    expect(
      mediaUploadRequestSchema.safeParse({ ...validUpload, sizeBytes: MEDIA_MAX_BYTES + 1 })
        .success,
    ).toBe(false);
  });

  it("accepts only a UUID in an upload token payload", () => {
    expect(mediaUploadPayloadSchema.safeParse({ mediaId: "not-a-uuid" }).success).toBe(false);
    expect(
      mediaUploadPayloadSchema.safeParse({
        mediaId: "9f0e4d5a-6e4a-4f6a-9d1f-3a1c2b3d4e5f",
      }).success,
    ).toBe(true);
  });

  it("trims updated alt text", () => {
    expect(
      mediaUpdateSchema.parse({
        id: "9f0e4d5a-6e4a-4f6a-9d1f-3a1c2b3d4e5f",
        alt: "  Nettle fabric close-up ",
      }).alt,
    ).toBe("Nettle fabric close-up");
  });
});
