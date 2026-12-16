import { Skeleton, cn } from "@canaveda/ui";

/** Matches ProductCard: bordered card, 4:5 image, fibre line, name, price row. */
export function ProductCardSkeleton() {
  return (
    <article className="h-full">
      <div className="flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-surface">
        <div className="relative aspect-[4/5] overflow-hidden bg-surface-muted">
          <Skeleton className="absolute inset-0 rounded-none" />
          <Skeleton className="absolute top-3 left-3 h-5 w-16 rounded-full bg-surface/80" />
        </div>
        <div className="flex flex-1 flex-col p-4 sm:p-5">
          <Skeleton className="h-3 w-20" />
          <Skeleton className="mt-2 h-6 w-3/4" />
          <div className="mt-auto flex items-end justify-between gap-4 pt-5">
            <Skeleton className="h-4 w-20" />
            <Skeleton className="h-3 w-8" />
          </div>
        </div>
      </div>
    </article>
  );
}

export function ProductGridSkeleton({
  count = 6,
  className,
}: {
  count?: number;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "grid grid-cols-2 gap-x-5 gap-y-10 sm:gap-x-6 sm:gap-y-12 lg:grid-cols-3 lg:gap-x-8",
        className,
      )}
    >
      {Array.from({ length: count }).map((_, index) => (
        <ProductCardSkeleton key={index} />
      ))}
    </div>
  );
}
