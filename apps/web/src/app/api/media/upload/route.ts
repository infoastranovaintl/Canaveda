import { media } from "@canaveda/database";
import {
  MEDIA_ALLOWED_TYPES,
  MEDIA_MAX_BYTES,
  mediaUploadCompletionSchema,
  mediaUploadPayloadSchema,
} from "@canaveda/validation";
import { handleUpload, type HandleUploadBody } from "@vercel/blob/client";
import { eq } from "drizzle-orm";

import { getAuthorizedSession } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { MediaOperationError, blobTokenFor } from "@/lib/media";
import { finalizeMediaUpload } from "@/lib/media-service";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function uploadError(error: unknown): string {
  if (error instanceof MediaOperationError) {
    return error.message;
  }

  if (
    error instanceof Error &&
    (error.message === "Sign in to continue." ||
      error.message.startsWith("You do not have permission"))
  ) {
    return error.message;
  }

  return "The upload could not start.";
}

export async function POST(request: Request) {
  let body: HandleUploadBody;

  try {
    body = (await request.json()) as HandleUploadBody;
  } catch {
    return Response.json({ error: "The upload request is not valid." }, { status: 400 });
  }

  try {
    // The Blob store token must be chosen before handleUpload issues the client token.
    // The pending row is trusted only after onBeforeGenerateToken authenticates below.
    let uploadToken: string | undefined;

    if (body.type === "blob.generate-client-token") {
      let payload: unknown;

      try {
        payload = JSON.parse(body.payload.clientPayload ?? "");
      } catch {
        // The authenticated callback below reports a clearer error for a bad payload.
      }

      const parsed = mediaUploadPayloadSchema.safeParse(payload);

      if (parsed.success) {
        const [record] = await getDb()
          .select({ visibility: media.visibility })
          .from(media)
          .where(eq(media.id, parsed.data.mediaId))
          .limit(1);

        if (record) {
          uploadToken = blobTokenFor(record.visibility);
        }
      }
    }

    const result = await handleUpload({
      body,
      request,
      token: uploadToken,
      onBeforeGenerateToken: async (pathname, clientPayload) => {
        let payload: unknown;

        try {
          payload = JSON.parse(clientPayload ?? "");
        } catch {
          throw new MediaOperationError("The upload request is not valid.");
        }

        const parsed = mediaUploadPayloadSchema.safeParse(payload);

        if (!parsed.success) {
          throw new MediaOperationError("The upload request is not valid.");
        }

        const session = await getAuthorizedSession("media:upload");
        const [record] = await getDb()
          .select()
          .from(media)
          .where(eq(media.id, parsed.data.mediaId))
          .limit(1);

        if (
          !record ||
          record.status !== "pending" ||
          record.pathname !== pathname ||
          record.uploadedById !== session.user.id
        ) {
          throw new MediaOperationError("This upload is not ready for a file.");
        }

        blobTokenFor(record.visibility);

        return {
          allowedContentTypes: [...MEDIA_ALLOWED_TYPES],
          maximumSizeInBytes: MEDIA_MAX_BYTES,
          addRandomSuffix: false,
          allowOverwrite: false,
          tokenPayload: JSON.stringify({
            mediaId: record.id,
            userId: session.user.id,
          }),
        };
      },
      onUploadCompleted: async ({ tokenPayload }) => {
        try {
          const parsed = mediaUploadCompletionSchema.safeParse(JSON.parse(tokenPayload ?? ""));

          if (!parsed.success) {
            return;
          }

          await finalizeMediaUpload(parsed.data.mediaId, parsed.data.userId);
        } catch (error) {
          console.error("Blob upload callback could not finalize media.", error);
        }
      },
    });

    return Response.json(result);
  } catch (error) {
    return Response.json({ error: uploadError(error) }, { status: 400 });
  }
}
