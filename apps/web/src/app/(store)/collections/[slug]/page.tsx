import { Container } from "@canaveda/ui";
import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";

import { Reveal } from "@/components/motion/reveal";
import { CollectionProducts } from "@/components/store/collection-products";
import { getPublishedCollection, getStoreProductCards } from "@/lib/storefront";

export const dynamic = "force-dynamic";
const PAGE_SIZE = 24;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const collection = await getPublishedCollection(slug);

  return collection
    ? {
        title: collection.name,
        description: collection.description || `The ${collection.name} collection from CANAVEDA.`,
        alternates: { canonical: `/collections/${collection.slug}` },
      }
    : { title: "Collection not found" };
}

export default async function CollectionPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const collection = await getPublishedCollection(slug);

  if (!collection) {
    notFound();
  }

  const rows = await getStoreProductCards({
    collectionSlug: slug,
    limit: PAGE_SIZE + 1,
    offset: 0,
  });
  const initialProducts = rows.slice(0, PAGE_SIZE);
  const initialHasMore = rows.length > PAGE_SIZE;

  return (
    <main id="main">
      <Container className="py-10 lg:py-16">
        <Reveal immediate y={6}>
          <Link
            href="/collections"
            aria-label="Back to collections"
            className="inline-flex size-10 items-center justify-center rounded-full border border-border bg-background text-foreground transition-colors hover:bg-surface-muted"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
          </Link>
        </Reveal>

        {collection.heroUrl ? (
          <Reveal immediate y={10} className="mt-8">
            <div className="relative aspect-[16/8] overflow-hidden rounded-2xl bg-surface-muted">
              <Image
                src={collection.heroUrl}
                alt={collection.heroAlt}
                fill
                priority
                sizes="100vw"
                className="object-cover"
              />
            </div>
          </Reveal>
        ) : null}

        <div className="mt-10">
          <CollectionProducts
            collectionSlug={slug}
            initialProducts={initialProducts}
            initialHasMore={initialHasMore}
            pageSize={PAGE_SIZE}
            title={collection.name}
          />
        </div>
      </Container>
    </main>
  );
}
