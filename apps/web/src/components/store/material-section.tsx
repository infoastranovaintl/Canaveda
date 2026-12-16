import { Button, Container } from "@canaveda/ui";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import { Reveal } from "@/components/motion/reveal";
import { materialImages } from "@/lib/material-images";
import { materials as referenceMaterials } from "@/lib/materials";
import { getStoreMaterials } from "@/lib/storefront";

import { WovenPlaceholder } from "./woven-placeholder";

const referenceByName = new Map(
  referenceMaterials.map((material) => [material.name.toLowerCase(), material]),
);

export async function MaterialSection() {
  const materials = await getStoreMaterials();

  if (materials.length === 0) {
    return null;
  }

  return (
    <section
      id="fibres"
      aria-labelledby="fibres-heading"
      className="flex h-[100svh] scroll-mt-[6.5rem] flex-col overflow-hidden pt-[6.5rem] pb-16 sm:scroll-mt-16 sm:pt-20 sm:pb-20 lg:pt-24"
    >
      <Container className="flex min-h-0 flex-1 flex-col gap-5 lg:grid lg:grid-cols-[0.68fr_1.32fr] lg:gap-12">
        <Reveal y={10} className="flex shrink-0 flex-col justify-center">
          <h2
            id="fibres-heading"
            className="font-display text-4xl leading-[0.98] tracking-[-0.03em] sm:text-5xl"
          >
            The fibres
            <br />
            in view.
          </h2>
          <p className="mt-4 hidden max-w-md text-base leading-relaxed text-muted-foreground sm:block">
            Hemp, nettle, flax, banana fibre, cotton and wool form the material territory for the
            work. Each fibre has its own character, supply chain and best use.
          </p>
          <div className="mt-4 lg:mt-8">
            <Button asChild variant="outline" className="h-10 px-5 sm:h-11 sm:px-6">
              <Link href="/materials">
                Explore all materials
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </Button>
          </div>
        </Reveal>

        <div className="grid min-h-0 flex-1 grid-cols-2 grid-rows-3 gap-3 sm:grid-cols-3 sm:grid-rows-2 lg:h-full lg:gap-4">
          {materials.map((material, index) => {
            const reference = referenceByName.get(material.name.toLowerCase());
            const image = materialImages[material.slug];

            return (
              <Reveal
                key={material.id}
                y={10}
                delay={Math.min(index * 0.04, 0.16)}
                className="min-h-0"
              >
                <Link
                  href={`/materials/${material.slug}`}
                  className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-surface transition-colors duration-300 hover:border-border-strong"
                >
                  {image ? (
                    <Image
                      src={image.src}
                      alt={image.alt}
                      fill
                      sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                      className="object-cover transition-transform duration-500 group-hover:scale-[1.02]"
                    />
                  ) : (
                    <WovenPlaceholder className="absolute inset-0" />
                  )}
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent"
                  />
                  <span className="absolute top-2.5 left-2.5 rounded-full bg-background/90 px-2 py-0.5 text-[9px] font-medium tracking-wide text-foreground backdrop-blur-sm sm:top-3 sm:left-3 sm:px-2.5 sm:py-1 sm:text-[10px]">
                    {reference?.type ?? "Natural fibre"}
                  </span>
                  <div className="relative mt-auto flex w-full items-end gap-2 p-3 text-white sm:p-4">
                    <div className="min-w-0 flex-1">
                      <h3 className="font-display text-lg leading-tight sm:text-xl lg:text-2xl">
                        {material.name}
                      </h3>
                      <p className="mt-0.5 text-[10px] text-white/75 sm:text-[11px]">
                        {material.productCount}{" "}
                        {material.productCount === 1 ? "product" : "products"}
                      </p>
                    </div>
                    <ArrowUpRight
                      className="mb-0.5 size-4 shrink-0 text-white/80 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      aria-hidden="true"
                    />
                  </div>
                </Link>
              </Reveal>
            );
          })}
        </div>
      </Container>
    </section>
  );
}
