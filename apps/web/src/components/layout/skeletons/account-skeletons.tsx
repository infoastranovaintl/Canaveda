import { Container, Skeleton } from "@canaveda/ui";

import {
  SkeletonCard,
  SkeletonField,
  SkeletonFrame,
  SkeletonIcon,
  SkeletonPill,
} from "./primitives";

function AccountHeaderSkeleton({
  eyebrow = "Account",
  title = "w-40",
  description = true,
  action = true,
}: {
  eyebrow?: string;
  title?: string;
  description?: boolean;
  action?: boolean;
}) {
  return (
    <header className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0 flex-1">
        <Skeleton className="h-3 w-24" />
        <Skeleton className={`mt-2 h-10 sm:h-12 ${title}`} />
        {description ? (
          <div className="mt-3 max-w-2xl space-y-2">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-2/3" />
          </div>
        ) : null}
      </div>
      {action ? <SkeletonPill className="h-11 w-40" /> : null}
      <span className="sr-only">{eyebrow}</span>
    </header>
  );
}

export function AccountOverviewSkeleton() {
  return (
    <SkeletonFrame label="Loading your account">
      <main id="main">
        <Container className="py-8 lg:py-12">
          <header className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div className="min-w-0 flex-1">
              <Skeleton className="h-3 w-32" />
              <Skeleton className="mt-2 h-10 w-64 max-w-full sm:h-12 sm:w-80" />
              <div className="mt-3 max-w-2xl space-y-2">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-2/3" />
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <SkeletonPill className="h-11 w-44" />
              <SkeletonPill className="h-11 w-28" />
            </div>
          </header>

          <section className="feature-panel mt-8 rounded-3xl p-6 sm:p-8">
            <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
              <div className="flex items-center gap-4">
                <Skeleton className="size-16 shrink-0 rounded-2xl bg-panel-foreground/15" />
                <div className="min-w-0 space-y-2">
                  <Skeleton className="h-3 w-28 bg-panel-foreground/15" />
                  <Skeleton className="h-8 w-44 max-w-full bg-panel-foreground/15" />
                  <Skeleton className="h-4 w-52 max-w-full bg-panel-foreground/15" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-x-8 gap-y-3 sm:gap-x-12">
                {Array.from({ length: 2 }).map((_, index) => (
                  <div key={index} className="space-y-2">
                    <Skeleton className="h-3 w-24 bg-panel-foreground/15" />
                    <Skeleton className="h-4 w-28 bg-panel-foreground/15" />
                  </div>
                ))}
              </div>
            </div>
          </section>

          <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {Array.from({ length: 4 }).map((_, index) => (
              <div key={index} className="rounded-2xl border border-border bg-surface p-5">
                <div className="flex items-start justify-between gap-4">
                  <Skeleton className="h-4 w-24" />
                  <SkeletonIcon />
                </div>
                <Skeleton className="mt-4 h-9 w-24" />
                <Skeleton className="mt-2.5 h-3 w-32 max-w-full" />
              </div>
            ))}
          </div>

          <div className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)] xl:items-start">
            <div className="grid gap-6">
              <SkeletonCard className="overflow-hidden rounded-2xl">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border p-5 sm:p-6">
                  <div>
                    <Skeleton className="h-7 w-40" />
                    <Skeleton className="mt-2 h-4 w-72 max-w-full" />
                  </div>
                  <SkeletonPill className="h-9 w-24" />
                </div>
                <ul className="divide-y divide-border">
                  {Array.from({ length: 3 }).map((_, index) => (
                    <li
                      key={index}
                      className="flex flex-wrap items-center justify-between gap-4 p-5 sm:px-6"
                    >
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <Skeleton className="h-4 w-28" />
                          <Skeleton className="h-5 w-16 rounded-full" />
                          <Skeleton className="h-5 w-24 rounded-full" />
                        </div>
                        <Skeleton className="mt-2 h-4 w-40" />
                      </div>
                      <div className="flex items-center gap-4">
                        <Skeleton className="h-4 w-20" />
                        <Skeleton className="size-4 rounded" />
                      </div>
                    </li>
                  ))}
                </ul>
              </SkeletonCard>
            </div>

            <div className="grid gap-6">
              <SkeletonCard className="rounded-2xl">
                <div className="flex items-center justify-between gap-3 border-b border-border p-5">
                  <div className="flex items-center gap-3">
                    <SkeletonIcon />
                    <Skeleton className="h-6 w-36" />
                  </div>
                  <Skeleton className="h-5 w-20 rounded-full" />
                </div>
                <div className="p-5">
                  <Skeleton className="h-4 w-24" />
                  <div className="mt-3 space-y-2">
                    <Skeleton className="h-4 w-40" />
                    <Skeleton className="h-4 w-48 max-w-full" />
                    <Skeleton className="h-4 w-36" />
                  </div>
                  <SkeletonPill className="mt-4 h-9 w-36" />
                </div>
              </SkeletonCard>

              <SkeletonCard className="rounded-2xl p-5">
                <Skeleton className="h-6 w-52 max-w-full" />
                <div className="mt-3 space-y-2">
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-3/4" />
                </div>
                <div className="mt-4 flex flex-wrap gap-2">
                  <SkeletonPill className="h-9 w-20" />
                  <SkeletonPill className="h-9 w-20" />
                </div>
              </SkeletonCard>
            </div>
          </div>
        </Container>
      </main>
    </SkeletonFrame>
  );
}

