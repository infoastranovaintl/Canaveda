import { Button, Container } from "@canaveda/ui";
import { ArrowRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import { Reveal } from "@/components/motion/reveal";
import { getPublishedCollections } from "@/lib/storefront";

import { WovenPlaceholder } from "./woven-placeholder";

export async function CollectionShowcase() {
  const collections = (await getPublishedCollections()).slice(0, 3);

  if (collections.length === 0) {
    return null;
  }

  return (
    <section aria-labelledby="collections-heading" className="py-14 lg:py-20">
      <Container>
        <Reveal y={10} className="flex flex-wrap items-end justify-between gap-8">
          <div className="max-w-2xl">
            <h2
              id="collections-heading"
              className="font-display text-4xl leading-[0.98] tracking-[-0.03em] sm:text-5xl"
            >
              Grouped by material,
              <br />
              made for use.
            </h2>
          </div>
          <Button asChild variant="outline" size="lg">
            <Link href="/collections">
              View all collections
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </Button>
        </Reveal>

        <div className="mt-10 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
          {collections.map((collection, index) => (
            <Reveal key={collection.id} y={12} delay={Math.min(index * 0.05, 0.1)}>
              <Link
                href={`/collections/${collection.slug}`}
                className="group flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-surface transition-colors duration-300 hover:border-border-strong"
              >
                <div className="relative aspect-[16/10] overflow-hidden bg-surface-muted">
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
                <div className="flex flex-1 flex-col p-5">
                  <div className="flex items-start justify-between gap-4">
                    <h3 className="font-display text-2xl leading-tight">{collection.name}</h3>
                    <span className="shrink-0 rounded-full border border-border px-2.5 py-1 text-[10px] font-medium tracking-wide text-muted-foreground">
                      {collection.productCount} {collection.productCount === 1 ? "piece" : "pieces"}
                    </span>
                  </div>
                  {collection.description ? (
                    <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-muted-foreground">
                      {collection.description}
                    </p>
                  ) : null}
                  <span className="mt-5 inline-flex items-center gap-2 text-sm font-medium text-foreground">
                    View collection
                    <ArrowRight
                      className="size-4 transition-transform duration-300 group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </span>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </Container>
    </section>
  );
}
