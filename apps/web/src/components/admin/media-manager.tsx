"use client";

import { MEDIA_ALLOWED_TYPES, mediaUploadRequestSchema } from "@canaveda/validation";
import {
  Alert,
  AlertDescription,
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Input,
  Label,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@canaveda/ui";
import { upload } from "@vercel/blob/client";
import Image from "next/image";
import { useRef, useState, type FormEvent } from "react";

import {
  completeMediaUpload,
  deleteMediaItem,
  prepareMediaUpload,
  updateMediaAlt,
} from "@/app/admin/media/actions";
import type { MediaItem, MediaPermissions } from "@/lib/media-types";

interface MediaManagerProps {
  initialItems: MediaItem[];
  permissions: MediaPermissions;
  blobConfigured: boolean;
  privateBlobConfigured: boolean;
}

function formatBytes(bytes: number | null): string {
  if (bytes === null) {
    return "Size pending";
  }

  if (bytes < 1024 * 1024) {
    return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  }

  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function statusVariant(status: MediaItem["status"]) {
  if (status === "ready") return "success" as const;
  if (status === "failed") return "danger" as const;
  return "warning" as const;
}

export function MediaManager({
  initialItems,
  permissions,
  blobConfigured,
  privateBlobConfigured,
}: MediaManagerProps) {
  const [items, setItems] = useState(initialItems);
  const [file, setFile] = useState<File | null>(null);
  const [alt, setAlt] = useState("");
  const [visibility, setVisibility] = useState<"public" | "private">("public");
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);

  async function handleUpload(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setNotice(null);

    if (!file) {
      setError("Choose an image first.");
      return;
    }

    const parsed = mediaUploadRequestSchema.safeParse({
      filename: file.name,
      contentType: file.type,
      sizeBytes: file.size,
      alt,
      visibility,
    });

    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Check the image and try again.");
      return;
    }

    setBusy(true);
    setProgress(0);
    let pendingId: string | null = null;

    try {
      const prepared = await prepareMediaUpload(parsed.data);

      if (!prepared.ok) {
        setError(prepared.error);
        return;
      }

      pendingId = prepared.data.id;

      await upload(prepared.data.pathname, file, {
        access: parsed.data.visibility,
        handleUploadUrl: "/api/media/upload",
        clientPayload: JSON.stringify({ mediaId: prepared.data.id }),
        onUploadProgress: (event) => {
          setProgress(Math.round(event.percentage));
        },
      });

      const completed = await completeMediaUpload({ id: prepared.data.id });

      if (!completed.ok) {
        setError(completed.error);
        return;
      }

      setItems((current) => [completed.data, ...current]);
      setNotice("Image uploaded and verified.");
      setFile(null);
      setAlt("");
      setProgress(100);

      if (fileInput.current) {
        fileInput.current.value = "";
      }
    } catch {
      setError("The upload failed. Check the connection and try again.");

      if (pendingId) {
        await deleteMediaItem({ id: pendingId });
      }
    } finally {
      setBusy(false);
    }
  }

  function handleUpdated(item: MediaItem) {
    setItems((current) => current.map((entry) => (entry.id === item.id ? item : entry)));
    setNotice("Alt text saved.");
  }

  function handleDeleted(id: string) {
    setItems((current) => current.filter((entry) => entry.id !== id));
    setNotice("Image deleted.");
  }

  return (
    <div className="grid gap-10 lg:grid-cols-[minmax(0,22rem)_minmax(0,1fr)] lg:items-start">
      <Card>
        <CardHeader>
          <CardTitle>Upload an image</CardTitle>
          <CardDescription>
            JPEG, PNG, WebP or AVIF. Maximum 10 MB and 8000 pixels on a side.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {error ? (
            <Alert variant="danger" className="mb-5">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          ) : null}

          {notice ? (
            <Alert variant="success" className="mb-5">
              <AlertDescription>{notice}</AlertDescription>
            </Alert>
          ) : null}

          <form className="grid gap-5" noValidate onSubmit={handleUpload}>
            <div className="grid gap-2">
              <Label htmlFor="media-file">Image</Label>
              <Input
                ref={fileInput}
                id="media-file"
                name="file"
                type="file"
                accept={MEDIA_ALLOWED_TYPES.join(",")}
                disabled={busy || !blobConfigured || !permissions.canUpload}
                onChange={(event) => {
                  setFile(event.target.files?.[0] ?? null);
                  setError(null);
                }}
                className="h-auto py-2.5"
              />
              {file ? (
                <p className="text-xs text-muted-foreground">
                  {file.name} · {formatBytes(file.size)}
                </p>
              ) : null}
            </div>

            <div className="grid gap-2">
              <Label htmlFor="media-alt">Alt text</Label>
              <Input
                id="media-alt"
                name="alt"
                value={alt}
                onChange={(event) => setAlt(event.target.value)}
                maxLength={300}
                placeholder="Describe the image"
                disabled={busy || !permissions.canUpload}
              />
              <p className="text-xs text-muted-foreground">
                You can add or edit this later. It helps screen readers and search.
              </p>
            </div>

            <div className="grid gap-2">
              <Label htmlFor="media-visibility">Visibility</Label>
              <Select
                value={visibility}
                onValueChange={(value) => setVisibility(value === "private" ? "private" : "public")}
                disabled={busy || !permissions.canUpload}
              >
                <SelectTrigger id="media-visibility">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="public">Public — storefront ready</SelectItem>
                  <SelectItem value="private" disabled={!privateBlobConfigured}>
                    {privateBlobConfigured
                      ? "Private — studio only"
                      : "Private — add a private Blob store"}
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            {busy ? (
              <div className="grid gap-2" aria-live="polite">
                <div className="h-1.5 overflow-hidden rounded-full bg-surface-muted">
                  <div
                    className="h-full rounded-full bg-primary transition-[width] duration-200"
                    style={{ width: `${progress}%` }}
                  />
                </div>
                <p className="text-xs text-muted-foreground">
                  Uploading and verifying: {progress}%
                </p>
              </div>
            ) : null}

            <Button
              type="submit"
              loading={busy}
              disabled={!file || !blobConfigured || !permissions.canUpload}
            >
              Upload image
            </Button>

            {!permissions.canUpload ? (
              <p className="text-xs text-muted-foreground">
                Your role can view the library but not upload to it.
              </p>
            ) : null}
          </form>
        </CardContent>
      </Card>

      <div>
        {items.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border-strong px-6 py-16 text-center">
            <p className="font-display text-2xl">No media yet</p>
            <p className="mx-auto mt-2 max-w-sm text-sm text-muted-foreground">
              Upload the first image to start the library. Every file is stored in Vercel Blob after
              its type and size pass the token rules.
            </p>
          </div>
        ) : (
          <ul className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {items.map((item) => (
              <MediaCard
                key={item.id}
                item={item}
                permissions={permissions}
                onUpdated={handleUpdated}
                onDeleted={handleDeleted}
              />
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

function MediaCard({
  item,
  permissions,
  onUpdated,
  onDeleted,
}: {
  item: MediaItem;
  permissions: MediaPermissions;
  onUpdated: (item: MediaItem) => void;
  onDeleted: (id: string) => void;
}) {
  const [editing, setEditing] = useState(false);
  const [alt, setAlt] = useState(item.alt);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function saveAlt(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError(null);

    try {
      const result = await updateMediaAlt({ id: item.id, alt });

      if (!result.ok) {
        setError(result.error);
        return;
      }

      onUpdated(result.data);
      setEditing(false);
    } catch {
      setError("The alt text could not be saved.");
    } finally {
      setBusy(false);
    }
  }

  async function remove() {
    if (!window.confirm("Delete this image? This cannot be undone.")) {
      return;
    }

    setBusy(true);
    setError(null);

    try {
      const result = await deleteMediaItem({ id: item.id });

      if (!result.ok) {
        setError(result.error);
        return;
      }

      onDeleted(item.id);
    } catch {
      setError("The image could not be deleted.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <li className="overflow-hidden rounded-2xl border border-border bg-surface">
      <div className="relative aspect-square bg-surface-muted">
        {item.status === "ready" ? (
          <Image
            src={`/api/admin/media/${item.id}/image`}
            alt={item.alt || "Uploaded media"}
            fill
            unoptimized
            sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 33vw"
            className="object-cover"
          />
        ) : (
          <div className="flex size-full items-center justify-center px-4 text-center text-sm text-muted-foreground">
            {item.status === "pending" ? "Waiting for verification" : "Upload failed"}
          </div>
        )}

        <div className="absolute top-3 left-3 flex flex-wrap gap-2">
          <Badge variant={statusVariant(item.status)}>{item.status}</Badge>
          <Badge variant="outline">{item.visibility}</Badge>
        </div>
      </div>

      <div className="grid gap-3 p-4">
        <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
          <span>
            {item.width && item.height ? `${item.width} × ${item.height}` : "Dimensions pending"}
          </span>
          <span>{formatBytes(item.sizeBytes)}</span>
        </div>

        {editing ? (
          <form className="grid gap-3" onSubmit={saveAlt}>
            <Input
              value={alt}
              onChange={(event) => setAlt(event.target.value)}
              maxLength={300}
              aria-label="Alt text"
              placeholder="Describe the image"
              disabled={busy}
            />
            <div className="flex gap-2">
              <Button type="submit" size="sm" loading={busy}>
                Save
              </Button>
              <Button
                type="button"
                size="sm"
                variant="ghost"
                onClick={() => {
                  setEditing(false);
                  setAlt(item.alt);
                  setError(null);
                }}
                disabled={busy}
              >
                Cancel
              </Button>
            </div>
          </form>
        ) : (
          <p className="line-clamp-2 min-h-10 text-sm text-foreground">
            {item.alt || <span className="text-muted-foreground">No alt text yet.</span>}
          </p>
        )}

        {error ? <p className="text-xs text-danger">{error}</p> : null}

        <div className="flex flex-wrap items-center gap-1">
          {permissions.canUpdate && item.status === "ready" && !editing ? (
            <Button size="sm" variant="ghost" onClick={() => setEditing(true)} disabled={busy}>
              Edit alt
            </Button>
          ) : null}
          {permissions.canDelete ? (
            <Button size="sm" variant="danger" onClick={remove} loading={busy && !editing}>
              Delete
            </Button>
          ) : null}
        </div>
      </div>
    </li>
  );
}
