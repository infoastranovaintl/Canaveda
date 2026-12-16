import "server-only";

import { parseServerEnv } from "@canaveda/config";
import { MEDIA_MAX_BYTES, type MediaContentType } from "@canaveda/validation";
import { get } from "@vercel/blob";

const EXTENSION_BY_MIME: Record<MediaContentType, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/avif": "avif",
};

/**
 * Local catalogue assets are stored under `public/` (for example `products/hemp-tote-bag.webp`)
 * and are served straight from disk. Anything else is treated as a Blob object key.
 */
export function localPublicMediaFile(pathname: string): string | null {
  if (!/^(products|materials|brand)\/[a-z0-9-]+\.(webp|png|jpe?g|avif|svg)$/i.test(pathname)) {
    return null;
  }

  return pathname;
}

export class MediaOperationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "MediaOperationError";
  }
}

export function extensionForMimeType(mimeType: MediaContentType): string {
  return EXTENSION_BY_MIME[mimeType];
}

/**
 * Vercel Blob stores are public or private, and one store cannot hold both. The public
 * token is required; the private token is optional until a private store is created.
 */
export function blobTokenFor(visibility: "public" | "private"): string {
  const env = parseServerEnv();
  const token =
    visibility === "private" ? env.BLOB_PRIVATE_READ_WRITE_TOKEN : env.BLOB_READ_WRITE_TOKEN;

  if (!token) {
    throw new MediaOperationError(
      visibility === "private"
        ? "Private Blob storage is not configured."
        : "Public Blob storage is not configured.",
    );
  }

  return token;
}

/**
 * The pathname is generated on the server from a UUID and the verified MIME type, so a
 * client cannot choose its own path or add traversal segments.
 */
export function mediaPathname(id: string, mimeType: MediaContentType, date = new Date()): string {
  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, "0");

  return `media/${year}/${month}/${id}.${extensionForMimeType(mimeType)}`;
}

export interface StoredMediaBlob {
  url: string;
  size: number;
  contentType: string;
  buffer: Buffer;
}

export async function readStoredMedia(
  pathname: string,
  visibility: "public" | "private",
  token: string,
): Promise<StoredMediaBlob> {
  let result: Awaited<ReturnType<typeof get>>;

  try {
    result = await get(pathname, { access: visibility, useCache: false, token });
  } catch {
    throw new MediaOperationError("The uploaded file could not be read.");
  }

  if (!result || result.statusCode !== 200) {
    throw new MediaOperationError("The uploaded file was not found.");
  }

  if (result.blob.size > MEDIA_MAX_BYTES) {
    throw new MediaOperationError("Use an image of 10 MB or smaller.");
  }

  const buffer = Buffer.from(await new Response(result.stream).arrayBuffer());

  return {
    url: result.blob.url,
    size: result.blob.size,
    contentType: result.blob.contentType,
    buffer,
  };
}
