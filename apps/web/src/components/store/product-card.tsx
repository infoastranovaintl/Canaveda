import { formatMoney } from "@canaveda/domain";
import Image from "next/image";
import Link from "next/link";

import type { StoreProductCard } from "@/lib/storefront";

import { WovenPlaceholder } from "./woven-placeholder";

export function ProductCard({ product }: { product: StoreProductCard }) {
  const price =
    product.priceFromMinor !== null && product.currency
      ? formatMoney({ amount: product.priceFromMinor, currency: product.currency })
      : "Price on request";

  return (
    <article className="group h-full">
      <Link
        href={`/shop/${product.slug}`}
        className="flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-surface transition-[border-color,box-shadow] duration-300 hover:border-border-strong hover:shadow-soft"
      >
        <div className="relative aspect-[4/5] overflow-hidden bg-surface-muted">
          {product.imageUrl ? (
            <Image
              src={product.imageUrl}
              alt={product.imageAlt}
              fill
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
              className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
            />
          ) : (
            <WovenPlaceholder />
          )}

          {!product.inStock ? (
            <div className="absolute inset-0 bg-background/20" aria-hidden="true" />
          ) : null}

          <div className="absolute inset-x-3 top-3 flex items-start justify-between gap-2">
            <span className="inline-flex rounded-full bg-background/88 px-2.5 py-1 text-[10px] font-medium tracking-[0.06em] text-foreground backdrop-blur-sm">
              {product.categoryName ?? "Natural fibre"}
            </span>
            {!product.inStock ? (
              <span className="inline-flex rounded-full bg-background/88 px-2.5 py-1 text-[10px] font-medium tracking-[0.06em] text-muted-foreground backdrop-blur-sm">
                Sold out
              </span>
            ) : null}
          </div>
        </div>

        <div className="flex flex-1 flex-col p-4 sm:p-5">
          {product.materials.length > 0 ? (
            <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-muted-foreground">
              {product.materials.join(" · ")}
            </p>
          ) : null}

          <h3 className="mt-2 font-display text-[1.35rem] leading-[1.15] tracking-[-0.01em] text-foreground sm:text-[1.5rem]">
            {product.name}
          </h3>

          <div className="mt-auto flex items-end justify-between gap-4 pt-5">
            <p className="text-sm font-medium text-foreground sm:text-[15px]">{price}</p>
            <span className="text-[11px] tracking-[0.04em] text-muted-foreground transition-colors duration-200 group-hover:text-foreground">
              View
            </span>
          </div>
        </div>
      </Link>
    </article>
  );
}
