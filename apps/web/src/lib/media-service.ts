import "server-only";

import { media } from "@canaveda/database";
import { eq } from "drizzle-orm";
import { BlobNotFoundError, del } from "@vercel/blob";

import { getDb } from "./db";
import { ImageValidationError, inspectImage } from "./image";
import { MediaOperationError, blobTokenFor, localPublicMediaFile, readStoredMedia } from "./media";
import type { MediaItem } from "./media-types";

type MediaRow = typeof media.$inferSelect;

export function serializeMedia(row: MediaRow): MediaItem {
  return {
    id: row.id,
    pathname: row.pathname,
    url: row.url,
    mimeType: row.mimeType,
    sizeBytes: row.sizeBytes,
    width: row.width,
    height: row.height,
    alt: row.alt,
    status: row.status,
    visibility: row.visibility,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

async function deleteBlobIfPresent(
  pathname: string,
  visibility: "public" | "private",
): Promise<void> {
  // Local public assets are source files, not Blob objects; removing the database
  // record is enough and leaves the checked-in image on disk.
  if (localPublicMediaFile(pathname)) {
    return;
  }

  try {
    await del(pathname, { token: blobTokenFor(visibility) });
  } catch (error) {
    if (!(error instanceof BlobNotFoundError)) {
      throw error;
    }
  }
}

/**
 * Downloads the uploaded blob, verifies its real format and dimensions, then marks the
 * pending row ready. Called by the upload route callback and by the client completion
 * action, so the operation is idempotent.
 */
export async function finalizeMediaUpload(mediaId: string, actorId: string): Promise<MediaItem> {
  const db = getDb();
  const [record] = await db.select().from(media).where(eq(media.id, mediaId)).limit(1);

  if (!record) {
    throw new MediaOperationError("This media item does not exist.");
  }

  if (record.uploadedById !== actorId) {
    throw new MediaOperationError("This upload belongs to another user.");
  }

  if (record.status === "ready") {
    return serializeMedia(record);
  }

  if (record.status !== "pending") {
    throw new MediaOperationError("This upload has already failed. Remove it and try again.");
  }

  try {
    const token = blobTokenFor(record.visibility);
    const stored = await readStoredMedia(record.pathname, record.visibility, token);
    const blobHost = new URL(stored.url).hostname;

    // The browser chooses the Blob access mode, so verify the returned host as well as
    // the database visibility. A private row must never point at a public blob.
    if (record.visibility === "private" && !blobHost.endsWith(".private.blob.vercel-storage.com")) {
      throw new MediaOperationError("The private image was not stored privately.");
    }

    if (record.visibility === "public" && !blobHost.endsWith(".public.blob.vercel-storage.com")) {
      throw new MediaOperationError("The image was not stored publicly.");
    }

    if (stored.contentType.split(";")[0]?.trim().toLowerCase() !== record.mimeType) {
      throw new MediaOperationError("The stored image type does not match the upload.");
    }

    const image = await inspectImage(stored.buffer, record.mimeType);
    const [updated] = await db
      .update(media)
      .set({
        url: stored.url,
        sizeBytes: stored.size,
        width: image.width,
        height: image.height,
        mimeType: image.mimeType,
        status: "ready",
        updatedAt: new Date(),
      })
      .where(eq(media.id, mediaId))
      .returning();

    if (!updated) {
      throw new MediaOperationError("The media record could not be updated.");
    }

    return serializeMedia(updated);
  } catch (error) {
    await db
      .update(media)
      .set({ status: "failed", updatedAt: new Date() })
      .where(eq(media.id, mediaId));

    try {
      await deleteBlobIfPresent(record.pathname, record.visibility);
    } catch {
      // Keep the original validation error. An orphaned blob is safer than hiding it.
    }

    if (error instanceof MediaOperationError || error instanceof ImageValidationError) {
      throw new MediaOperationError(error.message);
    }

    throw new MediaOperationError("The image could not be verified. Try another file.");
  }
}

export async function deleteMediaRecord(mediaId: string): Promise<void> {
  const db = getDb();
  const [record] = await db.select().from(media).where(eq(media.id, mediaId)).limit(1);

  if (!record) {
    throw new MediaOperationError("This media item does not exist.");
  }

  await deleteBlobIfPresent(record.pathname, record.visibility);
  await db.delete(media).where(eq(media.id, mediaId));
}
