import { Container, Skeleton } from "@canaveda/ui";

import {
  SkeletonCard,
  SkeletonField,
  SkeletonFormCard,
  SkeletonFrame,
  SkeletonIcon,
  SkeletonPill,
} from "./primitives";

function KpiSkeleton() {
  return (
    <div className="rounded-2xl border border-border bg-surface p-5">
      <div className="flex items-start justify-between gap-4">
        <Skeleton className="h-4 w-24" />
        <SkeletonIcon />
      </div>
      <Skeleton className="mt-4 h-9 w-24" />
      <Skeleton className="mt-2.5 h-3 w-36 max-w-full" />
    </div>
  );
}

export function AdminDashboardSkeleton() {
  return (
    <SkeletonFrame label="Loading admin dashboard">
      <Container className="py-8 lg:py-12">
        <header className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="min-w-0 flex-1">
            <Skeleton className="h-3 w-48" />
            <Skeleton className="mt-2 h-10 w-72 max-w-full sm:h-12 lg:w-96" />
            <Skeleton className="mt-3 h-4 w-full max-w-2xl" />
          </div>
          <div className="flex flex-wrap gap-2">
            <SkeletonPill className="h-11 w-36" />
            <SkeletonPill className="h-11 w-32" />
          </div>
        </header>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <KpiSkeleton key={index} />
          ))}
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <div
              key={index}
              className="flex items-center gap-3 rounded-2xl border border-border bg-surface px-4 py-3.5"
            >
              <SkeletonIcon />
              <div className="min-w-0 flex-1 space-y-2">
                <Skeleton className="h-3 w-24" />
                <Skeleton className="h-6 w-12" />
              </div>
              <Skeleton className="size-4 rounded" />
            </div>
          ))}
        </div>

        <div className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)] xl:items-start">
          <div className="grid gap-6">
            <SkeletonCard className="overflow-hidden rounded-2xl">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border p-5 sm:p-6">
                <div>
                  <Skeleton className="h-7 w-40" />
                  <Skeleton className="mt-2 h-4 w-64 max-w-full" />
                </div>
                <SkeletonPill className="h-9 w-24" />
              </div>
              <ul className="divide-y divide-border">
                {Array.from({ length: 4 }).map((_, index) => (
                  <li key={index} className="flex items-center justify-between gap-3 p-4 sm:px-6">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <Skeleton className="h-4 w-28" />
                        <Skeleton className="h-5 w-16 rounded-full" />
                      </div>
                      <Skeleton className="mt-1.5 h-3 w-44 max-w-full" />
                    </div>
                    <div className="flex items-center gap-3">
                      <Skeleton className="h-4 w-20" />
                      <Skeleton className="size-4 rounded" />
                    </div>
                  </li>
                ))}
              </ul>
            </SkeletonCard>

            <SkeletonCard className="rounded-2xl p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <Skeleton className="h-7 w-40" />
                  <Skeleton className="mt-2 h-4 w-48" />
                </div>
                <SkeletonPill className="h-9 w-28" />
              </div>
              <ul className="mt-5 grid gap-4">
                {Array.from({ length: 5 }).map((_, index) => (
                  <li key={index}>
                    <div className="flex items-baseline justify-between gap-3">
                      <Skeleton className="h-4 w-32" />
                      <Skeleton className="h-3 w-16" />
                    </div>
                    <Skeleton className="mt-2 h-1.5 w-full rounded-full" />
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
                  <div className="space-y-2">
                    <Skeleton className="h-5 w-28" />
                    <Skeleton className="h-3 w-40" />
                  </div>
                </div>
              </div>
              <div className="flex items-start gap-3 p-5">
                <Skeleton className="mt-0.5 size-4 shrink-0 rounded" />
                <Skeleton className="h-4 w-56 max-w-full" />
              </div>
            </SkeletonCard>

            <SkeletonCard className="rounded-2xl p-5">
              <Skeleton className="h-6 w-32" />
              <Skeleton className="mt-2 h-4 w-40" />
              <div className="mt-4 grid gap-2">
                {Array.from({ length: 5 }).map((_, index) => (
                  <div
                    key={index}
                    className="flex items-center gap-3 rounded-xl border border-border p-3"
                  >
                    <SkeletonIcon className="rounded-lg" />
                    <div className="min-w-0 flex-1 space-y-2">
                      <Skeleton className="h-4 w-32" />
                      <Skeleton className="h-3 w-44 max-w-full" />
                    </div>
                    <Skeleton className="size-4 rounded" />
                  </div>
                ))}
              </div>
            </SkeletonCard>
          </div>
        </div>
      </Container>
    </SkeletonFrame>
  );
}

/* -------------------------------------------------------------------------- */
/* Catalogue                                                                  */
/* -------------------------------------------------------------------------- */

export function AdminCatalogueSkeleton() {
  return (
    <SkeletonFrame label="Loading catalogue">
      <Container className="py-10 lg:py-14">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <Skeleton className="h-3 w-20" />
            <Skeleton className="mt-2 h-10 w-44 sm:h-12 sm:w-52" />
            <Skeleton className="mt-3 h-4 w-full max-w-2xl" />
          </div>
          <SkeletonPill className="h-11 w-36" />
        </div>

        <div className="mt-6 flex flex-wrap gap-2">
          {Array.from({ length: 5 }).map((_, index) => (
            <Skeleton key={index} className="h-6 w-24 rounded-full" />
          ))}
        </div>

        <div className="mt-8 rounded-2xl border border-border bg-surface p-3">
          <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
            <div className="flex flex-wrap gap-1">
              {Array.from({ length: 4 }).map((_, index) => (
                <Skeleton key={index} className="h-9 w-20 rounded-full" />
              ))}
            </div>
            <div className="flex w-full gap-2 xl:w-auto">
              <Skeleton className="h-11 min-w-0 flex-1 rounded-xl xl:w-80" />
              <SkeletonPill className="h-11 w-24" />
            </div>
          </div>
        </div>

        <div className="mt-8 overflow-hidden rounded-2xl border border-border bg-surface">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-4 py-3 sm:px-5">
            <div>
              <Skeleton className="h-4 w-32" />
              <Skeleton className="mt-2 h-3 w-48" />
            </div>
          </div>

          <div className="hidden xl:block">
            <div className="flex items-center gap-4 bg-surface-muted/40 px-5 py-3">
              <Skeleton className="h-3 w-16" />
              <Skeleton className="ml-auto h-3 w-16" />
              <Skeleton className="h-3 w-12" />
              <Skeleton className="h-3 w-12" />
              <Skeleton className="h-3 w-12" />
              <Skeleton className="h-3 w-16" />
              <Skeleton className="h-3 w-14" />
            </div>
            <div className="divide-y divide-border">
              {Array.from({ length: 8 }).map((_, index) => (
                <div key={index} className="flex items-center gap-4 px-5 py-3.5">
                  <div className="flex w-[30%] min-w-0 items-center gap-3">
                    <Skeleton className="size-11 shrink-0 rounded-xl" />
                    <div className="min-w-0 flex-1 space-y-2">
                      <Skeleton className="h-4 w-3/4" />
                      <Skeleton className="h-3 w-1/2" />
                    </div>
                  </div>
                  <Skeleton className="h-4 w-20" />
                  <div className="space-y-2">
                    <Skeleton className="h-4 w-20" />
                    <Skeleton className="h-3 w-14" />
                  </div>
                  <div className="space-y-2">
                    <Skeleton className="h-4 w-8" />
                    <Skeleton className="h-3 w-14" />
                  </div>
                  <Skeleton className="h-5 w-16 rounded-full" />
                  <Skeleton className="h-4 w-20" />
                  <div className="ml-auto flex items-center gap-1">
                    <Skeleton className="size-8 rounded-full" />
                    <SkeletonPill className="h-8 w-14" />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <ul className="divide-y divide-border xl:hidden">
            {Array.from({ length: 6 }).map((_, index) => (
              <li key={index} className="flex gap-3 p-4">
                <Skeleton className="size-12 shrink-0 rounded-xl" />
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0 flex-1 space-y-2">
                      <Skeleton className="h-4 w-1/2" />
                      <Skeleton className="h-3 w-1/3" />
                    </div>
                    <Skeleton className="h-5 w-16 rounded-full" />
                  </div>
                  <Skeleton className="mt-2.5 h-3 w-3/4" />
                </div>
                <Skeleton className="mt-1 size-4 shrink-0 rounded" />
              </li>
            ))}
          </ul>
        </div>
      </Container>
    </SkeletonFrame>
  );
}

function ProductFormFieldsSkeleton() {
  return (
    <div className="grid gap-6">
      <SkeletonFormCard titleWidth="w-36">
        <div className="grid gap-5 sm:grid-cols-2">
          <SkeletonField labelWidth="w-12" />
          <SkeletonField labelWidth="w-12" />
        </div>
        <SkeletonField labelWidth="w-20" />
        <div className="grid gap-2">
          <Skeleton className="h-3.5 w-24" />
          <Skeleton className="h-24 w-full rounded-xl" />
        </div>
        <div className="grid gap-5 sm:grid-cols-2">
          <div className="grid gap-2">
            <Skeleton className="h-3.5 w-24" />
            <Skeleton className="h-20 w-full rounded-xl" />
          </div>
          <div className="grid gap-2">
            <Skeleton className="h-3.5 w-28" />
            <Skeleton className="h-20 w-full rounded-xl" />
          </div>
        </div>
        <div className="grid gap-5 sm:grid-cols-2">
          <SkeletonField labelWidth="w-32" />
          <SkeletonField labelWidth="w-20" />
        </div>
      </SkeletonFormCard>

      <SkeletonFormCard titleWidth="w-56">
        <div className="grid gap-8 lg:grid-cols-2">
          <div>
            <Skeleton className="h-4 w-20" />
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              {Array.from({ length: 4 }).map((_, index) => (
                <div key={index} className="flex items-center gap-3">
                  <Skeleton className="size-4 rounded" />
                  <Skeleton className="h-4 w-24" />
                </div>
              ))}
            </div>
          </div>
          <div>
            <Skeleton className="h-4 w-24" />
            <div className="mt-3 grid gap-3">
              {Array.from({ length: 3 }).map((_, index) => (
                <div key={index} className="flex items-center gap-3">
                  <Skeleton className="size-4 rounded" />
                  <Skeleton className="h-4 w-32" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </SkeletonFormCard>

      <SkeletonFormCard titleWidth="w-40">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <div key={index} className="overflow-hidden rounded-xl border border-border">
              <div className="aspect-square bg-surface-muted" />
              <div className="p-2">
                <Skeleton className="h-3 w-3/4" />
              </div>
            </div>
          ))}
        </div>
        <Skeleton className="h-3 w-20" />
      </SkeletonFormCard>

      <SkeletonFormCard titleWidth="w-48">
        <div className="grid gap-5 sm:grid-cols-2">
          <SkeletonField labelWidth="w-24" />
          <div className="grid gap-2">
            <Skeleton className="h-3.5 w-28" />
            <Skeleton className="h-20 w-full rounded-xl" />
          </div>
        </div>
        <SkeletonField labelWidth="w-24" />
        <div className="flex flex-wrap items-center gap-3">
          <SkeletonPill className="h-11 w-36" />
          <SkeletonPill className="h-11 w-28" />
        </div>
      </SkeletonFormCard>
    </div>
  );
}

export function AdminProductEditSkeleton() {
  return (
    <SkeletonFrame label="Loading product editor">
      <Container className="py-10 lg:py-14">
        <Skeleton className="h-4 w-28" />
        <div className="mt-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <Skeleton className="mt-3 h-10 w-64 max-w-full sm:h-12 sm:w-80" />
            <Skeleton className="mt-2 h-4 w-32" />
          </div>
          <div className="flex flex-wrap gap-2">
            <Skeleton className="h-5 w-16 rounded-full" />
            <Skeleton className="h-5 w-20 rounded-full" />
          </div>
        </div>
        <div className="mt-10 grid gap-10">
          <ProductFormFieldsSkeleton />

          <section className="grid gap-4">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <Skeleton className="h-7 w-32" />
                <Skeleton className="mt-2 h-4 w-72 max-w-full" />
              </div>
              <SkeletonPill className="h-11 w-32" />
            </div>
            <div className="overflow-hidden rounded-xl border border-border bg-surface">
              <div className="flex items-center gap-4 bg-surface-muted/40 px-5 py-3">
                <Skeleton className="h-3 w-16" />
                <Skeleton className="h-3 w-16" />
                <Skeleton className="h-3 w-12" />
                <Skeleton className="h-3 w-12" />
                <Skeleton className="h-3 w-16" />
                <Skeleton className="ml-auto h-3 w-14" />
              </div>
              <div className="divide-y divide-border">
                {Array.from({ length: 3 }).map((_, index) => (
                  <div key={index} className="flex items-center gap-4 px-5 py-4">
                    <Skeleton className="h-4 w-32" />
                    <Skeleton className="h-4 w-28" />
                    <Skeleton className="h-4 w-20" />
                    <Skeleton className="h-4 w-10" />
                    <Skeleton className="h-5 w-16 rounded-full" />
                    <div className="ml-auto flex gap-1">
                      <Skeleton className="size-8 rounded-full" />
                      <Skeleton className="size-8 rounded-full" />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        </div>
      </Container>
    </SkeletonFrame>
  );
}

export function AdminProductNewSkeleton() {
  return (
    <SkeletonFrame label="Loading new product form">
      <Container className="py-10 lg:py-14">
        <Skeleton className="h-4 w-28" />
        <div className="mt-6">
          <Skeleton className="mt-3 h-10 w-52 sm:h-12 sm:w-60" />
          <div className="mt-3 max-w-2xl space-y-2">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-3/4" />
          </div>
        </div>
        <div className="mt-10 max-w-5xl">
          <ProductFormFieldsSkeleton />
        </div>
      </Container>
    </SkeletonFrame>
  );
}

function SimpleTableSkeleton({
  columns,
  rows = 5,
  firstColumn = "w-44",
}: {
  columns: number;
  rows?: number;
  firstColumn?: string;
}) {
  return (
    <div className="mt-8">
      <div className="overflow-hidden rounded-xl border border-border bg-surface">
        <div className="flex items-center gap-4 border-b border-border bg-surface-muted/40 px-5 py-3">
          <Skeleton className="h-3 w-16" />
          {Array.from({ length: columns - 1 }).map((_, index) => (
            <Skeleton key={index} className="h-3 w-16" />
          ))}
        </div>
        <div className="divide-y divide-border">
          {Array.from({ length: rows }).map((_, index) => (
            <div key={index} className="flex items-center gap-4 px-5 py-4">
              <div className="min-w-0 flex-1 space-y-2">
                <Skeleton className={`h-4 ${firstColumn}`} />
                <Skeleton className="h-3 w-24" />
              </div>
              <Skeleton className="h-5 w-16 rounded-full" />
              <Skeleton className="h-4 w-24" />
              <SkeletonPill className="h-8 w-16" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function AdminCategoriesSkeleton() {
  return (
    <SkeletonFrame label="Loading categories">
      <Container className="py-10 lg:py-14">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <Skeleton className="h-10 w-44 sm:h-12 sm:w-52" />
            <Skeleton className="mt-3 h-4 w-full max-w-2xl" />
          </div>
          <SkeletonPill className="h-11 w-32" />
        </div>
        <SimpleTableSkeleton columns={4} rows={5} firstColumn="w-36" />
      </Container>
    </SkeletonFrame>
  );
}

export function AdminCollectionsSkeleton() {
  return (
    <SkeletonFrame label="Loading collections">
      <Container className="py-10 lg:py-14">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <Skeleton className="h-10 w-48 sm:h-12 sm:w-56" />
            <Skeleton className="mt-3 h-4 w-full max-w-md" />
          </div>
          <SkeletonPill className="h-11 w-36" />
        </div>
        <SimpleTableSkeleton columns={5} rows={6} firstColumn="w-40" />
      </Container>
    </SkeletonFrame>
  );
}

/* -------------------------------------------------------------------------- */
/* Content                                                                    */
/* -------------------------------------------------------------------------- */

export function AdminContentListSkeleton() {
  return (
    <SkeletonFrame label="Loading content pages">
      <Container className="py-10 lg:py-14">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <Skeleton className="mt-3 h-10 w-36 sm:h-12 sm:w-44" />
            <Skeleton className="mt-3 h-4 w-full max-w-2xl" />
          </div>
          <SkeletonPill className="h-11 w-28" />
        </div>
        <div className="mt-8">
          <div className="overflow-hidden rounded-xl border border-border bg-surface">
            <div className="flex items-center gap-4 border-b border-border bg-surface-muted/40 px-5 py-3">
              <Skeleton className="h-3 w-16" />
              <Skeleton className="ml-auto h-3 w-16" />
              <Skeleton className="h-3 w-16" />
              <Skeleton className="h-3 w-14" />
            </div>
            <div className="divide-y divide-border">
              {Array.from({ length: 4 }).map((_, index) => (
                <div key={index} className="flex items-center gap-4 px-5 py-4">
                  <div className="min-w-0 flex-1 space-y-2">
                    <Skeleton className="h-4 w-44" />
                    <Skeleton className="h-3 w-28" />
                  </div>
                  <Skeleton className="h-5 w-20 rounded-full" />
                  <Skeleton className="h-4 w-24" />
                  <SkeletonPill className="h-8 w-14" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </Container>
    </SkeletonFrame>
  );
}

function ContentFormFieldsSkeleton() {
  return (
    <div className="grid gap-6">
      <SkeletonFormCard titleWidth="w-20">
        <div className="grid gap-5 sm:grid-cols-2">
          <SkeletonField labelWidth="w-12" />
          <SkeletonField labelWidth="w-12" />
        </div>
        <div className="grid gap-2">
          <Skeleton className="h-3.5 w-20" />
          <Skeleton className="h-20 w-full rounded-xl" />
        </div>
        <div className="grid gap-2">
          <Skeleton className="h-3.5 w-16" />
          <Skeleton className="h-48 w-full rounded-xl" />
        </div>
      </SkeletonFormCard>
      <SkeletonFormCard titleWidth="w-28">
        <div className="grid gap-2">
          <Skeleton className="h-3.5 w-14" />
          <Skeleton className="h-11 w-full max-w-xs rounded-xl" />
        </div>
        <div className="grid gap-5 sm:grid-cols-2">
          <SkeletonField labelWidth="w-20" />
          <div className="grid gap-2">
            <Skeleton className="h-3.5 w-28" />
            <Skeleton className="h-20 w-full rounded-xl" />
          </div>
        </div>
      </SkeletonFormCard>
      <div className="flex flex-wrap gap-3">
        <SkeletonPill className="h-11 w-32" />
        <SkeletonPill className="h-11 w-24" />
      </div>
    </div>
  );
}

export function AdminContentNewSkeleton() {
  return (
    <SkeletonFrame label="Loading new page form">
      <Container className="max-w-4xl py-10 lg:py-14">
        <Skeleton className="mt-3 h-10 w-44" />
        <div className="mt-8">
          <ContentFormFieldsSkeleton />
        </div>
      </Container>
    </SkeletonFrame>
  );
}

export function AdminContentEditSkeleton() {
  return (
    <SkeletonFrame label="Loading page editor">
      <Container className="max-w-4xl py-10 lg:py-14">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <Skeleton className="mt-3 h-10 w-56 max-w-full" />
          <SkeletonPill className="h-11 w-28" />
        </div>
        <div className="mt-8">
          <ContentFormFieldsSkeleton />
        </div>
      </Container>
    </SkeletonFrame>
  );
}

/* -------------------------------------------------------------------------- */
/* Media                                                                      */
/* -------------------------------------------------------------------------- */

export function AdminMediaSkeleton() {
  return (
    <SkeletonFrame label="Loading media library">
      <Container className="py-8 lg:py-12">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <Skeleton className="size-3.5 rounded" />
              <Skeleton className="h-3 w-24" />
            </div>
            <Skeleton className="mt-2 h-10 w-56 sm:h-12 sm:w-64" />
            <div className="mt-3 max-w-2xl space-y-2">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-2/3" />
            </div>
          </div>
          <Skeleton className="h-6 w-24 rounded-full" />
        </div>

        <div className="mt-10 grid gap-10 lg:grid-cols-[minmax(0,22rem)_minmax(0,1fr)] lg:items-start">
          <SkeletonCard className="rounded-2xl p-6">
            <Skeleton className="h-6 w-36" />
            <div className="mt-5 grid gap-5">
              <div className="grid gap-2">
                <Skeleton className="h-3.5 w-20" />
                <Skeleton className="h-28 w-full rounded-xl" />
              </div>
              <SkeletonField labelWidth="w-16" />
              <div className="grid gap-2">
                <Skeleton className="h-3.5 w-24" />
                <Skeleton className="h-20 w-full rounded-xl" />
              </div>
              <SkeletonPill className="h-11 w-full" />
            </div>
          </SkeletonCard>

          <ul className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {Array.from({ length: 6 }).map((_, index) => (
              <li
                key={index}
                className="overflow-hidden rounded-2xl border border-border bg-surface"
              >
                <div className="aspect-square bg-surface-muted" />
                <div className="grid gap-3 p-4">
                  <div className="space-y-2">
                    <Skeleton className="h-4 w-3/4" />
                    <Skeleton className="h-3 w-1/2" />
                  </div>
                  <Skeleton className="h-10 w-full rounded-xl" />
                  <SkeletonPill className="h-9 w-full" />
                </div>
              </li>
            ))}
          </ul>
        </div>
      </Container>
    </SkeletonFrame>
  );
}

/* -------------------------------------------------------------------------- */
/* Orders and returns                                                         */
/* -------------------------------------------------------------------------- */

export function AdminOrdersSkeleton() {
  return (
    <SkeletonFrame label="Loading orders">
      <Container className="py-8 lg:py-12">
        <header className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <Skeleton className="h-3 w-24" />
            <Skeleton className="mt-2 h-10 w-36 sm:h-12 sm:w-44" />
            <div className="mt-3 max-w-2xl space-y-2">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-3/4" />
            </div>
          </div>
          <SkeletonPill className="h-11 w-28" />
        </header>

        <div className="mt-6 flex flex-col gap-2 rounded-2xl border border-border bg-surface p-3 sm:flex-row sm:items-center">
          <Skeleton className="h-11 min-w-0 flex-1 rounded-xl" />
          <SkeletonPill className="h-11 w-full sm:w-24" />
        </div>

        <Skeleton className="mt-5 h-3 w-24" />

        <div className="mt-4 overflow-hidden rounded-2xl border border-border bg-surface">
          <div className="hidden lg:block">
            <div className="flex items-center gap-4 bg-surface-muted/40 px-5 py-3">
              <Skeleton className="h-3 w-14" />
              <Skeleton className="h-3 w-20" />
              <Skeleton className="h-3 w-14" />
              <Skeleton className="h-3 w-16" />
              <Skeleton className="h-3 w-16" />
              <Skeleton className="h-3 w-12" />
              <Skeleton className="ml-auto h-3 w-12" />
            </div>
            <div className="divide-y divide-border">
              {Array.from({ length: 6 }).map((_, index) => (
                <div key={index} className="flex items-center gap-4 px-5 py-4">
                  <div className="space-y-2">
                    <Skeleton className="h-4 w-32" />
                    <Skeleton className="h-3 w-28" />
                  </div>
                  <div className="space-y-2">
                    <Skeleton className="h-4 w-28" />
                    <Skeleton className="h-3 w-40" />
                  </div>
                  <Skeleton className="h-5 w-20 rounded-full" />
                  <Skeleton className="h-5 w-20 rounded-full" />
                  <Skeleton className="h-5 w-24 rounded-full" />
                  <Skeleton className="h-4 w-24" />
                  <SkeletonPill className="ml-auto h-8 w-16" />
                </div>
              ))}
            </div>
          </div>

          <ul className="divide-y divide-border lg:hidden">
            {Array.from({ length: 4 }).map((_, index) => (
              <li key={index} className="grid gap-3 p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-2">
                    <Skeleton className="h-4 w-32" />
                    <Skeleton className="h-3 w-40" />
                  </div>
                  <Skeleton className="h-4 w-20" />
                </div>
                <div className="flex flex-wrap gap-1.5">
                  <Skeleton className="h-5 w-16 rounded-full" />
                  <Skeleton className="h-5 w-20 rounded-full" />
                  <Skeleton className="h-5 w-20 rounded-full" />
                </div>
              </li>
            ))}
          </ul>
        </div>
      </Container>
    </SkeletonFrame>
  );
}

export function AdminOrderDetailSkeleton() {
  return (
    <SkeletonFrame label="Loading order">
      <Container className="py-10 lg:py-14">
        <Skeleton className="h-4 w-24" />
        <div className="mt-5 flex flex-wrap items-end justify-between gap-4">
          <div>
            <Skeleton className="mt-2 h-10 w-44 sm:h-12 sm:w-52" />
            <Skeleton className="mt-2 h-4 w-72 max-w-full" />
          </div>
          <div className="flex flex-wrap gap-2">
            <Skeleton className="h-5 w-16 rounded-full" />
            <Skeleton className="h-5 w-24 rounded-full" />
            <Skeleton className="h-5 w-20 rounded-full" />
          </div>
        </div>

        <div className="mt-8 grid gap-8 lg:grid-cols-[1.15fr_0.85fr] lg:items-start">
          <div className="grid gap-6">
            <SkeletonFormCard titleWidth="w-16">
              <ul className="divide-y divide-border">
                {Array.from({ length: 2 }).map((_, index) => (
                  <li key={index} className="flex justify-between gap-4 py-4">
                    <div className="space-y-2">
                      <Skeleton className="h-4 w-40" />
                      <Skeleton className="h-3.5 w-56 max-w-full" />
                    </div>
                    <Skeleton className="h-4 w-20" />
                  </li>
                ))}
              </ul>
              <dl className="grid gap-2 border-t border-border pt-4">
                {Array.from({ length: 3 }).map((_, index) => (
                  <div key={index} className="flex justify-between">
                    <Skeleton className="h-4 w-20" />
                    <Skeleton className="h-4 w-24" />
                  </div>
                ))}
                <div className="flex justify-between border-t border-border pt-3">
                  <Skeleton className="h-4 w-14" />
                  <Skeleton className="h-4 w-24" />
                </div>
              </dl>
            </SkeletonFormCard>

            <div className="grid gap-6 sm:grid-cols-2">
              {Array.from({ length: 2 }).map((_, index) => (
                <SkeletonFormCard key={index} titleWidth="w-36" description={false}>
                  <div className="space-y-2">
                    <Skeleton className="h-4 w-32" />
                    <Skeleton className="h-4 w-40" />
                    <Skeleton className="h-4 w-36" />
                    <Skeleton className="h-4 w-24" />
                  </div>
                </SkeletonFormCard>
              ))}
            </div>
          </div>

          <div className="grid gap-6">
            <SkeletonFormCard titleWidth="w-28">
              <div className="grid gap-2">
                <Skeleton className="h-3.5 w-24" />
                <Skeleton className="h-11 w-48 rounded-xl" />
              </div>
              <div className="flex flex-wrap items-center justify-between gap-4 border-t border-border pt-4">
                <div className="space-y-2">
                  <Skeleton className="h-4 w-32" />
                  <Skeleton className="h-3 w-44" />
                </div>
                <Skeleton className="h-6 w-11 rounded-full" />
              </div>
            </SkeletonFormCard>

            <SkeletonFormCard titleWidth="w-24">
              <div className="grid gap-4 sm:grid-cols-2">
                <SkeletonField labelWidth="w-20" />
                <SkeletonField labelWidth="w-24" />
                <SkeletonField labelWidth="w-20" />
                <SkeletonField labelWidth="w-20" />
              </div>
              <SkeletonField labelWidth="w-24" />
              <div className="grid gap-2">
                <Skeleton className="h-3.5 w-20" />
                <Skeleton className="h-20 w-full rounded-xl" />
              </div>
              <SkeletonPill className="h-11 w-32" />
            </SkeletonFormCard>

            <SkeletonFormCard titleWidth="w-28">
              <div className="grid gap-2">
                <Skeleton className="h-3.5 w-24" />
                <Skeleton className="h-24 w-full rounded-xl" />
              </div>
              <SkeletonPill className="h-11 w-32" />
            </SkeletonFormCard>
          </div>
        </div>
      </Container>
    </SkeletonFrame>
  );
}

export function AdminReturnsSkeleton() {
  return (
    <SkeletonFrame label="Loading returns">
      <Container className="py-10 lg:py-14">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <Skeleton className="mt-3 h-10 w-36 sm:h-12 sm:w-44" />
            <div className="mt-3 max-w-2xl space-y-2">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-2/3" />
            </div>
          </div>
          <SkeletonPill className="h-11 w-24" />
        </div>
        <div className="mt-8 grid gap-4">
          {Array.from({ length: 2 }).map((_, index) => (
            <SkeletonCard key={index}>
              <div className="p-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="space-y-2">
                    <Skeleton className="h-4 w-32" />
                    <Skeleton className="h-3.5 w-44" />
                  </div>
                  <Skeleton className="h-5 w-20 rounded-full" />
                </div>
              </div>
              <div className="grid gap-4 p-6 pt-0">
                <Skeleton className="h-4 w-full max-w-lg" />
                <Skeleton className="h-4 w-2/3" />
                <Skeleton className="h-3 w-full max-w-xl" />
                <Skeleton className="h-3 w-3/4" />
                <div className="flex flex-wrap gap-2">
                  <SkeletonPill className="h-9 w-24" />
                  <SkeletonPill className="h-9 w-24" />
                </div>
              </div>
            </SkeletonCard>
          ))}
        </div>
      </Container>
    </SkeletonFrame>
  );
}

/* -------------------------------------------------------------------------- */
/* Settings                                                                   */
/* -------------------------------------------------------------------------- */

export function AdminSettingsSkeleton() {
  return (
    <SkeletonFrame label="Loading store settings">
      <Container className="max-w-4xl py-10 lg:py-14">
        <Skeleton className="mt-3 h-10 w-56 sm:h-12 sm:w-64" />
        <div className="mt-3 max-w-2xl space-y-2">
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-3/4" />
        </div>
        <Skeleton className="mt-2 h-4 w-40" />

        <div className="mt-8 grid gap-6">
          <SkeletonFormCard titleWidth="w-44">
            <div className="grid gap-5 sm:grid-cols-2">
              <SkeletonField labelWidth="w-16" />
              <SkeletonField labelWidth="w-24" />
            </div>
            <SkeletonField labelWidth="w-32" />
            <SkeletonField labelWidth="w-16" />
          </SkeletonFormCard>

          <SkeletonFormCard titleWidth="w-48">
            {Array.from({ length: 2 }).map((_, index) => (
              <div
                key={index}
                className={`flex flex-wrap items-center justify-between gap-4 ${
                  index > 0 ? "border-t border-border pt-5" : ""
                }`}
              >
                <div className="space-y-2">
                  <Skeleton className="h-4 w-36" />
                  <Skeleton className="h-3.5 w-72 max-w-full" />
                </div>
                <Skeleton className="h-6 w-11 rounded-full" />
              </div>
            ))}
          </SkeletonFormCard>

          <div className="flex flex-wrap gap-3">
            <SkeletonPill className="h-11 w-36" />
          </div>
        </div>
      </Container>
    </SkeletonFrame>
  );
}
