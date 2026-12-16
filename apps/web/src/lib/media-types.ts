export type MediaStatus = "pending" | "ready" | "failed";
export type MediaVisibility = "public" | "private";

export interface MediaItem {
  id: string;
  pathname: string;
  url: string | null;
  mimeType: string;
  sizeBytes: number | null;
  width: number | null;
  height: number | null;
  alt: string;
  status: MediaStatus;
  visibility: MediaVisibility;
  createdAt: string;
  updatedAt: string;
}

export interface MediaPermissions {
  canUpload: boolean;
  canUpdate: boolean;
  canDelete: boolean;
}
