export type ProductStatus = "draft" | "active" | "archived";
export type CollectionStatus = "draft" | "published" | "archived";

export interface CatalogueOption {
  id: string;
  name: string;
}

export interface CollectionOption extends CatalogueOption {
  status: CollectionStatus;
}

export interface MediaOption {
  id: string;
  alt: string;
  width: number | null;
  height: number | null;
}

export interface CatalogueOptions {
  categories: CatalogueOption[];
  materials: CatalogueOption[];
  collections: CollectionOption[];
  media: MediaOption[];
}

export interface ProductListItem {
  id: string;
  name: string;
  slug: string;
  status: ProductStatus;
  featured: boolean;
  categoryName: string | null;
  variantCount: number;
  priceFromMinor: number | null;
  currency: string | null;
  stockQuantity: number;
  imageId: string | null;
  imageAlt: string | null;
  updatedAt: string;
}

export interface VariantItem {
  id: string;
  title: string;
  sku: string;
  priceMinor: number;
  compareAtPriceMinor: number | null;
  currency: string;
  weightGrams: number | null;
  stockQuantity: number;
  barcode: string | null;
  active: boolean;
  position: number;
}

export interface ProductEditorData {
  id: string;
  name: string;
  slug: string;
  subtitle: string;
  description: string;
  composition: string;
  careInstructions: string;
  countryOfOrigin: string;
  categoryId: string | null;
  status: ProductStatus;
  featured: boolean;
  seoTitle: string;
  seoDescription: string;
  publishedAt: string | null;
  materialIds: string[];
  collectionIds: string[];
  mediaIds: string[];
  variants: VariantItem[];
}

export interface CategoryListItem {
  id: string;
  name: string;
  slug: string;
  description: string;
  parentId: string | null;
  parentName: string | null;
  position: number;
  productCount: number;
  updatedAt: string;
}

export interface CollectionListItem {
  id: string;
  name: string;
  slug: string;
  description: string;
  status: CollectionStatus;
  position: number;
  productCount: number;
  updatedAt: string;
}

export interface CatalogueCounts {
  products: number;
  draft: number;
  active: number;
  archived: number;
  categories: number;
  collections: number;
}
