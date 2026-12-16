"use client";

import {
  Button,
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@canaveda/ui";
import { animate, motion, useMotionValue, useReducedMotion } from "framer-motion";
import { ArrowRight, Maximize2, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type MouseEvent as ReactMouseEvent,
  type PointerEvent as ReactPointerEvent,
} from "react";

import { WovenPlaceholder } from "@/components/store/woven-placeholder";
import { cn } from "@/lib/utils";

export type ExpandHoverItem = {
  src?: string;
  alt: string;
  label: string;
  meta?: string;
  /** Optional secondary line shown in the expanded preview. */
  description?: string | null;
  /** Optional trailing note such as a formatted price. */
  detail?: string | null;
  href?: string;
};

type HoverExpandProps = {
  items: ExpandHoverItem[];
  className?: string;
  /** How many items to show at once on wide screens. */
  visibleCount?: number;
  /** Auto-advance interval in ms. 0 disables. */
  autoplayMs?: number;
  /** Accessible name for the carousel region. */
  label?: string;
};

type PointerState = {
  id: number;
  startX: number;
  startY: number;
  startT: number;
  dragging: boolean;
};

const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

export function HoverExpand({
  items,
  className,
  visibleCount = 7,
  autoplayMs = 3000,
  label = "Featured products",
}: HoverExpandProps) {
  const reduceMotion = useReducedMotion() ?? false;
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [focused, setFocused] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [measuredWidth, setMeasuredWidth] = useState(0);
  const [previewIndex, setPreviewIndex] = useState<number | null>(null);
  const [previewOpen, setPreviewOpen] = useState(false);

  const rootRef = useRef<HTMLDivElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const pointerRef = useRef<PointerState | null>(null);
  const suppressClickRef = useRef(false);
  const suppressTimerRef = useRef<number | null>(null);
  const dragX = useMotionValue(0);
  const dragAnimationRef = useRef<ReturnType<typeof animate> | null>(null);

  useIsoLayoutEffect(() => {
    const element = rootRef.current;
    if (!element) return;

    const update = () => setMeasuredWidth(element.clientWidth);
    update();

    if (typeof ResizeObserver === "undefined") {
      window.addEventListener("resize", update);
      return () => window.removeEventListener("resize", update);
    }

    const observer = new ResizeObserver(update);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const update = () => setHidden(document.hidden);
    update();
    document.addEventListener("visibilitychange", update);
    return () => document.removeEventListener("visibilitychange", update);
  }, []);

  const layout = useMemo(() => {
    const width = measuredWidth > 0 ? measuredWidth : 1184;
    const compact = width < 560;
    const medium = width < 1040;
    const gap = compact ? 8 : medium ? 10 : 12;
    const maxCount = compact ? 3 : medium ? 5 : Math.max(3, visibleCount);
    const count = Math.max(1, Math.min(maxCount, items.length));
    const inactiveMin = compact ? 40 : medium ? 52 : 64;
    const inactiveMax = compact ? 64 : medium ? 86 : 104;
    const targetActive = compact ? 260 : medium ? 470 : 520;
    const maxActive = compact ? 300 : 520;
    const minActive = 140;

    const idealInactive =
      count > 1
        ? Math.floor((width - targetActive - (count - 1) * gap) / (count - 1))
        : inactiveMax;
    const inactiveWidth = Math.max(inactiveMin, Math.min(inactiveMax, idealInactive));
    const rawActive = width - (count - 1) * (inactiveWidth + gap);
    const activeWidth = Math.round(Math.max(minActive, Math.min(maxActive, rawActive)));
    const cardHeight = compact
      ? Math.round(Math.max(300, Math.min(360, activeWidth * 1.25)))
      : medium
        ? 450
        : 500;

    return { activeWidth, inactiveWidth, cardHeight, gap, count, compact };
  }, [measuredWidth, visibleCount, items.length]);

  const step = useCallback(
    (direction: number) => {
      const total = items.length;
      if (total <= 1) return;
      setActive((current) => (current + direction + total) % total);
    },
    [items.length],
  );

  useEffect(() => {
    if (
      paused ||
      focused ||
      hidden ||
      dragging ||
      previewOpen ||
      reduceMotion ||
      autoplayMs <= 0 ||
      items.length <= 1
    ) {
      return;
    }

    const id = window.setTimeout(() => {
      setActive((current) => (current + 1) % items.length);
    }, autoplayMs);

    return () => window.clearTimeout(id);
  }, [
    active,
    paused,
    focused,
    hidden,
    dragging,
    previewOpen,
    reduceMotion,
    autoplayMs,
    items.length,
  ]);

  useEffect(() => {
    return () => {
      dragAnimationRef.current?.stop();
      if (suppressTimerRef.current !== null) {
        window.clearTimeout(suppressTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    const element = viewportRef.current;
    if (!element || items.length <= 1) return;

    let accumulated = 0;
    let lastEvent = 0;
    let lastStep = 0;

    const onWheel = (event: WheelEvent) => {
      if (Math.abs(event.deltaX) <= Math.abs(event.deltaY) * 1.15 || Math.abs(event.deltaX) < 4) {
        accumulated = 0;
        return;
      }

      event.preventDefault();
      const now = performance.now();
      if (now - lastEvent > 220) accumulated = 0;
      lastEvent = now;
      accumulated += event.deltaX;

      if (Math.abs(accumulated) >= 36 && now - lastStep > 360) {
        step(accumulated > 0 ? 1 : -1);
        accumulated = 0;
        lastStep = now;
      }
    };

    element.addEventListener("wheel", onWheel, { passive: false });
    return () => element.removeEventListener("wheel", onWheel);
  }, [items.length, step]);

  const windowItems = useMemo(() => {
    if (items.length === 0) return [] as { item: ExpandHoverItem; index: number }[];
    const windowCount = Math.min(layout.count, items.length);
    const half = Math.floor(windowCount / 2);
    const start = active - half;
    return Array.from({ length: windowCount }, (_, offset) => {
      const index = (((start + offset) % items.length) + items.length) % items.length;
      return { item: items[index]!, index };
    });
  }, [items, active, layout.count]);

  if (items.length === 0) return null;

  const previewItem = previewIndex !== null ? items[previewIndex] : null;

  function clearSuppressTimer() {
    if (suppressTimerRef.current !== null) {
      window.clearTimeout(suppressTimerRef.current);
      suppressTimerRef.current = null;
    }
  }

  function onPointerDown(event: ReactPointerEvent<HTMLDivElement>) {
    if (items.length <= 1) return;
    if (event.pointerType === "mouse" && event.button !== 0) return;

    dragAnimationRef.current?.stop();
    clearSuppressTimer();
    suppressClickRef.current = false;
    pointerRef.current = {
      id: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      startT: performance.now(),
      dragging: false,
    };
  }

  function onPointerMove(event: ReactPointerEvent<HTMLDivElement>) {
    const state = pointerRef.current;
    if (!state || state.id !== event.pointerId) return;

    const dx = event.clientX - state.startX;
    const dy = event.clientY - state.startY;

    if (!state.dragging) {
      if (Math.abs(dx) < 6 && Math.abs(dy) < 6) return;

      if (Math.abs(dy) > Math.abs(dx) && Math.abs(dy) > 8) {
        pointerRef.current = null;
        return;
      }

      if (Math.abs(dx) <= Math.abs(dy) || Math.abs(dx) < 6) return;

      state.dragging = true;
      setDragging(true);
      suppressClickRef.current = true;
      try {
        event.currentTarget.setPointerCapture?.(event.pointerId);
      } catch {
        // Synthetic pointer events have no active pointer to capture.
      }
    }

    const limit = layout.compact ? 110 : 190;
    dragX.set(Math.max(-limit, Math.min(limit, dx * 0.55)));
  }

  function finishPointer(event: ReactPointerEvent<HTMLDivElement>, cancelled: boolean) {
    const state = pointerRef.current;
    if (!state || state.id !== event.pointerId) return;
    pointerRef.current = null;

    try {
      if (event.currentTarget.hasPointerCapture?.(event.pointerId)) {
        event.currentTarget.releasePointerCapture?.(event.pointerId);
      }
    } catch {
      // Ignore capture errors from synthetic pointers.
    }

    if (!state.dragging) return;

    const dx = event.clientX - state.startX;
    const dt = Math.max(1, performance.now() - state.startT);
    const velocity = Math.abs(dx) / dt;
    const threshold = Math.min(96, Math.max(40, layout.activeWidth * 0.12));

    if (!cancelled && (Math.abs(dx) >= threshold || (velocity > 0.5 && Math.abs(dx) > 18))) {
      step(dx < 0 ? 1 : -1);
    }

    if (reduceMotion) {
      dragX.set(0);
    } else {
      dragAnimationRef.current = animate(dragX, 0, {
        duration: 0.34,
        ease: [0.22, 1, 0.36, 1],
      });
    }

    setDragging(false);
    clearSuppressTimer();
    suppressTimerRef.current = window.setTimeout(() => {
      suppressClickRef.current = false;
      suppressTimerRef.current = null;
    }, 60);
  }

  function onWheelKeyDown(event: ReactKeyboardEvent<HTMLDivElement>) {
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      step(-1);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      step(1);
    }
  }

  function handleCardClick(event: ReactMouseEvent<HTMLButtonElement>, index: number) {
    if (suppressClickRef.current) {
      event.preventDefault();
      return;
    }

    if (index === active) {
      setPreviewIndex(index);
      setPreviewOpen(true);
    } else {
      setActive(index);
    }
  }

  return (
    <motion.div
      ref={rootRef}
      role="region"
      aria-roledescription="carousel"
      aria-label={label}
      initial={reduceMotion ? false : { opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={reduceMotion ? { duration: 0 } : { duration: 0.4, delay: 0.08 }}
      className={cn("relative w-full", className)}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setFocused(true)}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
          setFocused(false);
        }
      }}
      onKeyDown={onWheelKeyDown}
    >
      <div
        ref={viewportRef}
        className={cn(
          "relative w-full touch-pan-y overflow-hidden select-none",
          dragging ? "cursor-grabbing" : "cursor-grab",
        )}
        style={{ touchAction: "pan-y" }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={(event) => finishPointer(event, false)}
        onPointerCancel={(event) => finishPointer(event, true)}
      >
        <motion.div
          style={{ x: dragX, columnGap: layout.gap }}
          className="flex w-full items-center justify-center"
        >
          {windowItems.map(({ item, index }) => {
            const isActive = index === active;

            return (
              <motion.div
                key={`${item.label}-${index}`}
                className={cn(
                  "relative shrink-0 overflow-hidden rounded-[1.5rem] border bg-surface-muted transition-colors duration-300",
                  isActive ? "border-border-strong" : "border-border",
                )}
                initial={false}
                animate={{
                  width: isActive ? layout.activeWidth : layout.inactiveWidth,
                  height: layout.cardHeight,
                }}
                transition={
                  reduceMotion ? { duration: 0 } : { duration: 0.46, ease: [0.22, 1, 0.36, 1] }
                }
              >
                <button
                  type="button"
                  onClick={(event) => handleCardClick(event, index)}
                  aria-label={isActive ? `Open preview of ${item.label}` : `Show ${item.label}`}
                  aria-current={isActive ? "true" : undefined}
                  className="group/card absolute inset-0 block h-full w-full overflow-hidden text-left focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring focus-visible:outline-none"
                >
                  {item.src ? (
                    <Image
                      src={item.src}
                      alt={item.alt}
                      fill
                      draggable={false}
                      sizes="(max-width: 640px) 72vw, (max-width: 1040px) 50vw, 520px"
                      className={cn(
                        "pointer-events-none object-cover select-none transition-transform duration-700 ease-out",
                        isActive && "group-hover/card:scale-[1.025]",
                      )}
                    />
                  ) : (
                    <WovenPlaceholder className="absolute inset-0" />
                  )}

                  <span
                    aria-hidden="true"
                    className="absolute inset-0 bg-black/10 dark:bg-black/25"
                  />
                  <span
                    aria-hidden="true"
                    className={cn(
                      "absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent transition-opacity duration-500",
                      isActive ? "opacity-100" : "opacity-0",
                    )}
                  />

                  <span
                    aria-hidden="true"
                    className={cn(
                      "absolute top-4 right-4 flex size-9 items-center justify-center rounded-full border border-white/25 bg-black/30 text-white backdrop-blur-md transition-opacity duration-300 sm:top-5 sm:right-5",
                      isActive ? "opacity-100" : "opacity-0",
                    )}
                  >
                    <Maximize2 className="size-4" />
                  </span>

                  <span
                    className={cn(
                      "absolute inset-x-0 bottom-0 flex flex-col justify-end p-5 transition-[opacity,transform] duration-300 ease-out sm:p-7",
                      isActive
                        ? "translate-y-0 opacity-100"
                        : "pointer-events-none translate-y-2 opacity-0",
                    )}
                  >
                    {item.meta ? (
                      <span className="text-[10px] font-medium tracking-[0.14em] text-white/75 uppercase sm:text-[11px]">
                        {item.meta}
                      </span>
                    ) : null}
                    <span className="mt-2 font-display text-2xl leading-tight text-white sm:text-4xl">
                      {item.label}
                    </span>
                  </span>
                </button>
              </motion.div>
            );
          })}
        </motion.div>
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
        {items.map((item, index) => (
          <button
            key={`${item.label}-${index}-dot`}
            type="button"
            aria-label={`Show ${item.label}`}
            aria-current={index === active ? "true" : undefined}
            onClick={() => setActive(index)}
            className={cn(
              "h-1.5 rounded-full transition-all duration-300",
              index === active
                ? "w-6 bg-foreground"
                : "w-1.5 bg-foreground/25 hover:bg-foreground/45",
            )}
          />
        ))}
      </div>

      <Dialog open={previewOpen} onOpenChange={setPreviewOpen}>
        {previewItem ? (
          <DialogContent
            showCloseButton={false}
            overlayClassName="lightbox-overlay z-[200] bg-overlay/75 backdrop-blur-[3px]"
            className="lightbox-content z-[200] max-h-[92dvh] w-[calc(100%-1.5rem)] max-w-5xl overflow-hidden rounded-[1.75rem] border-border bg-surface p-0 shadow-lifted"
          >
            <DialogClose asChild>
              <button
                type="button"
                aria-label="Close preview"
                className="absolute top-4 right-4 z-10 inline-flex size-10 items-center justify-center rounded-full border border-border bg-background/85 text-foreground shadow-soft backdrop-blur-md transition-colors hover:bg-surface-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none md:top-5 md:right-5"
              >
                <X className="size-4" aria-hidden="true" />
              </button>
            </DialogClose>

            <div
              data-lenis-prevent
              className="grid max-h-[92dvh] overflow-y-auto overscroll-contain md:h-[min(76dvh,600px)] md:max-h-none md:grid-cols-[minmax(0,1.28fr)_minmax(0,0.92fr)] md:overflow-hidden"
            >
              <div className="relative aspect-[4/3] min-h-[13rem] overflow-hidden bg-surface-muted md:aspect-auto md:h-full md:min-h-0">
                {previewItem.src ? (
                  <Image
                    src={previewItem.src}
                    alt={previewItem.alt}
                    fill
                    priority
                    sizes="(min-width: 768px) 600px, 100vw"
                    className="object-cover"
                  />
                ) : (
                  <WovenPlaceholder label={previewItem.alt} />
                )}
              </div>

              <div className="flex min-h-0 flex-col justify-between gap-8 bg-surface p-6 sm:p-8 md:h-full md:overflow-y-auto md:p-9">
                <div>
                  {previewItem.meta ? (
                    <p className="pr-10 text-[10px] font-semibold tracking-[0.2em] text-muted-foreground uppercase">
                      {previewItem.meta}
                    </p>
                  ) : null}
                  <DialogTitle className="mt-3 pr-6 font-display text-3xl leading-[0.98] tracking-[-0.03em] sm:text-4xl">
                    {previewItem.label}
                  </DialogTitle>
                  <DialogDescription className="mt-4 text-sm leading-relaxed text-muted-foreground">
                    {previewItem.description ||
                      "A natural-fibre piece from the CANAVEDA collection."}
                  </DialogDescription>
                  {previewItem.detail ? (
                    <p className="mt-6 inline-flex items-center rounded-full border border-border px-3.5 py-1.5 text-sm font-medium text-foreground">
                      {previewItem.detail}
                    </p>
                  ) : null}
                </div>

                <div className="flex flex-col gap-3">
                  {previewItem.href ? (
                    <Button asChild size="lg" className="w-full">
                      <Link href={previewItem.href}>
                        View product
                        <ArrowRight className="size-4" aria-hidden="true" />
                      </Link>
                    </Button>
                  ) : null}
                  <DialogClose asChild>
                    <Button variant="outline" size="lg" className="w-full">
                      Close preview
                    </Button>
                  </DialogClose>
                </div>
              </div>
            </div>
          </DialogContent>
        ) : null}
      </Dialog>
    </motion.div>
  );
}
