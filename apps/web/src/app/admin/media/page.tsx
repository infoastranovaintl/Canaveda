import { can } from "@canaveda/auth";
import { parseServerEnv } from "@canaveda/config";
import { media } from "@canaveda/database";
import { isRole } from "@canaveda/domain";
import { Alert, AlertDescription, AlertTitle, Badge, Container } from "@canaveda/ui";
import { desc } from "drizzle-orm";
import { Images } from "lucide-react";
import type { Metadata } from "next";

import { MediaManager } from "@/components/admin/media-manager";
import { requirePermission } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { serializeMedia } from "@/lib/media-service";
import type { MediaPermissions } from "@/lib/media-types";

export const metadata: Metadata = {
  title: "Media library",
};

export const dynamic = "force-dynamic";

export default async function MediaPage() {
  const session = await requirePermission("media:read");
  const role = isRole(session.user.role) ? session.user.role : null;
  const env = parseServerEnv();
  const items = await getDb().select().from(media).orderBy(desc(media.createdAt)).limit(200);

  const permissions: MediaPermissions = {
    canUpload: role ? can(role, "media:upload") : false,
    canUpdate: role ? can(role, "media:update") : false,
    canDelete: role ? can(role, "media:delete") : false,
  };

  return (
    <Container className="py-8 lg:py-12">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="flex items-center gap-2 text-xs font-medium tracking-[0.16em] text-muted-foreground uppercase">
            <Images className="size-3.5 text-accent" aria-hidden="true" />
            Operations
          </p>
          <h1 className="mt-2 font-display text-4xl leading-tight sm:text-5xl">Media library</h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground">
            Upload and describe product photography. Every file is checked on the server for its
            real format, size and dimensions.
          </p>
        </div>
        <Badge variant="outline">{items.length} assets</Badge>
      </div>

      {!env.BLOB_READ_WRITE_TOKEN ? (
        <Alert variant="warning" className="mt-8">
          <AlertTitle>Blob storage is not connected</AlertTitle>
          <AlertDescription>
            Add <code className="text-foreground">BLOB_READ_WRITE_TOKEN</code> to{" "}
            <code className="text-foreground">apps/web/.env.local</code> before uploading. The rest
            of the studio stays available.
          </AlertDescription>
        </Alert>
      ) : null}

      <div className="mt-10">
        <MediaManager
          initialItems={items.map(serializeMedia)}
          permissions={permissions}
          blobConfigured={Boolean(env.BLOB_READ_WRITE_TOKEN)}
          privateBlobConfigured={Boolean(env.BLOB_PRIVATE_READ_WRITE_TOKEN)}
        />
      </div>
    </Container>
  );
}
