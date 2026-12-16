"use server";

import { media } from "@canaveda/database";
import {
  mediaIdSchema,
  mediaUpdateSchema,
  mediaUploadRequestSchema,
  type MediaUploadRequest,
} from "@canaveda/validation";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { randomUUID } from "node:crypto";

import { getAuthorizedSession } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { MediaOperationError, mediaPathname } from "@/lib/media";
import { deleteMediaRecord, finalizeMediaUpload, serializeMedia } from "@/lib/media-service";
import type { MediaItem } from "@/lib/media-types";

export type MediaActionResult<T> = { ok: true; data: T } | { ok: false; error: string };

function actionError(error: unknown): { ok: false; error: string } {
  if (error instanceof MediaOperationError) {
    return { ok: false, error: error.message };
  }

  if (
    error instanceof Error &&
    (error.message === "Sign in to continue." ||
      error.message.startsWith("You do not have permission"))
  ) {
    return { ok: false, error: error.message };
  }

  return { ok: false, error: "The media operation failed. Try again." };
}

export async function prepareMediaUpload(
  input: MediaUploadRequest,
): Promise<MediaActionResult<{ id: string; pathname: string }>> {
  try {
    const session = await getAuthorizedSession("media:upload");

    const parsed = mediaUploadRequestSchema.safeParse(input);

    if (!parsed.success) {
      return {
        ok: false,
        error: parsed.error.issues[0]?.message ?? "Check the image details and try again.",
      };
    }

    const id = randomUUID();
    const pathname = mediaPathname(id, parsed.data.contentType);

    await getDb().insert(media).values({
      id,
      pathname,
      mimeType: parsed.data.contentType,
      sizeBytes: parsed.data.sizeBytes,
      alt: parsed.data.alt,
      visibility: parsed.data.visibility,
      uploadedById: session.user.id,
      status: "pending",
    });

    return { ok: true, data: { id, pathname } };
  } catch (error) {
    return actionError(error);
  }
}

export async function completeMediaUpload(input: {
  id: string;
}): Promise<MediaActionResult<MediaItem>> {
  try {
    const session = await getAuthorizedSession("media:upload");
    const parsed = mediaIdSchema.safeParse(input.id);

    if (!parsed.success) {
      return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid media item." };
    }

    const item = await finalizeMediaUpload(parsed.data, session.user.id);
    revalidatePath("/admin/media");

    return { ok: true, data: item };
  } catch (error) {
    return actionError(error);
  }
}

export async function updateMediaAlt(input: {
  id: string;
  alt: string;
}): Promise<MediaActionResult<MediaItem>> {
  try {
    await getAuthorizedSession("media:update");
    const parsed = mediaUpdateSchema.safeParse(input);

    if (!parsed.success) {
      return {
        ok: false,
        error: parsed.error.issues[0]?.message ?? "Check the alt text and try again.",
      };
    }

    const [updated] = await getDb()
      .update(media)
      .set({ alt: parsed.data.alt, updatedAt: new Date() })
      .where(eq(media.id, parsed.data.id))
      .returning();

    if (!updated) {
      return { ok: false, error: "This media item does not exist." };
    }

    revalidatePath("/admin/media");

    return { ok: true, data: serializeMedia(updated) };
  } catch (error) {
    return actionError(error);
  }
}

export async function deleteMediaItem(input: {
  id: string;
}): Promise<MediaActionResult<{ id: string }>> {
  try {
    await getAuthorizedSession("media:delete");
    const parsed = mediaIdSchema.safeParse(input.id);

    if (!parsed.success) {
      return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid media item." };
    }

    await deleteMediaRecord(parsed.data);
    revalidatePath("/admin/media");

    return { ok: true, data: { id: parsed.data } };
  } catch (error) {
    return actionError(error);
  }
}
