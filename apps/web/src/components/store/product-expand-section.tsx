import { Button, Container } from "@canaveda/ui";
import { formatMoney } from "@canaveda/domain";
import { ArrowRight } from "lucide-react";
import Link from "next/link";

import { Reveal } from "@/components/motion/reveal";
import { HoverExpand } from "@/components/ui/expand-on-hover";
import { getStoreProductCards } from "@/lib/storefront";

export async function ProductExpandSection() {
  const products = await getStoreProductCards({ limit: 20, sort: "newest" });

  if (products.length === 0) return null;

  const items = products.map((product) => {
    const price =
      product.priceFromMinor !== null && product.currency
        ? formatMoney({ amount: product.priceFromMinor, currency: product.currency })
        : null;

    return {
      src: product.imageUrl ?? undefined,
      alt: product.imageAlt,
      label: product.name,
      meta:
        product.materials[0] ?? product.categoryName ?? (product.inStock ? "In stock" : undefined),
      description: product.subtitle,
      detail: price,
      href: `/shop/${product.slug}`,
    };
  });

  return (
    <section
      id="new-arrivals"
      aria-label="Newest products"
      className="scroll-mt-[6.5rem] overflow-hidden py-16 sm:scroll-mt-16 sm:py-20 lg:py-28"
    >
      <Container>
        <Reveal y={10} className="flex flex-wrap items-end justify-between gap-6">
          <div className="max-w-2xl">
            <h2 className="font-display text-4xl leading-[0.98] tracking-[-0.03em] sm:text-5xl lg:text-6xl">
              Made from
              <br />
              natural fibre.
            </h2>
          </div>
          <Button asChild variant="outline">
            <Link href="/shop">
              View all products
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </Button>
        </Reveal>

        <div className="mt-12 sm:mt-14">
          <HoverExpand items={items} visibleCount={7} autoplayMs={2600} label="Newest products" />
        </div>
      </Container>
    </section>
  );
}
