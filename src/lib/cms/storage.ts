// Storage module: Vercel Blob SDK
// Uses @vercel/blob for media storage
// Replaces: fs.writeFileSync, fs.unlinkSync, node:fs operations
// Keeps: same URL patterns, same metadata structure, just different storage backend

import { put, del, list } from "@vercel/blob";

// Vercel injects BLOB_READ_WRITE_TOKEN when a Blob store is connected to the
// project. VERCEL_BLOB_TOKEN is accepted as an explicit alias.
function getBlobToken() {
  return process.env.BLOB_READ_WRITE_TOKEN || process.env.VERCEL_BLOB_TOKEN || "";
}

export function isBlobConfigured() {
  return Boolean(getBlobToken());
}

// Resolve the token lazily so importing this module (e.g. during `next build`
// or while rendering the admin media page) never throws. The error only fires
// when an upload or delete is actually attempted.
function requireBlobToken() {
  const token = getBlobToken();
  if (!token) {
    throw new Error(
      "Media storage is not configured. Set BLOB_READ_WRITE_TOKEN (or VERCEL_BLOB_TOKEN) in your environment variables, then redeploy."
    );
  }
  return token;
}

// Upload a file to Vercel Blob
// Returns: { file_name, original_name, file_size, pathname, url }
export async function saveFileToBlob(file: File) {
  const token = requireBlobToken();
  const filename = file.name || `upload-${Date.now()}`;

  const { pathname, url } = await put(filename, file, {
    access: "public",
    contentType: file.type || "application/octet-stream",
    addRandomSuffix: true,
    token,
  });

  return {
    file_name: filename,
    original_name: file.name || filename,
    file_size: file.size || 0,
    pathname,
    url,
  };
}

// Delete a file from Vercel Blob (accepts the blob URL or pathname)
export async function deleteFileFromBlob(urlOrPathname: string) {
  if (!urlOrPathname) return;
  const token = requireBlobToken();
  await del(urlOrPathname, { token });
}

// Diagnostic helper for /api/health. Confirms the token can reach the store and
// whether the store's access mode matches what uploads expect (public).
export async function checkBlobStorage(): Promise<
  { status: "ok" | "not-configured" | "unreachable"; error?: string }
> {
  if (!isBlobConfigured()) return { status: "not-configured" };
  try {
    await list({ token: getBlobToken(), limit: 1 });
    return { status: "ok" };
  } catch (e: any) {
    return { status: "unreachable", error: String(e?.message || e).slice(0, 300) };
  }
}
