import type { Metadata } from "next";

import {
  AboutSkeleton,
  AccountAddressesSkeleton,
  AccountOrderDetailSkeleton,
  AccountReturnsSkeleton,
  AdminCategoriesSkeleton,
  AdminCollectionsSkeleton,
  AdminContentEditSkeleton,
  AdminContentListSkeleton,
  AdminContentNewSkeleton,
  AdminMediaSkeleton,
  AdminOrderDetailSkeleton,
  AdminOrdersSkeleton,
  AdminProductNewSkeleton,
  AdminReturnsSkeleton,
  AuthFormSkeleton,
  CartSkeleton,
  CollectionDetailSkeleton,
  CollectionsSkeleton,
  ContentPageSkeleton,
  LegalPageSkeleton,
} from "@/components/layout/skeletons";

export const metadata: Metadata = { robots: { index: false, follow: false } };

const map: Record<string, () => React.ReactNode> = {
  collections: () => <CollectionsSkeleton />,
  "collection-detail": () => <CollectionDetailSkeleton />,
  about: () => <AboutSkeleton />,
  cart: () => <CartSkeleton />,
  legal: () => <LegalPageSkeleton />,
  content: () => <ContentPageSkeleton />,
  signin: () => <AuthFormSkeleton fields={2} />,
  signup: () => <AuthFormSkeleton fields={3} />,
  "account-order": () => <AccountOrderDetailSkeleton />,
  "account-returns": () => <AccountReturnsSkeleton />,
  "account-addresses": () => <AccountAddressesSkeleton />,
  "admin-orders": () => <AdminOrdersSkeleton />,
  "admin-order": () => <AdminOrderDetailSkeleton />,
  "admin-media": () => <AdminMediaSkeleton />,
  "admin-returns": () => <AdminReturnsSkeleton />,
  "admin-categories": () => <AdminCategoriesSkeleton />,
  "admin-collections": () => <AdminCollectionsSkeleton />,
  "admin-content": () => <AdminContentListSkeleton />,
  "admin-content-new": () => <AdminContentNewSkeleton />,
  "admin-content-edit": () => <AdminContentEditSkeleton />,
  "admin-product-new": () => <AdminProductNewSkeleton />,
};

export default async function SkeletonCheckPage({
  searchParams,
}: {
  searchParams: Promise<{ s?: string }>;
}) {
  const { s = "collections" } = await searchParams;
  const render = map[s] ?? map.collections ?? (() => null);
  return <div className="min-h-dvh bg-background">{render()}</div>;
}
