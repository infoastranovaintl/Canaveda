import sharp from "sharp";
import { describe, expect, it } from "vitest";

import { ImageValidationError, inspectImage } from "./image";

describe("image inspection", () => {
  it("reads the real PNG dimensions", async () => {
    const buffer = await sharp({
      create: { width: 1200, height: 800, channels: 3, background: "#f4f1e8" },
    })
      .png()
      .toBuffer();

    const result = await inspectImage(buffer, "image/png");

    expect(result).toMatchObject({
      mimeType: "image/png",
      width: 1200,
      height: 800,
      format: "png",
    });
  });

  it("rejects a declared type that does not match the file", async () => {
    const buffer = await sharp({
      create: { width: 40, height: 40, channels: 3, background: "#ffffff" },
    })
      .png()
      .toBuffer();

    await expect(inspectImage(buffer, "image/jpeg")).rejects.toBeInstanceOf(ImageValidationError);
  });

  it("rejects bytes that are not an image", async () => {
    await expect(inspectImage(Buffer.from("not an image"), "image/png")).rejects.toBeInstanceOf(
      ImageValidationError,
    );
  });
});
