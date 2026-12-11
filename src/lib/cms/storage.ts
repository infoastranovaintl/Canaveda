// Storage module: Vercel Blob SDK
// Uses @vercel/blob for media storage
// Replaces: fs.writeFileSync, fs.unlinkSync, node:fs operations
// Keeps: same URL patterns, same metadata structure, just different storage backend

import { put, del } from "@vercel/blob";

const blobToken = process.env.VERCEL_BLOB_TOKEN || process.env.BLOB_READ_WRITE_TOKEN;
if (!blobToken) {
  throw new Error("VERCEL_BLOB_TOKEN (or BLOB_READ_WRITE_TOKEN) environment variable is required");
}

// Upload a file to Vercel Blob
// Returns: { file_name, original_name, file_size, pathname, url }
export async function saveFileToBlob(file: File) {
  const filename = file.name || `upload-${Date.now()}`;

  const { pathname, url } = await put(filename, file, {
    access: "public",
    contentType: file.type || "application/octet-stream",
    addRandomSuffix: true,
    token: blobToken,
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
  await del(urlOrPathname, { token: blobToken });
}
