import { Container } from "@canaveda/ui";
import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";

import { Reveal } from "@/components/motion/reveal";
import { CollectionProducts } from "@/components/store/collection-products";
import { materialImages } from "@/lib/material-images";
import { getStoreMaterial, getStoreProductCards } from "@/lib/storefront";

export const dynamic = "force-dynamic";
const PAGE_SIZE = 24;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const material = await getStoreMaterial(slug);

  return material
    ? {
        title: material.name,
        description: material.description || `Products made with ${material.name}.`,
        alternates: { canonical: `/materials/${material.slug}` },
      }
    : { title: "Material not found" };
}

export default async function MaterialPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const material = await getStoreMaterial(slug);

  if (!material) {
    notFound();
  }

  const rows = await getStoreProductCards({ materialSlug: slug, limit: PAGE_SIZE + 1, offset: 0 });
  const initialProducts = rows.slice(0, PAGE_SIZE);
  const initialHasMore = rows.length > PAGE_SIZE;
  const image = materialImages[material.slug];

  return (
    <main id="main">
      <Container className="py-10 lg:py-16">
        <Reveal immediate y={6}>
          <Link
            href="/materials"
            aria-label="Back to materials"
            className="inline-flex size-10 items-center justify-center rounded-full border border-border bg-background text-foreground transition-colors hover:bg-surface-muted"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
          </Link>
        </Reveal>

        {image ? (
          <Reveal immediate y={10} className="mt-8">
            <div className="relative aspect-[16/8] overflow-hidden rounded-2xl bg-surface-muted">
              <Image
                src={image.src}
                alt={image.alt}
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
            materialSlug={slug}
            initialProducts={initialProducts}
            initialHasMore={initialHasMore}
            pageSize={PAGE_SIZE}
            title={material.name}
          />
        </div>
      </Container>
    </main>
  );
}
