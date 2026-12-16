import { cn } from "@canaveda/ui";
import { Leaf } from "lucide-react";

/**
 * A quiet, branded stand-in for products and collections that do not have
 * photography yet. It uses theme tokens so it stays correct in both modes.
 */
export function WovenPlaceholder({ className, label }: { className?: string; label?: string }) {
  return (
    <div
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      className={cn(
        "relative flex h-full w-full items-center justify-center overflow-hidden bg-surface-muted",
        className,
      )}
    >
      <span
        aria-hidden="true"
        className="absolute inset-0 opacity-60"
        style={{
          backgroundImage:
            "repeating-linear-gradient(45deg, color-mix(in srgb, var(--color-border-strong) 55%, transparent) 0 1px, transparent 1px 10px), repeating-linear-gradient(-45deg, color-mix(in srgb, var(--color-border-strong) 55%, transparent) 0 1px, transparent 1px 10px)",
        }}
      />
      <span
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-br from-surface/55 via-transparent to-surface/65"
      />
      <span aria-hidden="true" className="relative flex flex-col items-center gap-3">
        <Leaf className="size-5 text-foreground/25 sm:size-6" strokeWidth={1.25} />
        <span className="font-display text-[9px] tracking-[0.32em] text-foreground/30 uppercase sm:text-[10px]">
          Canaveda
        </span>
      </span>
    </div>
  );
}
