import { Container, Skeleton } from "@canaveda/ui";

import { ProductGridSkeleton } from "@/components/store/product-card-skeleton";

import { SkeletonCard, SkeletonField, SkeletonFrame, SkeletonPill } from "./primitives";

/* -------------------------------------------------------------------------- */
/* Home                                                                       */
/* -------------------------------------------------------------------------- */

function HeroSkeleton() {
  return (
    <section className="relative h-[calc(100svh-6.5rem)] min-h-[34rem] overflow-hidden bg-background sm:h-[calc(100svh-4rem)]">
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
        <div className="size-[min(74vh,36rem)] rounded-full bg-surface-muted/75" />
      </div>
      <Container className="relative flex h-full flex-col justify-between pt-5 pb-5 sm:pt-8 sm:pb-9 lg:pt-10 lg:pb-10">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0 max-w-[66%] sm:max-w-[58%] lg:max-w-[48%]">
            <Skeleton className="h-6 w-36 sm:h-7 sm:w-44" />
            <Skeleton className="mt-2 h-14 w-56 sm:h-20 sm:w-72 lg:h-24 lg:w-80" />
          </div>
          <div className="flex shrink-0 items-center gap-3">
            <Skeleton className="h-1.5 w-6 rounded-full" />
            {Array.from({ length: 5 }).map((_, index) => (
              <Skeleton key={index} className="size-1.5 rounded-full" />
            ))}
            <Skeleton className="ml-1 hidden h-3 w-10 sm:block" />
          </div>
        </div>
        <div className="ml-auto flex max-w-[24rem] flex-col items-end gap-5 sm:max-w-md lg:max-w-lg">
          <div className="w-full space-y-2">
            <Skeleton className="ml-auto h-5 w-full" />
            <Skeleton className="ml-auto h-5 w-4/5" />
          </div>
          <Skeleton className="h-12 w-40 rounded-full" />
        </div>
      </Container>
    </section>
  );
}

function ProductExpandSkeleton() {
  return (
    <section className="overflow-hidden py-16 sm:py-20 lg:py-28">
      <Container>
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div className="space-y-2">
            <Skeleton className="h-10 w-56 sm:h-12 sm:w-72 lg:h-14 lg:w-80" />
            <Skeleton className="h-10 w-44 sm:h-12 sm:w-60 lg:h-14 lg:w-72" />
          </div>
          <Skeleton className="h-11 w-44 rounded-full" />
        </div>
        <div className="mt-12 flex h-[22rem] gap-3 overflow-hidden sm:mt-14 sm:h-[28rem] lg:h-[32rem]">
          <div className="hidden w-[9%] shrink-0 rounded-2xl bg-surface-muted sm:block" />
          <div className="hidden w-[9%] shrink-0 rounded-2xl bg-surface-muted md:block" />
          <div className="w-[16%] shrink-0 rounded-2xl bg-surface-muted sm:w-[9%]" />
          <div className="relative min-w-0 flex-1 overflow-hidden rounded-2xl bg-surface-muted">
            <div className="absolute inset-x-4 bottom-4 space-y-2">
              <Skeleton className="h-3 w-16 bg-background/50" />
              <Skeleton className="h-7 w-48 max-w-[70%] bg-background/50" />
            </div>
          </div>
          <div className="w-[16%] shrink-0 rounded-2xl bg-surface-muted sm:w-[9%]" />
          <div className="hidden w-[9%] shrink-0 rounded-2xl bg-surface-muted md:block" />
          <div className="hidden w-[9%] shrink-0 rounded-2xl bg-surface-muted sm:block" />
        </div>
      </Container>
    </section>
  );
}

