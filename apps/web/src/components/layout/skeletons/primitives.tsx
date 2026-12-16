import { Skeleton, cn } from "@canaveda/ui";
import type { ReactNode } from "react";

/** Accessible wrapper shared by every route skeleton. */
export function SkeletonFrame({
  label,
  children,
  className,
}: {
  label: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div role="status" aria-live="polite" aria-busy="true" className={cn("w-full", className)}>
      <span className="sr-only">{label}</span>
      <div aria-hidden="true">{children}</div>
    </div>
  );
}

/** Matches the ui Card shell (rounded-xl border bg-surface). */
export function SkeletonCard({
  className,
  children,
}: {
  className?: string;
  children?: ReactNode;
}) {
  return (
    <div className={cn("rounded-xl border border-border bg-surface", className)}>{children}</div>
  );
}

/** Rounded pill placeholder for buttons and badges. */
export function SkeletonPill({ className }: { className?: string }) {
  return <Skeleton className={cn("rounded-full", className)} />;
}

/** Label + input pair used in forms. */
export function SkeletonField({
  labelWidth = "w-16",
  inputClassName,
}: {
  labelWidth?: string;
  inputClassName?: string;
}) {
  return (
    <div className="grid gap-2">
      <Skeleton className={cn("h-3.5", labelWidth)} />
      <Skeleton className={cn("h-11 w-full rounded-xl", inputClassName)} />
    </div>
  );
}

/** Card header + body used by admin and account forms. */
export function SkeletonFormCard({
  titleWidth = "w-40",
  description = true,
  children,
  className,
}: {
  titleWidth?: string;
  description?: boolean;
  children: ReactNode;
  className?: string;
}) {
  return (
    <SkeletonCard className={className}>
      <div className="p-6">
        <Skeleton className={cn("h-6", titleWidth)} />
        {description ? <Skeleton className="mt-2 h-3.5 w-72 max-w-full" /> : null}
      </div>
      <div className="grid gap-5 p-6 pt-0">{children}</div>
    </SkeletonCard>
  );
}

/** Icon tile used in list rows and headers. */
export function SkeletonIcon({ className }: { className?: string }) {
  return <Skeleton className={cn("size-9 shrink-0 rounded-xl", className)} />;
}
