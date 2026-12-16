import { Container } from "@canaveda/ui";
import type { Metadata } from "next";

import { ShopProducts } from "@/components/store/shop-products";
import { getStoreMaterials, getStoreProductCards } from "@/lib/storefront";

export const metadata: Metadata = {
  title: "Shop",
  description: "Natural-fibre products from CANAVEDA.",
  alternates: { canonical: "/shop" },
};

export const dynamic = "force-dynamic";

const PAGE_SIZE = 24;

export default async function ShopPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; material?: string }>;
}) {
  const params = await searchParams;
  const query = params.q?.trim() ?? "";
  const material = params.material?.trim() ?? "";

  const [rows, materials] = await Promise.all([
    getStoreProductCards({
      query: query || undefined,
      materialSlug: material || undefined,
      limit: PAGE_SIZE + 1,
      offset: 0,
    }),
    getStoreMaterials(),
  ]);
  const initialProducts = rows.slice(0, PAGE_SIZE);
  const initialHasMore = rows.length > PAGE_SIZE;

  return (
    <main id="main">
      <Container className="py-14 lg:py-20">
        <ShopProducts
          initialProducts={initialProducts}
          initialQuery={query}
          initialMaterial={material}
          initialHasMore={initialHasMore}
          pageSize={PAGE_SIZE}
          materials={materials.map((m) => ({ name: m.name, slug: m.slug, count: m.productCount }))}
        />
      </Container>
    </main>
  );
}
