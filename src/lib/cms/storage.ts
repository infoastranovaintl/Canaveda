// Storage module: Vercel Blob SDK
// Uses @vercel/blob for media storage with private access
// Replaces: fs.writeFileSync, fs.unlinkSync, node:fs operations
// Keeps: same URL patterns, same metadata structure, just different storage backend

import { createClient } from "@vercel/blob";

const blobToken = process.env.VERCEL_BLOB_TOKEN;
if (!blobToken) {
  throw new Error("VERCEL_BLOB_TOKEN environment variable is required");
}

// Create Vercel Blob client with private access
const blob = createClient({
  token: blobToken,
  // basePath can be used to prefix all stored files
  // basePath: "canaveda",
});

// Upload a file to Vercel Blob
// Returns: { pathname, url }
export async function saveFileToBlob(file: File) {
  const filename = file.name || `upload-${Date.now()}`;
  
  // Use signed URL approach for server-side uploads
  // The put function uploads directly and returns the URL
  const { pathname, url } = await blob.upload(
    filename,
    file,
    {
      // Add cache control for images
      access: "private",
      // Add content type
      contentType: file.type || "application/octet-stream",
    }
  );

  const file_size = file.size || 0;
  return {
    file_name: filename,
    original_name: file.name || filename,
    file_size,
    pathname,
    url,
  };
}

// Delete a file from Vercel Blob
export async function deleteFileFromBlob(pathname: string) {
  if (!pathname) return;
  await blob.delete(pathname);
}

// Get a signed URL for upload (alternative approach)
// Use this if you need to pre-sign a URL for client-side uploads
export async function getSignedUploadUrl(fileName: string, contentType: string) {
  const { pathname, url } = await blob.getSignedUrl(fileName, {
    // 24 hours expiration
    expiry: Math.floor(Date.now() / 1000) + 86400,
  });
  return { pathname, url };
}