function MaterialSectionSkeleton() {
  return (
    <section className="flex h-[100svh] flex-col overflow-hidden pt-[6.5rem] pb-16 sm:pt-20 sm:pb-20 lg:pt-24">
      <Container className="flex min-h-0 flex-1 flex-col gap-5 lg:grid lg:grid-cols-[0.68fr_1.32fr] lg:gap-12">
        <div className="flex shrink-0 flex-col justify-center">
          <Skeleton className="h-10 w-56 sm:h-12 sm:w-72" />
          <Skeleton className="mt-2 h-10 w-40 sm:h-12 sm:w-56" />
          <div className="mt-4 hidden space-y-2 sm:block">
            <Skeleton className="h-4 w-full max-w-md" />
            <Skeleton className="h-4 w-3/4 max-w-sm" />
          </div>
          <Skeleton className="mt-4 h-10 w-40 rounded-full lg:mt-8" />
        </div>
        <div className="grid min-h-0 flex-1 grid-cols-2 grid-rows-3 gap-3 sm:grid-cols-3 sm:grid-rows-2 lg:h-full lg:gap-4">
          {Array.from({ length: 6 }).map((_, index) => (
            <div
              key={index}
              className="relative min-h-0 overflow-hidden rounded-2xl border border-border bg-surface-muted"
            >
              <Skeleton className="absolute top-3 left-3 h-5 w-16 rounded-full bg-surface" />
              <div className="absolute inset-x-3 bottom-3 space-y-1.5">
                <Skeleton className="h-5 w-24 bg-surface/80" />
                <Skeleton className="h-3 w-16 bg-surface/70" />
              </div>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}

function CollectionShowcaseSkeleton() {
  return (
    <section className="py-14 lg:py-20">
      <Container>
        <div className="flex flex-wrap items-end justify-between gap-8">
          <div className="max-w-2xl space-y-2">
            <Skeleton className="h-10 w-64 sm:h-12 sm:w-80" />
            <Skeleton className="h-10 w-48 sm:h-12 sm:w-64" />
          </div>
          <Skeleton className="h-11 w-44 rounded-full" />
        </div>
        <div className="mt-10 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, index) => (
            <div
              key={index}
              className="flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-surface"
            >
              <div className="aspect-[16/10] bg-surface-muted" />
              <div className="flex flex-1 flex-col p-5">
                <div className="flex items-start justify-between gap-4">
                  <Skeleton className="h-7 w-40" />
                  <Skeleton className="h-6 w-16 rounded-full" />
                </div>
                <Skeleton className="mt-3 h-4 w-full" />
                <Skeleton className="mt-2 h-4 w-4/5" />
                <Skeleton className="mt-5 h-4 w-28" />
              </div>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}

function DirectionSkeleton() {
  return (
    <section className="py-14 lg:py-20">
      <Container>
        <div className="feature-panel rounded-3xl px-6 py-14 sm:px-10 lg:px-16 lg:py-20">
          <div className="grid gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:gap-16">
            <div>
              <Skeleton className="h-4 w-28 bg-panel-foreground/15" />
              <Skeleton className="mt-5 h-10 w-full max-w-2xl bg-panel-foreground/15 sm:h-12" />
              <Skeleton className="mt-3 h-10 w-3/4 max-w-xl bg-panel-foreground/15 sm:h-12" />
              <div className="mt-6 space-y-2">
                <Skeleton className="h-4 w-full max-w-xl bg-panel-foreground/15" />
                <Skeleton className="h-4 w-4/5 max-w-lg bg-panel-foreground/15" />
              </div>
            </div>
            <div className="self-end">
              <div className="grid gap-6 border-t border-panel-foreground/20 pt-6">
                {Array.from({ length: 2 }).map((_, index) => (
                  <div key={index}>
                    <Skeleton className="h-4 w-32 bg-panel-foreground/15" />
                    <Skeleton className="mt-2 h-3.5 w-full bg-panel-foreground/15" />
                    <Skeleton className="mt-1.5 h-3.5 w-4/5 bg-panel-foreground/15" />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}

export function HomeSkeleton() {
  return (
    <SkeletonFrame label="Loading CANAVEDA home page">
      <main id="main">
        <HeroSkeleton />
        <ProductExpandSkeleton />
        <MaterialSectionSkeleton />
        <CollectionShowcaseSkeleton />
        <DirectionSkeleton />
      </main>
    </SkeletonFrame>
  );
}

/* -------------------------------------------------------------------------- */
/* Shop                                                                       */
/* -------------------------------------------------------------------------- */

export function ShopSkeleton() {
  return (
    <SkeletonFrame label="Loading shop">
      <main id="main">
        <Container className="py-14 lg:py-20">
          <div className="lg:grid lg:grid-cols-[240px_minmax(0,1fr)] lg:gap-10 xl:gap-14">
            <aside className="hidden lg:block lg:self-start">
              <div className="rounded-2xl border border-border bg-surface p-5">
                <Skeleton className="h-6 w-20" />
                <div className="mt-5 grid gap-2">
                  <Skeleton className="h-3 w-14" />
                  <Skeleton className="h-11 w-full rounded-full" />
                </div>
                <div className="mt-6">
                  <Skeleton className="h-3 w-16" />
                  <div className="mt-3 grid gap-1.5">
                    {Array.from({ length: 7 }).map((_, index) => (
                      <Skeleton key={index} className="h-9 w-full rounded-lg" />
                    ))}
                  </div>
                </div>
              </div>
            </aside>

            <div className="min-w-0">
              <div className="flex items-center justify-between gap-4">
                <Skeleton className="h-10 w-40 sm:h-12 sm:w-48" />
                <Skeleton className="size-11 rounded-full lg:hidden" />
              </div>
              <div className="mt-3 flex flex-wrap items-end justify-between gap-4">
                <div className="w-full max-w-xl space-y-2">
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-3/4" />
                </div>
                <Skeleton className="h-4 w-20" />
              </div>
              <ProductGridSkeleton count={9} className="mt-8" />
            </div>
          </div>
        </Container>
      </main>
    </SkeletonFrame>
  );
}

export function ProductDetailSkeleton() {
  return (
    <SkeletonFrame label="Loading product">
      <main id="main">
        <Container className="py-8 lg:py-12">
          <Skeleton className="size-10 rounded-full" />
          <div className="mx-auto mt-6 grid w-full max-w-6xl gap-8 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)] lg:items-start lg:gap-12 xl:gap-16">
            <div className="mx-auto w-full max-w-[34rem] lg:max-w-none">
              <div className="aspect-[4/5] overflow-hidden rounded-2xl border border-border bg-surface-muted" />
              <div className="mt-3 grid grid-cols-4 gap-3">
                {Array.from({ length: 4 }).map((_, index) => (
                  <Skeleton key={index} className="aspect-square rounded-xl" />
                ))}
              </div>
            </div>

            <div className="mx-auto w-full max-w-xl lg:mx-0 lg:py-2">
              <div className="flex items-center gap-2">
                <Skeleton className="h-3 w-16" />
                <Skeleton className="h-5 w-20 rounded-full" />
              </div>
              <Skeleton className="mt-3 h-11 w-4/5 sm:h-14" />
              <div className="mt-4 flex flex-wrap items-center gap-4">
                <Skeleton className="h-9 w-40" />
                <Skeleton className="h-4 w-28" />
              </div>
              <Skeleton className="mt-4 h-4 w-full" />
              <Skeleton className="mt-2 h-4 w-3/4" />

              <div className="mt-6 border-t border-border pt-6">
                <div className="flex items-center justify-between gap-3">
                  <Skeleton className="h-4 w-16" />
                  <Skeleton className="h-4 w-20" />
                </div>
                <Skeleton className="mt-2 h-11 w-36 rounded-xl" />
                <Skeleton className="mt-5 h-12 w-full rounded-xl" />
                <Skeleton className="mt-3 h-12 w-full rounded-full" />
                <Skeleton className="mt-3 h-3 w-60 max-w-full" />
              </div>

              <div className="mt-8 border-t border-border pt-6">
                <Skeleton className="h-4 w-24" />
                <div className="mt-3 space-y-2">
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-2/3" />
                </div>
              </div>

              <div className="mt-8 border-t border-border pt-6">
                <Skeleton className="h-4 w-16" />
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  {Array.from({ length: 4 }).map((_, index) => (
                    <div key={index} className="space-y-2">
                      <Skeleton className="h-3.5 w-16" />
                      <Skeleton className="h-4 w-28" />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="mt-12 border-t border-border pt-10">
            <Skeleton className="h-8 w-32" />
            <div className="mt-3 flex items-center gap-3">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-4 w-32" />
            </div>
            <div className="mt-8 grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,24rem)]">
              <div className="space-y-6">
                {Array.from({ length: 2 }).map((_, index) => (
                  <div key={index} className="border-b border-border pb-6 last:border-b-0">
                    <div className="flex items-center justify-between gap-3">
                      <Skeleton className="h-4 w-24" />
                      <Skeleton className="h-3 w-20" />
                    </div>
                    <Skeleton className="mt-2 h-4 w-44" />
                    <Skeleton className="mt-2 h-4 w-full" />
                    <Skeleton className="mt-1.5 h-4 w-4/5" />
                    <Skeleton className="mt-3 h-3 w-24" />
                  </div>
                ))}
              </div>
              <div className="rounded-2xl border border-border bg-surface p-5 sm:p-6">
                <Skeleton className="h-5 w-32" />
                <Skeleton className="mt-1.5 h-3.5 w-56 max-w-full" />
                <div className="mt-5 space-y-4">
                  <div className="space-y-2">
                    <Skeleton className="h-4 w-14" />
                    <Skeleton className="h-6 w-36" />
                  </div>
                  <SkeletonField labelWidth="w-28" />
                  <div className="grid gap-2">
                    <Skeleton className="h-3.5 w-14" />
                    <Skeleton className="h-24 w-full rounded-xl" />
                  </div>
                  <Skeleton className="h-11 w-full rounded-full" />
                </div>
              </div>
            </div>
          </div>
        </Container>
      </main>
    </SkeletonFrame>
  );
}

/* -------------------------------------------------------------------------- */
/* Collections + materials                                                    */
/* -------------------------------------------------------------------------- */

export function CollectionsSkeleton() {
  return (
    <SkeletonFrame label="Loading collections">
      <main id="main">
        <Container className="py-14 lg:py-20">
          <Skeleton className="mt-3 h-10 w-56 sm:h-12 sm:w-64" />
          <div className="mt-4 max-w-xl space-y-2">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-2/3" />
          </div>
          <div className="mt-12 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, index) => (
              <div key={index}>
                <div className="aspect-[16/10] overflow-hidden rounded-2xl bg-surface-muted" />
                <div className="mt-4 flex items-center gap-3">
                  <Skeleton className="h-7 w-40" />
                  <Skeleton className="h-5 w-9 rounded-full" />
                </div>
                <Skeleton className="mt-3 h-4 w-full" />
                <Skeleton className="mt-2 h-4 w-3/4" />
              </div>
            ))}
          </div>
        </Container>
      </main>
    </SkeletonFrame>
  );
}

export function CollectionDetailSkeleton({ label = "Loading collection" }: { label?: string }) {
  return (
    <SkeletonFrame label={label}>
      <main id="main">
        <Container className="py-10 lg:py-16">
          <Skeleton className="size-10 rounded-full" />
          <div className="mt-8 aspect-[16/8] overflow-hidden rounded-2xl bg-surface-muted" />
          <div className="mt-10">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <Skeleton className="h-9 w-56" />
              <Skeleton className="h-11 w-full max-w-sm rounded-full" />
            </div>
            <ProductGridSkeleton count={9} className="mt-8" />
          </div>
        </Container>
      </main>
    </SkeletonFrame>
  );
}

export function MaterialsSkeleton() {
  return (
    <SkeletonFrame label="Loading materials">
      <main id="main" className="overflow-x-clip">
        <section className="relative overflow-hidden border-b border-border/80">
          <Container className="relative py-12 sm:py-16 lg:py-20">
            <div className="grid gap-10 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:items-end lg:gap-16">
              <div>
                <div className="flex items-center gap-3">
                  <span className="h-px w-8 bg-foreground/40" />
                  <Skeleton className="h-3 w-32" />
                </div>
                <div className="mt-5 space-y-2">
                  <Skeleton className="h-12 w-full max-w-3xl sm:h-16 lg:h-20" />
                  <Skeleton className="h-12 w-4/5 max-w-2xl sm:h-16 lg:h-20" />
                </div>
              </div>
              <div className="lg:pb-1">
                <div className="max-w-md space-y-2">
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-2/3" />
                </div>
                <div className="mt-7 flex flex-wrap items-end gap-x-10 gap-y-5 border-t border-border pt-6">
                  {Array.from({ length: 3 }).map((_, index) => (
                    <div key={index} className="space-y-2">
                      <Skeleton className="h-3 w-16" />
                      <Skeleton className="h-7 w-20" />
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-10 border-t border-border sm:mt-12 lg:mt-16">
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6">
                {Array.from({ length: 6 }).map((_, index) => (
                  <div
                    key={index}
                    className="flex flex-col gap-4 border-b border-border py-4 sm:py-5 lg:border-r lg:border-b-0 lg:px-5 lg:first:pl-0 lg:last:border-r-0 lg:last:pr-0"
                  >
                    <Skeleton className="h-3 w-6" />
                    <div className="space-y-2">
                      <Skeleton className="h-7 w-20" />
                      <Skeleton className="h-3 w-24" />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </Container>
        </section>

        <section className="py-12 sm:py-16 lg:py-20">
          <Container className="grid gap-10">
            {Array.from({ length: 2 }).map((_, index) => (
              <div
                key={index}
                className="grid gap-8 border-b border-border pb-10 last:border-b-0 lg:grid-cols-2 lg:items-center lg:gap-14"
              >
                <div
                  className={`aspect-[4/3] overflow-hidden rounded-2xl bg-surface-muted ${index % 2 === 1 ? "lg:order-2" : ""}`}
                />
                <div className="space-y-4">
                  <Skeleton className="h-3 w-24" />
                  <Skeleton className="h-10 w-56 sm:h-12" />
                  <div className="space-y-2">
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-3/4" />
                  </div>
                  <div className="grid grid-cols-2 gap-4 pt-2">
                    {Array.from({ length: 2 }).map((__, row) => (
                      <div key={row} className="space-y-2">
                        <Skeleton className="h-3 w-14" />
                        <Skeleton className="h-4 w-24" />
                      </div>
                    ))}
                  </div>
                  <Skeleton className="h-11 w-40 rounded-full" />
                </div>
              </div>
            ))}
          </Container>
        </section>

        <section className="py-8 sm:py-12 lg:py-16">
          <Container>
            <div className="feature-panel rounded-3xl px-6 py-10 sm:px-10 lg:px-14 lg:py-14">
              <div className="grid gap-8 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)] lg:items-end lg:gap-12">
                <div>
                  <Skeleton className="h-3 w-28 bg-panel-foreground/15" />
                  <Skeleton className="mt-4 h-10 w-full max-w-2xl bg-panel-foreground/15 sm:h-12" />
                  <Skeleton className="mt-2 h-10 w-3/4 max-w-xl bg-panel-foreground/15 sm:h-12" />
                </div>
                <div className="flex flex-col gap-5 lg:items-end">
                  <div className="w-full max-w-sm space-y-2">
                    <Skeleton className="h-4 w-full bg-panel-foreground/15" />
                    <Skeleton className="h-4 w-4/5 bg-panel-foreground/15" />
                  </div>
                  <div className="flex flex-wrap gap-3">
                    <SkeletonPill className="h-12 w-40 bg-panel-foreground/15" />
                    <SkeletonPill className="h-12 w-28 bg-panel-foreground/15" />
                  </div>
                </div>
              </div>
            </div>
            <div className="mt-5 space-y-2 sm:mt-6">
              <Skeleton className="h-3 w-full max-w-3xl" />
              <Skeleton className="h-3 w-2/3 max-w-2xl" />
            </div>
          </Container>
        </section>
      </main>
    </SkeletonFrame>
  );
}

/* -------------------------------------------------------------------------- */
/* About, legal and content pages                                             */
/* -------------------------------------------------------------------------- */

export function AboutSkeleton() {
  return (
    <SkeletonFrame label="Loading about page">
      <main id="main">
        <Container className="py-14 lg:py-24">
          <div className="max-w-3xl">
            <Skeleton className="mt-3 h-12 w-full max-w-xl sm:h-14" />
            <Skeleton className="mt-2 h-12 w-2/3 max-w-md sm:h-14" />
            <div className="mt-8 space-y-2">
              <Skeleton className="h-5 w-full" />
              <Skeleton className="h-5 w-full" />
              <Skeleton className="h-5 w-4/5" />
            </div>
          </div>

          <div className="mt-16 grid gap-10 border-t border-border pt-10 md:grid-cols-3">
            {Array.from({ length: 3 }).map((_, index) => (
              <div key={index}>
                <Skeleton className="h-7 w-40" />
                <div className="mt-3 space-y-2">
                  <Skeleton className="h-3.5 w-full" />
                  <Skeleton className="h-3.5 w-full" />
                  <Skeleton className="h-3.5 w-full" />
                  <Skeleton className="h-3.5 w-2/3" />
                </div>
              </div>
            ))}
          </div>

          <div className="feature-panel mt-14 rounded-3xl px-6 py-12 sm:px-10 lg:px-14">
            <Skeleton className="h-10 w-full max-w-2xl bg-panel-foreground/15 sm:h-12" />
            <Skeleton className="mt-2 h-10 w-2/3 max-w-xl bg-panel-foreground/15 sm:h-12" />
            <div className="mt-7 flex flex-wrap gap-3">
              <SkeletonPill className="h-11 w-44 bg-panel-foreground/15" />
              <SkeletonPill className="h-11 w-36 bg-panel-foreground/15" />
            </div>
          </div>
        </Container>
      </main>
    </SkeletonFrame>
  );
}

export function LegalPageSkeleton({ label = "Loading page" }: { label?: string }) {
  return (
    <SkeletonFrame label={label}>
      <main id="main">
        <Container className="py-14 lg:py-20">
          <div className="max-w-3xl">
            <Skeleton className="h-3 w-14" />
            <Skeleton className="mt-3 h-10 w-64 sm:h-12 sm:w-80" />
            <Skeleton className="mt-4 h-4 w-44" />
            <div className="mt-6 space-y-2">
              <Skeleton className="h-5 w-full" />
              <Skeleton className="h-5 w-full" />
              <Skeleton className="h-5 w-3/4" />
            </div>
          </div>

          <div className="mt-12 grid gap-10 border-t border-border pt-10 lg:grid-cols-[210px_minmax(0,1fr)] lg:gap-16">
            <aside className="hidden lg:block">
              <Skeleton className="h-3 w-24" />
              <div className="mt-4 grid gap-2">
                {Array.from({ length: 10 }).map((_, index) => (
                  <Skeleton key={index} className="h-4 w-32" />
                ))}
              </div>
            </aside>

            <div className="max-w-3xl">
              <Skeleton className="h-12 w-full rounded-2xl lg:hidden" />
              <div className="mt-8 grid gap-10 lg:mt-0">
                {Array.from({ length: 3 }).map((_, index) => (
                  <div key={index}>
                    <Skeleton className="h-7 w-52 max-w-full" />
                    <div className="mt-3 space-y-2">
                      <Skeleton className="h-4 w-full" />
                      <Skeleton className="h-4 w-full" />
                      <Skeleton className="h-4 w-4/5" />
                    </div>
                    {index < 2 ? (
                      <div className="mt-4 grid gap-2.5">
                        {Array.from({ length: 4 }).map((__, row) => (
                          <div key={row} className="flex gap-3">
                            <Skeleton className="mt-2 size-1.5 shrink-0 rounded-full" />
                            <Skeleton className="h-4 w-full" />
                          </div>
                        ))}
                      </div>
                    ) : null}
                  </div>
                ))}
              </div>

              <div className="mt-12 rounded-2xl border border-border bg-surface px-5 py-5 sm:px-6">
                <Skeleton className="h-7 w-44" />
                <div className="mt-3 space-y-2">
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-2/3" />
                </div>
              </div>
            </div>
          </div>
        </Container>
      </main>
    </SkeletonFrame>
  );
}

export function ContentPageSkeleton() {
  return (
    <SkeletonFrame label="Loading page">
      <main id="main">
        <div className="mx-auto w-full max-w-3xl px-6 py-14 lg:px-10 lg:py-20">
          <Skeleton className="mt-3 h-10 w-2/3 sm:h-12" />
          <div className="mt-5 space-y-2">
            <Skeleton className="h-5 w-full" />
            <Skeleton className="h-5 w-3/4" />
          </div>
          <div className="mt-10 border-t border-border pt-8">
            <div className="grid gap-5">
              <div className="space-y-3">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-2/3" />
              </div>
              <Skeleton className="mt-4 h-7 w-52" />
              <div className="space-y-3">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-1/2" />
              </div>
              <Skeleton className="mt-4 h-7 w-40" />
              <div className="space-y-3">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-4/5" />
              </div>
            </div>
          </div>
        </div>
      </main>
    </SkeletonFrame>
  );
}

/* -------------------------------------------------------------------------- */
/* Cart and checkout                                                          */
/* -------------------------------------------------------------------------- */

export function CartSkeleton() {
  return (
    <SkeletonFrame label="Loading your cart">
      <main id="main">
        <Container className="py-14 lg:py-20">
          <Skeleton className="mt-3 h-10 w-44 sm:h-12 sm:w-52" />
          <div className="mt-10 grid gap-10 lg:grid-cols-[1.35fr_0.65fr] lg:items-start">
            <div>
              <div className="divide-y divide-border border-y border-border">
                {Array.from({ length: 2 }).map((_, index) => (
                  <div
                    key={index}
                    className="grid gap-5 py-6 sm:grid-cols-[7rem_1fr_auto] sm:items-start"
                  >
                    <Skeleton className="aspect-square w-28 rounded-xl" />
                    <div className="min-w-0">
                      <Skeleton className="h-7 w-52 max-w-full" />
                      <Skeleton className="mt-2 h-4 w-24" />
                      <Skeleton className="mt-3 h-4 w-32" />
                      <Skeleton className="mt-4 h-10 w-32 rounded-full" />
                    </div>
                    <Skeleton className="h-5 w-20" />
                  </div>
                ))}
              </div>
              <SkeletonPill className="mt-4 h-11 w-44" />
            </div>

            <SkeletonCard className="rounded-2xl p-6 lg:sticky lg:top-24">
              <Skeleton className="h-7 w-32" />
              <div className="mt-4 grid gap-2 border-y border-border py-4">
                {Array.from({ length: 3 }).map((_, index) => (
                  <div key={index} className="flex justify-between gap-4 py-1">
                    <Skeleton className="h-4 w-20" />
                    <Skeleton className="h-4 w-24" />
                  </div>
                ))}
                <div className="mt-2 flex justify-between gap-4 border-t border-border pt-4">
                  <Skeleton className="h-5 w-14" />
                  <Skeleton className="h-5 w-28" />
                </div>
              </div>
              <Skeleton className="mt-5 h-12 w-full rounded-full" />
              <Skeleton className="mt-4 h-3 w-full" />
              <Skeleton className="mt-1.5 h-3 w-3/4" />
            </SkeletonCard>
          </div>
        </Container>
      </main>
    </SkeletonFrame>
  );
}

export function CheckoutSkeleton() {
  return (
    <SkeletonFrame label="Loading checkout">
      <main id="main">
        <Container className="py-14 lg:py-20">
          <Skeleton className="mt-3 h-10 w-64 sm:h-12 sm:w-80" />
          <div className="mt-10 grid gap-8 lg:grid-cols-[1.2fr_0.8fr] lg:items-start">
            <div className="grid gap-6">
              <SkeletonCard>
                <div className="p-6">
                  <Skeleton className="h-7 w-44" />
                </div>
                <div className="grid gap-3 p-6 pt-0">
                  {Array.from({ length: 2 }).map((_, index) => (
                    <div key={index} className="flex gap-3 rounded-xl border border-border p-4">
                      <Skeleton className="mt-0.5 size-4 rounded-full" />
                      <div className="flex-1 space-y-2">
                        <Skeleton className="h-4 w-24" />
                        <Skeleton className="h-4 w-full" />
                      </div>
                    </div>
                  ))}
                </div>
              </SkeletonCard>

              <SkeletonCard>
                <div className="p-6">
                  <Skeleton className="h-7 w-28" />
                </div>
                <div className="grid gap-3 p-6 pt-0">
                  <Skeleton className="h-4 w-36" />
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-3/4" />
                </div>
              </SkeletonCard>

              <SkeletonCard>
                <div className="p-6">
                  <Skeleton className="h-7 w-32" />
                </div>
                <div className="grid gap-2 p-6 pt-0">
                  <Skeleton className="h-4 w-28" />
                  <Skeleton className="h-24 w-full rounded-xl" />
                </div>
              </SkeletonCard>
            </div>

            <SkeletonCard className="rounded-2xl lg:sticky lg:top-24">
              <div className="p-6">
                <Skeleton className="h-7 w-32" />
              </div>
              <div className="grid gap-4 p-6 pt-0">
                <ul className="grid gap-3 border-b border-border pb-4">
                  {Array.from({ length: 2 }).map((_, index) => (
                    <li key={index} className="flex justify-between gap-4">
                      <div className="space-y-1.5">
                        <Skeleton className="h-4 w-36" />
                        <Skeleton className="h-3 w-20" />
                      </div>
                      <Skeleton className="h-4 w-20" />
                    </li>
                  ))}
                </ul>
                <div className="grid gap-2">
                  {Array.from({ length: 3 }).map((_, index) => (
                    <div key={index} className="flex justify-between gap-4">
                      <Skeleton className="h-4 w-20" />
                      <Skeleton className="h-4 w-24" />
                    </div>
                  ))}
                  <div className="mt-2 flex justify-between gap-4 border-t border-border pt-3">
                    <Skeleton className="h-5 w-14" />
                    <Skeleton className="h-5 w-28" />
                  </div>
                </div>
                <Skeleton className="h-12 w-full rounded-full" />
                <div className="space-y-1.5">
                  <Skeleton className="h-3 w-full" />
                  <Skeleton className="h-3 w-2/3" />
                </div>
              </div>
            </SkeletonCard>
          </div>
        </Container>
      </main>
    </SkeletonFrame>
  );
}

/* -------------------------------------------------------------------------- */
/* Auth                                                                       */
/* -------------------------------------------------------------------------- */

export function AuthFormSkeleton({ fields = 2 }: { fields?: number }) {
  return (
    <SkeletonFrame label="Loading account form" className="mx-auto max-w-[28rem]">
      <div className="text-center">
        <Skeleton className="mx-auto mt-3 h-10 w-56 max-w-full" />
        <Skeleton className="mx-auto mt-3 h-4 w-64 max-w-full" />
      </div>
      <div className="mt-8 rounded-3xl border border-border bg-surface p-6 shadow-soft sm:p-7">
        <div className="grid gap-4">
          {Array.from({ length: fields }).map((_, index) => (
            <SkeletonField key={index} labelWidth="w-14" />
          ))}
          <Skeleton className="mt-1 h-11 w-full rounded-full" />
        </div>
      </div>
      <Skeleton className="mx-auto mt-6 h-4 w-56 max-w-full" />
    </SkeletonFrame>
  );
}
