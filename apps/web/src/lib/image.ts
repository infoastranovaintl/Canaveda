import { MEDIA_MAX_DIMENSION, MEDIA_MAX_PIXELS } from "@canaveda/validation";
import sharp, { type Metadata } from "sharp";

const MIME_BY_FORMAT = {
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  avif: "image/avif",
} as const;

export type InspectedImageFormat = keyof typeof MIME_BY_FORMAT;

export interface InspectedImage {
  mimeType: (typeof MIME_BY_FORMAT)[InspectedImageFormat];
  width: number;
  height: number;
  format: InspectedImageFormat;
}

export class ImageValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ImageValidationError";
  }
}

/**
 * Reads the real image header instead of trusting the browser's content type.
 */
export async function inspectImage(
  buffer: Buffer,
  declaredMimeType: string,
): Promise<InspectedImage> {
  let metadata: Metadata;

  try {
    metadata = await sharp(buffer, {
      limitInputPixels: MEDIA_MAX_PIXELS,
      failOn: "error",
    }).metadata();
  } catch {
    throw new ImageValidationError("The file is not a readable image.");
  }

  const format = metadata.format;

  if (!format || !(format in MIME_BY_FORMAT)) {
    throw new ImageValidationError("Use a JPEG, PNG, WebP or AVIF image.");
  }

  const imageFormat = format as InspectedImageFormat;
  const mimeType = MIME_BY_FORMAT[imageFormat];

  if (mimeType !== declaredMimeType) {
    throw new ImageValidationError("The image type does not match the uploaded file.");
  }

  const width = metadata.width;
  const height = metadata.height;

  if (!width || !height) {
    throw new ImageValidationError("The image dimensions could not be read.");
  }

  if (width > MEDIA_MAX_DIMENSION || height > MEDIA_MAX_DIMENSION) {
    throw new ImageValidationError("Use an image with sides of 8000 pixels or less.");
  }

  if (width * height > MEDIA_MAX_PIXELS) {
    throw new ImageValidationError("The image has too many pixels.");
  }

  return { mimeType, width, height, format: imageFormat };
}
