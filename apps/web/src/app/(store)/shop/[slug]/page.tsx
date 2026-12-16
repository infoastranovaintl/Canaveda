import { formatMoney, getCurrencyExponent } from "@canaveda/domain";
import { Badge, Container } from "@canaveda/ui";
import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";

import { Reveal } from "@/components/motion/reveal";
import { AddToCartForm } from "@/components/store/add-to-cart-form";
import { ProductReviews } from "@/components/store/product-reviews";
import { WovenPlaceholder } from "@/components/store/woven-placeholder";
import { getSession } from "@/lib/auth";
import { getSiteUrl } from "@/lib/site";
import { getStoreProduct } from "@/lib/storefront";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = await getStoreProduct(slug);

  if (!product) {
    return { title: "Product not found" };
  }

  return {
    title: product.seoTitle || product.name,
    description:
      product.seoDescription ||
      product.subtitle ||
      `A natural-fibre product from CANAVEDA: ${product.name}.`,
    alternates: { canonical: `/shop/${product.slug}` },
    openGraph: product.imageUrl
      ? {
          images: [
            { url: new URL(product.imageUrl, getSiteUrl()).toString(), alt: product.imageAlt },
          ],
        }
      : undefined,
  };
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [product, session] = await Promise.all([getStoreProduct(slug), getSession()]);

  if (!product) {
    notFound();
  }

  const site = getSiteUrl();
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description || product.subtitle || undefined,
    image: product.images.map((image) => new URL(image.url, site).toString()),
    sku: product.variants[0]?.sku,
    brand: { "@type": "Brand", name: "CANAVEDA" },
    offers: product.variants.map((variant) => ({
      "@type": "Offer",
      url: new URL(`/shop/${product.slug}`, site).toString(),
      priceCurrency: variant.currency,
      price: (variant.priceMinor / 10 ** getCurrencyExponent(variant.currency)).toFixed(
        getCurrencyExponent(variant.currency),
      ),
      availability:
        variant.available > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
    })),
  };

  const mainImage = product.images[0];

  return (
    <main id="main">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replaceAll("<", "\\u003c") }}
      />
      <Container className="py-8 lg:py-12">
        <Reveal immediate y={6}>
          <Link
            href="/shop"
            aria-label="Back to shop"
            className="inline-flex size-10 items-center justify-center rounded-full border border-border bg-background text-foreground transition-colors hover:bg-surface-muted"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
          </Link>
        </Reveal>

        <div className="mt-6 mx-auto grid w-full max-w-6xl gap-8 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)] lg:items-start lg:gap-12 xl:gap-16">
          <Reveal immediate y={10} className="mx-auto w-full max-w-[34rem] lg:max-w-none">
            <div className="overflow-hidden rounded-2xl border border-border bg-surface-muted">
              {mainImage ? (
                <div className="relative aspect-[4/5]">
                  <Image
                    src={mainImage.url}
                    alt={mainImage.alt}
                    fill
                    priority
                    sizes="(max-width: 1024px) 100vw, 42vw"
                    className="object-cover"
                  />
                </div>
              ) : (
                <div className="aspect-[4/5]">
                  <WovenPlaceholder label={`${product.name} image not available`} />
                </div>
              )}
            </div>

            {product.images.length > 1 ? (
              <div className="mt-3 grid grid-cols-4 gap-3">
                {product.images.slice(0, 4).map((image, index) => (
                  <div
                    key={image.id}
                    className={`relative aspect-square overflow-hidden rounded-xl border bg-surface-muted ${
                      index === 0 ? "border-foreground/25" : "border-border"
                    }`}
                  >
                    <Image
                      src={image.url}
                      alt={image.alt}
                      fill
                      sizes="10vw"
                      className="object-cover"
                    />
                  </div>
                ))}
              </div>
            ) : null}
          </Reveal>

          <Reveal immediate y={10} delay={0.05} className="mx-auto w-full max-w-xl lg:mx-0 lg:py-2">
            <div className="mx-auto max-w-xl lg:mx-0">
              <div className="flex flex-wrap items-center gap-2">
                {product.materials.length > 0 ? (
                  <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-muted-foreground">
                    {product.materials.join(" · ")}
                  </p>
                ) : null}
                {product.categoryName ? (
                  <Badge variant="outline" className="rounded-full px-2.5 py-0.5 text-[11px]">
                    {product.categoryName}
                  </Badge>
                ) : null}
              </div>

              <h1 className="mt-3 font-display text-4xl leading-[0.95] tracking-[-0.03em] sm:text-5xl lg:text-6xl">
                {product.name}
              </h1>

              <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2">
                {product.priceFromMinor !== null && product.currency ? (
                  <p className="text-3xl font-medium text-foreground">
                    {formatMoney({ amount: product.priceFromMinor, currency: product.currency })}
                  </p>
                ) : null}
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <div
                    className="flex items-center gap-0.5"
                    aria-label={`${Math.round(product.reviewSummary.average)} out of 5 stars`}
                  >
                    {[1, 2, 3, 4, 5].map((n) => (
                      <svg
                        key={n}
                        viewBox="0 0 20 20"
                        className={`size-4 ${n <= Math.round(product.reviewSummary.average) ? "fill-accent text-accent" : "fill-transparent text-border-strong"}`}
                        aria-hidden="true"
                      >
                        <path
                          d="M10 2.5l2.47 4.73 5.22.76-3.78 3.68.89 5.2L10 14.42l-4.8 2.45.89-5.2L2.3 7.99l5.23-.76L10 2.5Z"
                          stroke="currentColor"
                          strokeWidth="1.2"
                        />
                      </svg>
                    ))}
                  </div>
                  <span>
                    {product.reviewSummary.count > 0
                      ? `${product.reviewSummary.average.toFixed(1)} (${product.reviewSummary.count})`
                      : "No reviews yet"}
                  </span>
                </div>
              </div>

              {product.subtitle ? (
                <p className="mt-4 max-w-lg text-base leading-relaxed text-muted-foreground">
                  {product.subtitle}
                </p>
              ) : null}

              <div className="mt-6 border-t border-border pt-6">
                <AddToCartForm variants={product.variants} />
              </div>

              {product.description ? (
                <div className="mt-8 border-t border-border pt-6">
                  <h2 className="text-sm font-medium text-foreground">Description</h2>
                  <p className="mt-3 whitespace-pre-line text-sm leading-7 text-muted-foreground sm:text-base">
                    {product.description}
                  </p>
                </div>
              ) : null}

              <div className="mt-8 border-t border-border pt-6">
                <h2 className="text-sm font-medium text-foreground">Details</h2>
                <dl className="mt-4 grid gap-4 text-sm sm:grid-cols-2">
                  {product.materials.length > 0 ? (
                    <div>
                      <dt className="text-muted-foreground">Fibres</dt>
                      <dd className="mt-1 font-medium text-foreground">
                        {product.materials.join(", ")}
                      </dd>
                    </div>
                  ) : null}
                  {product.composition ? (
                    <div>
                      <dt className="text-muted-foreground">Composition</dt>
                      <dd className="mt-1 whitespace-pre-line font-medium text-foreground">
                        {product.composition}
                      </dd>
                    </div>
                  ) : null}
                  {product.careInstructions ? (
                    <div>
                      <dt className="text-muted-foreground">Care</dt>
                      <dd className="mt-1 whitespace-pre-line font-medium text-foreground">
                        {product.careInstructions}
                      </dd>
                    </div>
                  ) : null}
                  {product.countryOfOrigin ? (
                    <div>
                      <dt className="text-muted-foreground">Country of origin</dt>
                      <dd className="mt-1 font-medium text-foreground">
                        {product.countryOfOrigin}
                      </dd>
                    </div>
                  ) : null}
                </dl>
              </div>

              {product.collections.length > 0 ? (
                <p className="mt-8 border-t border-border pt-6 text-sm text-muted-foreground">
                  Part of{" "}
                  {product.collections.map((collection, index) => (
                    <span key={collection.slug}>
                      {index > 0 ? ", " : ""}
                      <Link
                        href={`/collections/${collection.slug}`}
                        className="font-medium text-foreground underline decoration-border-strong underline-offset-4 hover:decoration-current"
                      >
                        {collection.name}
                      </Link>
                    </span>
                  ))}
                </p>
              ) : null}
            </div>
          </Reveal>
        </div>

        <Reveal y={10}>
          <ProductReviews
            productId={product.id}
            productSlug={product.slug}
            reviews={product.reviews}
            summary={product.reviewSummary}
            canReview={Boolean(session?.user)}
          />
        </Reveal>
      </Container>
    </main>
  );
}
