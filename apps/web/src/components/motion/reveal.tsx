"use client";

import { useEffect, useRef, type ReactNode } from "react";

type RevealProps = {
  children: ReactNode;
  className?: string;
  /** Delay in seconds for staggered intros. */
  delay?: number;
  /** Vertical travel in px. Keep small. */
  y?: number;
  /** Horizontal travel in px. Keep small. */
  x?: number;
  /** Animate on mount (for above-the-fold) instead of waiting for scroll. */
  immediate?: boolean;
};

/**
 * Small, professional reveal with a tiny overshoot. Content is visible by
 * default and only below-the-fold content is prepared for animation, so a
 * reload at any scroll position never leaves a section stuck or invisible.
 */
export function Reveal({
  children,
  className,
  delay = 0,
  y = 10,
  x = 0,
  immediate = false,
}: RevealProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = ref.current;

    if (!element || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    let observer: IntersectionObserver | null = null;
    let timeout = 0;

    const show = () => {
      observer?.disconnect();
      observer = null;
      window.clearTimeout(timeout);
      element.style.transitionDelay = `${delay}s`;
      element.style.opacity = "1";
      element.style.transform = "none";
    };

    const prepare = () => {
      const bounds = element.getBoundingClientRect();
      const inView = bounds.top < window.innerHeight && bounds.bottom > 0;

      // Never hide content that is already on screen or explicitly immediate.
      if (immediate || inView) return;

      // Without an observer the safest state is visible, not hidden.
      if (!("IntersectionObserver" in window)) return;

      element.style.opacity = "0";
      element.style.transform = `translate3d(${x}px, ${y}px, 0)`;

      observer = new IntersectionObserver(
        (entries) => {
          if (entries.some((entry) => entry.isIntersecting)) show();
        },
        { rootMargin: "0px 0px -8% 0px" },
      );
      observer.observe(element);

      // Failsafe: if observation never reports (for example after an unusual
      // scroll restoration), reveal anyway rather than leaving a blank block.
      timeout = window.setTimeout(show, 4000);
    };

    // Check once now and once after the first frame so browser scroll
    // restoration and Lenis settling are both accounted for.
    prepare();
    let frame = 0;
    if (element.style.opacity === "0") {
      frame = window.requestAnimationFrame(() => {
        const bounds = element.getBoundingClientRect();
        if (bounds.top < window.innerHeight && bounds.bottom > 0) show();
      });
    }

    return () => {
      observer?.disconnect();
      window.clearTimeout(timeout);
      window.cancelAnimationFrame(frame);
    };
  }, [delay, immediate, x, y]);

  return (
    <div
      ref={ref}
      className={className}
      style={{
        transitionProperty: "opacity, transform",
        transitionDuration: "700ms",
        transitionTimingFunction: "cubic-bezier(0.22, 1, 0.36, 1)",
      }}
    >
      {children}
    </div>
  );
}