export function AccountOrdersSkeleton() {
  return (
    <SkeletonFrame label="Loading your orders">
      <main id="main">
        <Container className="py-8 lg:py-12">
          <AccountHeaderSkeleton title="w-36" />
          <Skeleton className="mt-5 h-3 w-32" />
          <div className="mt-6 flex flex-wrap items-center gap-2 rounded-2xl border border-border bg-surface p-2">
            {Array.from({ length: 4 }).map((_, index) => (
              <Skeleton key={index} className="h-9 w-24 rounded-full" />
            ))}
          </div>
          <ul className="mt-4 grid gap-3">
            {Array.from({ length: 4 }).map((_, index) => (
              <li key={index} className="rounded-2xl border border-border bg-surface p-4 sm:p-5">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex min-w-0 items-start gap-4">
                    <Skeleton className="size-11 shrink-0 rounded-xl" />
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <Skeleton className="h-4 w-32" />
                        <Skeleton className="h-5 w-16 rounded-full" />
                        <Skeleton className="h-5 w-24 rounded-full" />
                      </div>
                      <Skeleton className="mt-2 h-4 w-40" />
                    </div>
                  </div>
                  <div className="flex items-center justify-between gap-4 sm:justify-end">
                    <Skeleton className="h-4 w-20" />
                    <SkeletonPill className="h-8 w-24" />
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </Container>
      </main>
    </SkeletonFrame>
  );
}

export function AccountOrderDetailSkeleton() {
  return (
    <SkeletonFrame label="Loading order details">
      <main id="main">
        <Container className="py-8 lg:py-12">
          <Skeleton className="h-4 w-24" />
          <div className="mt-5 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <Skeleton className="h-3 w-14" />
              <Skeleton className="mt-2 h-10 w-56 max-w-full sm:h-12 sm:w-64" />
              <Skeleton className="mt-2 h-4 w-52" />
              <div className="mt-3 flex flex-wrap gap-2">
                <Skeleton className="h-5 w-16 rounded-full" />
                <Skeleton className="h-5 w-24 rounded-full" />
                <Skeleton className="h-5 w-20 rounded-full" />
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <SkeletonPill className="h-11 w-36" />
              <SkeletonPill className="h-11 w-36" />
            </div>
          </div>

          <section className="mt-8 rounded-2xl border border-border bg-surface p-5 sm:p-6">
            <ol className="grid grid-cols-2 gap-x-4 gap-y-5 sm:grid-cols-4">
              {Array.from({ length: 4 }).map((_, index) => (
                <li key={index}>
                  <Skeleton className="h-1 w-full rounded-full" />
                  <div className="mt-3 flex items-center gap-2">
                    <Skeleton className="size-5 rounded-full" />
                    <Skeleton className="h-4 w-20" />
                  </div>
                  <Skeleton className="mt-2 ml-7 h-3 w-24" />
                </li>
              ))}
            </ol>
          </section>

          <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] lg:items-start">
            <SkeletonCard className="overflow-hidden rounded-2xl">
              <div className="flex items-center justify-between gap-3 border-b border-border p-5 sm:p-6">
                <Skeleton className="h-7 w-24" />
                <Skeleton className="h-5 w-16 rounded-full" />
              </div>
              <ul className="divide-y divide-border">
                {Array.from({ length: 2 }).map((_, index) => (
                  <li
                    key={index}
                    className="flex flex-wrap items-start justify-between gap-4 p-5 sm:px-6"
                  >
                    <div className="min-w-0">
                      <Skeleton className="h-4 w-44" />
                      <Skeleton className="mt-1.5 h-3 w-36" />
                      <Skeleton className="mt-2 h-4 w-24" />
                    </div>
                    <Skeleton className="h-4 w-20" />
                  </li>
                ))}
              </ul>
              <dl className="grid gap-2.5 border-t border-border bg-surface-muted/30 p-5 sm:px-6">
                {Array.from({ length: 3 }).map((_, index) => (
                  <div key={index} className="flex justify-between gap-4">
                    <Skeleton className="h-4 w-20" />
                    <Skeleton className="h-4 w-24" />
                  </div>
                ))}
                <div className="mt-1 flex items-baseline justify-between gap-4 border-t border-border pt-3">
                  <Skeleton className="h-5 w-14" />
                  <Skeleton className="h-6 w-28" />
                </div>
              </dl>
            </SkeletonCard>

            <div className="grid gap-6">
              <SkeletonCard className="rounded-2xl">
                <div className="flex items-center gap-3 border-b border-border p-5">
                  <SkeletonIcon />
                  <Skeleton className="h-6 w-40" />
                </div>
                <div className="space-y-2 p-5">
                  <Skeleton className="h-4 w-32" />
                  <Skeleton className="h-4 w-44" />
                  <Skeleton className="h-4 w-48 max-w-full" />
                  <Skeleton className="h-4 w-28" />
                </div>
              </SkeletonCard>

              <SkeletonCard className="rounded-2xl">
                <div className="flex items-center gap-3 border-b border-border p-5">
                  <SkeletonIcon />
                  <Skeleton className="h-6 w-28" />
                </div>
                <div className="space-y-3 p-5">
                  {Array.from({ length: 3 }).map((_, index) => (
                    <div key={index} className="flex items-baseline justify-between gap-4">
                      <Skeleton className="h-4 w-16" />
                      <Skeleton className="h-4 w-24" />
                    </div>
                  ))}
                </div>
              </SkeletonCard>

              <SkeletonCard className="rounded-2xl">
                <div className="flex items-center gap-3 border-b border-border p-5">
                  <SkeletonIcon />
                  <Skeleton className="h-6 w-28" />
                </div>
                <div className="space-y-3 p-5">
                  {Array.from({ length: 3 }).map((_, index) => (
                    <div key={index} className="flex items-baseline justify-between gap-4">
                      <Skeleton className="h-4 w-16" />
                      <Skeleton className="h-4 w-28" />
                    </div>
                  ))}
                </div>
              </SkeletonCard>
            </div>
          </div>
        </Container>
      </main>
    </SkeletonFrame>
  );
}

export function AccountReturnsSkeleton() {
  return (
    <SkeletonFrame label="Loading your returns">
      <main id="main">
        <Container className="py-8 lg:py-12">
          <AccountHeaderSkeleton title="w-36" />
          <ul className="mt-8 grid gap-4">
            {Array.from({ length: 2 }).map((_, index) => (
              <li key={index} className="rounded-2xl border border-border bg-surface p-5 sm:p-6">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <Skeleton className="h-4 w-32" />
                      <Skeleton className="h-5 w-20 rounded-full" />
                    </div>
                    <Skeleton className="mt-2 h-3.5 w-44" />
                  </div>
                  <Skeleton className="h-4 w-20" />
                </div>
                <div className="mt-4 grid gap-3 border-t border-border pt-4 sm:grid-cols-2">
                  {Array.from({ length: 2 }).map((__, row) => (
                    <div key={row}>
                      <Skeleton className="h-3 w-16" />
                      <Skeleton className="mt-2 h-4 w-full" />
                      <Skeleton className="mt-1.5 h-4 w-2/3" />
                    </div>
                  ))}
                </div>
              </li>
            ))}
          </ul>
        </Container>
      </main>
    </SkeletonFrame>
  );
}

export function AccountAddressesSkeleton() {
  return (
    <SkeletonFrame label="Loading your addresses">
      <main id="main">
        <Container className="py-8 lg:py-12">
          <AccountHeaderSkeleton title="w-44" />
          <div className="mt-8 grid gap-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <Skeleton className="h-3 w-32" />
              <SkeletonPill className="h-11 w-36" />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              {Array.from({ length: 2 }).map((_, index) => (
                <div
                  key={index}
                  className="flex flex-col rounded-2xl border border-border bg-surface p-5"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <SkeletonIcon />
                      <div className="space-y-2">
                        <Skeleton className="h-6 w-28" />
                        <Skeleton className="h-3 w-20" />
                      </div>
                    </div>
                    <Skeleton className="h-5 w-24 rounded-full" />
                  </div>
                  <div className="mt-4 flex-1 space-y-2 border-t border-border pt-4">
                    <Skeleton className="h-4 w-32" />
                    <Skeleton className="h-4 w-44" />
                    <Skeleton className="h-4 w-40" />
                    <Skeleton className="h-4 w-24" />
                  </div>
                  <div className="mt-5 flex flex-wrap gap-2 border-t border-border pt-4">
                    <SkeletonPill className="h-9 w-20" />
                    <SkeletonPill className="h-9 w-24" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </Container>
      </main>
    </SkeletonFrame>
  );
}

/** Used by addresses loading only if the form is the first screen; kept for completeness. */
export function AddressFormSkeleton() {
  return (
    <SkeletonCard className="overflow-hidden rounded-2xl">
      <div className="border-b border-border p-5 sm:p-6">
        <Skeleton className="h-7 w-40" />
        <Skeleton className="mt-2 h-4 w-72 max-w-full" />
      </div>
      <div className="grid gap-5 p-5 sm:p-6">
        <div className="grid gap-5 sm:grid-cols-2">
          <SkeletonField labelWidth="w-12" />
          <SkeletonField labelWidth="w-20" />
        </div>
        <SkeletonField labelWidth="w-20" />
        <SkeletonField labelWidth="w-28" />
        <SkeletonField labelWidth="w-28" />
        <div className="grid gap-5 sm:grid-cols-2">
          <SkeletonField labelWidth="w-10" />
          <SkeletonField labelWidth="w-28" />
        </div>
        <div className="grid gap-5 sm:grid-cols-2">
          <SkeletonField labelWidth="w-20" />
          <SkeletonField labelWidth="w-28" />
        </div>
        <SkeletonField labelWidth="w-14" />
        <div className="flex flex-wrap gap-3">
          <SkeletonPill className="h-11 w-36" />
          <SkeletonPill className="h-11 w-24" />
        </div>
      </div>
    </SkeletonCard>
  );
}
