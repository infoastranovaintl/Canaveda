import { Button, Container } from "@canaveda/ui";
import { ArrowDownRight, ArrowRight } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

import { Reveal } from "@/components/motion/reveal";
import { MaterialsTimeline } from "@/components/store/materials-timeline";
import { materialEditorial, materialRank } from "@/lib/material-content";
import { fallbackMaterialImage, materialImages } from "@/lib/material-images";
import { getStoreMaterials } from "@/lib/storefront";

export const metadata: Metadata = {
  title: "Materials",
  description: "The natural fibres CANAVEDA works with.",
  alternates: { canonical: "/materials" },
};

export const dynamic = "force-dynamic";

export default async function MaterialsPage() {
  const storeMaterials = await getStoreMaterials();
  const ordered = [...storeMaterials].sort((a, b) => materialRank(a.slug) - materialRank(b.slug));

  const items = ordered.map((material) => {
    const editorial = materialEditorial[material.slug];
    const image = materialImages[material.slug] ?? fallbackMaterialImage;

    return {
      id: material.id,
      slug: material.slug,
      name: material.name,
      family: editorial?.family ?? "Natural fibre",
      copy:
        editorial?.copy ??
        material.description ??
        "A natural fibre in the CANAVEDA material study.",
      source: editorial?.source ?? "Plant fibre",
      character: editorial?.character ?? "Natural · versatile",
      bestFor: editorial?.bestFor ?? "Textiles and everyday cloth",
      productCount: material.productCount,
      image: { src: image.src, alt: image.alt },
    };
  });

  const totalProducts = items.reduce((sum, item) => sum + item.productCount, 0);
  const familyCount = new Set(items.map((item) => item.family)).size;

  return (
    <main id="main" className="overflow-x-clip">
      <section className="relative overflow-hidden border-b border-border/80">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <div
            className="absolute -top-48 right-[-14%] h-[36rem] w-[36rem] rounded-full blur-3xl"
            style={{
              background:
                "radial-gradient(circle, color-mix(in srgb, var(--color-accent-fill) 22%, transparent) 0%, transparent 68%)",
            }}
          />
        </div>

        <Container className="relative py-12 sm:py-16 lg:py-20">
          <div className="grid gap-10 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:items-end lg:gap-16">
            <div>
              <Reveal immediate y={8}>
                <p className="flex items-center gap-3 text-[11px] font-semibold tracking-[0.2em] text-muted-foreground uppercase">
                  <span aria-hidden="true" className="h-px w-8 bg-foreground/40" />
                  Material library
                </p>
              </Reveal>
              <Reveal immediate y={12} delay={0.05}>
                <h1 className="mt-5 max-w-3xl font-display text-[2.75rem] leading-[0.92] tracking-[-0.04em] text-balance sm:text-6xl lg:text-7xl xl:text-[5.5rem]">
                  The fibres
                  <br />
                  behind the work.
                </h1>
              </Reveal>
            </div>

            <div className="lg:pb-1">
              <Reveal immediate y={10} delay={0.1}>
                <p className="max-w-md text-base leading-relaxed text-muted-foreground sm:text-lg">
                  Six natural fibres, each with its own source, character and best use. A working
                  reference for the materials that move through the CANAVEDA studio.
                </p>
              </Reveal>
              <Reveal immediate y={8} delay={0.14}>
                <dl className="mt-7 flex flex-wrap items-end gap-x-10 gap-y-5 border-t border-border pt-6">
                  {[
                    ["Fibres", String(items.length).padStart(2, "0")],
                    ["Families", String(familyCount).padStart(2, "0")],
                    ["In catalogue", `${totalProducts} pieces`],
                  ].map(([label, value]) => (
                    <div key={label}>
                      <dt className="text-[10px] font-semibold tracking-[0.18em] text-muted-foreground uppercase">
                        {label}
                      </dt>
                      <dd className="mt-1.5 font-display text-2xl leading-none tracking-[-0.02em] text-foreground sm:text-[1.75rem]">
                        {value}
                      </dd>
                    </div>
                  ))}
                </dl>
              </Reveal>
            </div>
          </div>

          {items.length > 0 ? (
            <Reveal y={10} delay={0.18} className="mt-10 sm:mt-12 lg:mt-16">
              <nav aria-label="Fibre index">
                <ol className="grid grid-cols-2 gap-x-5 border-t border-border sm:grid-cols-3 lg:grid-cols-6">
                  {items.map((item, index) => (
                    <li
                      key={item.id}
                      className="border-b border-border lg:border-r lg:border-b-0 lg:last:border-r-0"
                    >
                      <a
                        href={`#${item.slug}`}
                        className="group flex h-full flex-col gap-4 py-4 sm:py-5 lg:px-5 lg:first:pl-0 lg:last:pr-0"
                      >
                        <span className="flex items-center justify-between text-[10px] font-semibold tracking-[0.18em] text-muted-foreground uppercase">
                          {String(index + 1).padStart(2, "0")}
                          <ArrowDownRight
                            className="size-3.5 -translate-x-1 translate-y-1 opacity-0 transition-all duration-300 group-hover:translate-x-0 group-hover:translate-y-0 group-hover:opacity-100"
                            aria-hidden="true"
                          />
                        </span>
                        <span>
                          <span className="block font-display text-2xl leading-none tracking-[-0.02em] text-foreground transition-colors sm:text-[1.75rem]">
                            {item.name}
                          </span>
                          <span className="mt-2 block text-[10px] font-medium tracking-[0.14em] text-muted-foreground uppercase">
                            {item.family} · {item.productCount}
                          </span>
                        </span>
                      </a>
                    </li>
                  ))}
                </ol>
              </nav>
            </Reveal>
          ) : null}
        </Container>
      </section>

      {items.length === 0 ? (
        <Container className="py-16">
          <p className="text-sm text-muted-foreground">
            The material reference has not been seeded yet.
          </p>
        </Container>
      ) : (
        <>
          <MaterialsTimeline items={items} />

          <section aria-labelledby="materials-cta-heading" className="py-8 sm:py-12 lg:py-16">
            <Container>
              <Reveal y={12}>
                <div className="feature-panel rounded-3xl px-6 py-10 sm:px-10 lg:px-14 lg:py-14">
                  <div className="grid gap-8 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)] lg:items-end lg:gap-12">
                    <div>
                      <p className="text-[11px] font-semibold tracking-[0.2em] text-panel-foreground/60 uppercase">
                        From fibre to form
                      </p>
                      <h2
                        id="materials-cta-heading"
                        className="mt-4 max-w-2xl font-display text-3xl leading-[1.02] tracking-[-0.02em] text-balance sm:text-4xl lg:text-5xl"
                      >
                        Follow a fibre into the collection.
                      </h2>
                    </div>
                    <div className="flex flex-col gap-5 lg:items-end">
                      <p className="max-w-sm text-sm leading-relaxed text-panel-foreground/70 lg:text-right">
                        Browse finished pieces by fibre, or explore the full catalogue as it is
                        prepared.
                      </p>
                      <div className="flex flex-wrap gap-3 lg:justify-end">
                        <Button
                          asChild
                          variant="outline"
                          size="lg"
                          className="border-panel-foreground/30 px-7 text-panel-foreground"
                        >
                          <Link href="/shop">
                            Shop all products
                            <ArrowRight className="size-4" aria-hidden="true" />
                          </Link>
                        </Button>
                        <Button
                          asChild
                          variant="outline"
                          size="lg"
                          className="border-panel-foreground/30 px-7 text-panel-foreground"
                        >
                          <Link href="/collections">Collections</Link>
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
                <p className="mt-5 max-w-3xl text-xs leading-relaxed text-muted-foreground sm:mt-6">
                  Fibre descriptions are a general reference for character and use. Product
                  availability is confirmed item by item as the catalogue is prepared.
                </p>
              </Reveal>
            </Container>
          </section>
        </>
      )}
    </main>
  );
}
