"use client";

import { Button, cn } from "@canaveda/ui";
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from "framer-motion";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

import { Reveal } from "@/components/motion/reveal";

export type MaterialTimelineItem = {
  id: string;
  slug: string;
  name: string;
  family: string;
  copy: string;
  source: string;
  character: string;
  bestFor: string;
  productCount: number;
  image: { src: string; alt: string };
};

type MaterialFigureProps = {
  item: MaterialTimelineItem;
  index: number;
  total: number;
  active: boolean;
};

function MaterialFigure({ item, index, total, active }: MaterialFigureProps) {
  const ref = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const y = useTransform(scrollYProgress, [0, 1], ["-4%", "4%"]);

  return (
    <div
      ref={ref}
      className={cn(
        "group relative overflow-hidden rounded-[2rem] border bg-surface shadow-soft transition-colors duration-500",
        active ? "border-border-strong" : "border-border",
      )}
    >
      <div className="relative aspect-[4/5] overflow-hidden sm:aspect-[5/4] lg:aspect-[4/5]">
        <motion.div
          style={reduceMotion ? undefined : { y }}
          className="absolute inset-x-0 -inset-y-[6%]"
        >
          <Image
            src={item.image.src}
            alt={item.image.alt}
            fill
            sizes="(min-width: 1024px) 42vw, (min-width: 640px) 82vw, 92vw"
            className="object-cover transition-transform duration-[1400ms] ease-out group-hover:scale-[1.035]"
          />
        </motion.div>
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-overlay/60 via-overlay/5 to-transparent"
        />
        <span className="absolute top-4 left-4 inline-flex items-center rounded-full border border-white/20 bg-overlay/35 px-3 py-1 text-[10px] font-medium tracking-[0.14em] text-white uppercase backdrop-blur-md sm:top-5 sm:left-5">
          {item.family}
        </span>
        <span className="absolute right-4 bottom-4 text-[11px] font-medium tracking-[0.18em] text-white tabular-nums sm:right-5 sm:bottom-5">
          {String(index + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}
        </span>
      </div>
    </div>
  );
}

export function MaterialsTimeline({ items }: { items: MaterialTimelineItem[] }) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const [activeSlug, setActiveSlug] = useState(items[0]?.slug ?? "");
  const reduceMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: wrapperRef,
    offset: ["start 45%", "end 55%"],
  });
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 140,
    damping: 28,
    mass: 0.35,
  });
  const progress = reduceMotion ? scrollYProgress : smoothProgress;

  useEffect(() => {
    const root = wrapperRef.current;
    if (!root) return;
    const sections = Array.from(root.querySelectorAll<HTMLElement>("[data-material-section]"));
    if (sections.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const slug = entry.target.getAttribute("data-material-slug");
            if (slug) setActiveSlug(slug);
          }
        }
      },
      { rootMargin: "-42% 0px -45% 0px", threshold: 0 },
    );

    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, [items.length]);

  return (
    <div
      ref={wrapperRef}
      className="relative mx-auto max-w-[1440px] overflow-x-clip px-5 pb-4 sm:px-8 lg:px-10 lg:pb-8"
    >
      {/* Scroll-progress rail */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 bottom-0 left-8 w-[2px] bg-foreground/10 sm:left-12 lg:left-1/2 lg:-translate-x-1/2"
      >
        <motion.div
          style={{ scaleY: progress }}
          className="h-full w-full origin-top bg-foreground/75"
        />
      </div>

      <div>
        {items.map((material, index) => {
          const imageLeft = index % 2 === 0;
          const active = activeSlug === material.slug;

          return (
            <section
              key={material.id}
              id={material.slug}
              data-material-section
              data-material-slug={material.slug}
              aria-labelledby={`material-${material.slug}`}
              className="relative scroll-mt-32 py-11 sm:scroll-mt-24 sm:py-16 lg:py-20"
            >
              {/* Connector from the rail to the row */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute top-14 left-8 h-[2px] w-7 bg-foreground/50 transition-[opacity,transform] duration-500 ease-out sm:top-16 sm:left-12 sm:w-12 lg:top-1/2 lg:left-1/2 lg:hidden"
                style={{
                  opacity: active ? 1 : 0.22,
                  transform: active ? "scaleX(1)" : "scaleX(0.55)",
                  transformOrigin: "left",
                }}
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 hidden h-[2px] w-10 bg-foreground/50 transition-[opacity,transform] duration-500 ease-out lg:block"
                style={{
                  left: imageLeft ? "50%" : "calc(50% - 2.5rem)",
                  opacity: active ? 1 : 0.22,
                  transform: active ? "scaleX(1)" : "scaleX(0.55)",
                  transformOrigin: imageLeft ? "left" : "right",
                }}
              />

              <div className="grid items-center gap-8 pl-10 sm:pl-16 lg:grid-cols-2 lg:gap-x-20 lg:pl-0">
                <Reveal
                  y={0}
                  x={imageLeft ? -26 : 26}
                  className={imageLeft ? "lg:order-1" : "lg:order-2"}
                >
                  <MaterialFigure
                    item={material}
                    index={index}
                    total={items.length}
                    active={active}
                  />
                </Reveal>

                <Reveal
                  y={0}
                  x={imageLeft ? 26 : -26}
                  delay={0.06}
                  className={imageLeft ? "lg:order-2" : "lg:order-1"}
                >
                  <div className="max-w-xl">
                    <div className="flex items-center gap-3 text-[11px] font-semibold tracking-[0.2em] uppercase">
                      <span className="text-foreground tabular-nums">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <span aria-hidden="true" className="h-px w-7 bg-border-strong" />
                      <span className="text-muted-foreground">{material.family}</span>
                    </div>

                    <h2
                      id={`material-${material.slug}`}
                      className="mt-5 font-display text-[2.75rem] leading-[0.9] tracking-[-0.04em] text-foreground sm:text-6xl xl:text-7xl"
                    >
                      {material.name}
                    </h2>

                    <p className="mt-6 text-base leading-relaxed text-foreground/80 sm:text-lg">
                      {material.copy}
                    </p>

                    <dl className="mt-8 grid grid-cols-2 gap-x-6 gap-y-5 border-t border-border pt-6">
                      {[
                        ["Source", material.source],
                        ["Character", material.character],
                        ["Best for", material.bestFor],
                        [
                          "Catalogue",
                          `${material.productCount} ${
                            material.productCount === 1 ? "product" : "products"
                          }`,
                        ],
                      ].map(([label, value]) => (
                        <div key={label}>
                          <dt className="text-[10px] font-semibold tracking-[0.16em] text-muted-foreground uppercase">
                            {label}
                          </dt>
                          <dd className="mt-1.5 text-sm leading-snug text-foreground">{value}</dd>
                        </div>
                      ))}
                    </dl>

                    <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-3">
                      <Button asChild variant="outline" size="lg" className="px-7">
                        <Link href={`/shop?material=${material.slug}`}>
                          Shop {material.name.toLowerCase()}
                          <ArrowRight className="size-4" aria-hidden="true" />
                        </Link>
                      </Button>
                      <Link
                        href={`/materials/${material.slug}`}
                        className="group/link inline-flex items-center gap-1.5 rounded-full px-2 py-2 text-sm font-medium text-muted-foreground transition-colors duration-200 hover:text-foreground"
                      >
                        Fibre notes
                        <ArrowUpRight
                          className="size-4 transition-transform duration-300 group-hover/link:translate-x-0.5 group-hover/link:-translate-y-0.5"
                          aria-hidden="true"
                        />
                      </Link>
                    </div>
                  </div>
                </Reveal>
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
