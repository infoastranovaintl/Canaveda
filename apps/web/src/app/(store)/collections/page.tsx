import { Badge, Container } from "@canaveda/ui";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

import { Reveal } from "@/components/motion/reveal";
import { WovenPlaceholder } from "@/components/store/woven-placeholder";
import { getPublishedCollections } from "@/lib/storefront";

export const metadata: Metadata = {
  title: "Collections",
  description: "Published CANAVEDA collections.",
  alternates: { canonical: "/collections" },
};

export const dynamic = "force-dynamic";

export default async function CollectionsPage() {
  const collections = await getPublishedCollections();

  return (
    <main id="main">
      <Container className="py-14 lg:py-20">
        <Reveal immediate y={10}>
          <h1 className="mt-3 font-display text-4xl leading-tight sm:text-5xl">Collections</h1>
          <p className="mt-4 max-w-xl text-base leading-relaxed text-muted-foreground">
            Grouped work from the catalogue. A collection appears here after staff publish it.
          </p>
        </Reveal>

        {collections.length === 0 ? (
          <div className="mt-12 rounded-2xl border border-dashed border-border-strong px-6 py-16 text-center">
            <p className="font-display text-2xl">No published collections</p>
            <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
              Staff can publish collections in the studio.
            </p>
          </div>
        ) : (
          <div className="mt-12 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            {collections.map((collection, i) => (
              <Reveal key={collection.id} y={12} delay={Math.min(i * 0.04, 0.24)}>
                <Link href={`/collections/${collection.slug}`} className="group block">
                  <div className="relative aspect-[16/10] overflow-hidden rounded-2xl bg-surface-muted">
                    {collection.heroUrl ? (
                      <Image
                        src={collection.heroUrl}
                        alt={collection.heroAlt}
                        fill
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                        className="object-cover transition-transform duration-500 group-hover:scale-[1.01]"
                      />
                    ) : (
                      <WovenPlaceholder />
                    )}
                  </div>
                  <div className="mt-4 flex items-center gap-3">
                    <h2 className="font-display text-2xl">{collection.name}</h2>
                    <Badge variant="outline">{collection.productCount}</Badge>
                  </div>
                  {collection.description ? (
                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                      {collection.description}
                    </p>
                  ) : null}
                </Link>
              </Reveal>
            ))}
          </div>
        )}
      </Container>
    </main>
  );
}
