"use client";

import { Button, Container } from "@canaveda/ui";
import { ArrowRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

import { Reveal } from "@/components/motion/reveal";

type HeroSlide = {
  name: string;
  scientific: string;
  description: string;
  image: string;
  alt: string;
  imageWidth?: number;
  imageHeight?: number;
  /** Extra contrast treatment for pale illustrations. */
  imageClassName?: string;
  href: string;
};

const slides: HeroSlide[] = [
  {
    name: "Hemp",
    scientific: "Cannabis sativa",
    description: "A strong, versatile bast fibre at the centre of CANAVEDA's material work.",
    image: "/brand/hemp.svg",
    alt: "Illustration of a hemp plant",
    imageWidth: 850,
    imageHeight: 790,
    href: "/shop?material=hemp",
  },
  {
    name: "Nettle",
    scientific: "Girardinia diversifolia",
    description: "A Himalayan bast fibre valued for its fine hand and quiet resilience.",
    image: "/brand/nettle-illustration.svg",
    alt: "Illustration of a nettle plant",
    imageWidth: 540,
    imageHeight: 430,
    href: "/shop?material=nettle",
  },
  {
    name: "Flax",
    scientific: "Linum usitatissimum",
    description: "The plant behind linen — crisp, absorbent and made to soften with wear.",
    image: "/brand/flax.svg",
    alt: "Illustration of a flax plant in flower",
    imageWidth: 467,
    imageHeight: 930,
    href: "/shop?material=flax",
  },
  {
    name: "Banana",
    scientific: "Musa spp.",
    description:
      "A soft leaf fibre recovered from banana stems, woven into light, breathable cloth.",
    image: "/brand/banana.svg",
    alt: "Illustration of a bunch of bananas",
    imageWidth: 617,
    imageHeight: 641,
    href: "/shop?material=banana",
  },
  {
    name: "Cotton",
    scientific: "Gossypium hirsutum",
    description: "Soft, breathable and familiar — an everyday fibre with a clean, natural hand.",
    image: "/brand/cotton.svg",
    alt: "Illustration of cotton bolls on a stem",
    imageWidth: 376,
    imageHeight: 574,
    imageClassName:
      "contrast-[1.35] saturate-[1.45] brightness-[0.92] dark:brightness-[1.15] dark:contrast-[1.15]",
    href: "/shop?material=cotton",
  },
  {
    name: "Wool",
    scientific: "Ovis aries",
    description: "Warm, resilient and naturally insulating, spun for cool-weather layers.",
    image: "/brand/wool.svg",
    alt: "Illustration of a ball of wool with a knitting needle",
    imageWidth: 844,
    imageHeight: 972,
    href: "/shop?material=wool",
  },
];

const AUTOPLAY_MS = 10000;

export function HeroCarousel() {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [focused, setFocused] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(false);
  const touchStartX = useRef<number | null>(null);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduceMotion(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    const update = () => setHidden(document.hidden);
    update();
    document.addEventListener("visibilitychange", update);
    return () => document.removeEventListener("visibilitychange", update);
  }, []);

  useEffect(() => {
    if (paused || focused || hidden || reduceMotion) return;

    const id = window.setInterval(() => {
      setActive((i) => (i + 1) % slides.length);
    }, AUTOPLAY_MS);

    return () => window.clearInterval(id);
  }, [active, paused, focused, hidden, reduceMotion]);

  const go = (dir: number) => setActive((i) => (i + dir + slides.length) % slides.length);

  const slide = slides[active] ?? slides[0]!;

  function onTouchStart(event: React.TouchEvent) {
    touchStartX.current = event.touches[0]?.clientX ?? null;
    setPaused(true);
  }

  function onTouchEnd(event: React.TouchEvent) {
    const start = touchStartX.current;
    touchStartX.current = null;
    setPaused(false);
    if (start === null) return;

    const end = event.changedTouches[0]?.clientX ?? start;
    const delta = end - start;
    if (Math.abs(delta) > 40) go(delta < 0 ? 1 : -1);
  }

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Featured natural fibres"
      className="relative h-[calc(100svh-6.5rem)] min-h-[34rem] overflow-hidden bg-background sm:h-[calc(100svh-4rem)]"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
    >
      {/* Soft fibre-tinted backdrop. It keeps the hero from reading as a flat white field. */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0">
        <div
          className="absolute top-1/2 left-1/2 h-[min(86vh,44rem)] w-[min(86vh,44rem)] -translate-x-1/2 -translate-y-1/2 rounded-full blur-3xl"
          style={{
            background:
              "radial-gradient(circle, color-mix(in srgb, var(--color-accent-fill) 30%, transparent) 0%, color-mix(in srgb, var(--color-accent-fill) 12%, transparent) 46%, transparent 72%)",
          }}
        />
        <div
          className="absolute inset-x-0 bottom-0 h-40"
          style={{
            background:
              "linear-gradient(to top, color-mix(in srgb, var(--color-accent-fill) 10%, transparent), transparent)",
          }}
        />
      </div>

      {/* Illustrations sit below the copy layer so the title and description always stay clear. */}
      <div className="pointer-events-none absolute inset-0 z-10">
        {slides.map((s, i) => {
          const isActive = i === active;
          return (
            <div
              key={s.name}
              aria-hidden={!isActive}
              className={`absolute inset-0 transition-opacity duration-500 ease-out ${
                isActive ? "opacity-100" : "opacity-0"
              }`}
            >
              <div
                key={`${s.name}-${isActive ? `active-${active}` : "idle"}`}
                className={isActive ? "hero-image h-full w-full" : "h-full w-full"}
              >
                <Image
                  src={s.image}
                  alt={s.alt}
                  width={s.imageWidth ?? 808}
                  height={s.imageHeight ?? 755}
                  priority
                  unoptimized
                  className={`pointer-events-none h-full w-full object-contain px-3 pt-40 pb-48 select-none drop-shadow-[0_20px_32px_rgba(32,41,27,0.18)] sm:px-[10%] sm:pt-36 sm:pb-48 lg:px-[16%] lg:pt-32 lg:pb-48 dark:brightness-[1.1] dark:saturate-[1.05] dark:drop-shadow-[0_26px_46px_rgba(0,0,0,0.5)] ${
                    s.imageClassName ?? ""
                  }`}
                />
              </div>
            </div>
          );
        })}
      </div>

      {/* Text overlay, aligned to the same global container as the header. */}
      <div className="pointer-events-none absolute inset-0 z-40">
        <Container className="flex h-full flex-col justify-between pt-5 pb-5 sm:pt-8 sm:pb-9 lg:pt-10 lg:pb-10">
          <div className="flex items-start justify-between gap-4">
            <div className="pointer-events-auto min-w-0 max-w-[66%] sm:max-w-[58%] lg:max-w-[48%]">
              <Reveal immediate y={8} delay={0.05}>
                <p className="text-lg font-medium italic tracking-[0.08em] text-foreground/80 sm:text-xl lg:text-2xl">
                  {slide.scientific}
                </p>
              </Reveal>
              <Reveal immediate y={12} delay={0.09}>
                <h1 className="mt-1 font-display text-6xl leading-[0.86] tracking-[-0.045em] text-foreground sm:text-7xl lg:text-8xl xl:text-[9rem]">
                  {slide.name}
                </h1>
              </Reveal>
            </div>

            <div className="pointer-events-auto flex shrink-0 items-center gap-3">
              {slides.map((s, i) => (
                <button
                  key={s.name}
                  type="button"
                  aria-label={`Go to ${s.name}`}
                  aria-current={i === active ? "true" : undefined}
                  onClick={() => setActive(i)}
                  className={`block h-1.5 rounded-full transition-all duration-300 ${
                    i === active
                      ? "w-6 bg-foreground"
                      : "w-1.5 bg-foreground/25 hover:bg-foreground/45"
                  }`}
                />
              ))}
              <span className="ml-1 hidden text-[11px] tracking-[0.14em] text-muted-foreground tabular-nums sm:inline">
                <span className="text-foreground">0{active + 1}</span> / 0{slides.length}
              </span>
              <span className="sr-only" aria-live="polite">
                {slide.name}
              </span>
            </div>
          </div>

          <div className="pointer-events-auto ml-auto flex max-w-[24rem] flex-col items-end gap-5 text-right sm:max-w-md lg:max-w-lg">
            <Reveal immediate y={10} delay={0.13}>
              <p className="text-base leading-relaxed font-medium text-foreground/90 sm:text-lg lg:text-xl">
                {slide.description}
              </p>
            </Reveal>
            <Reveal immediate y={9} delay={0.17}>
              <Button asChild size="lg" className="group/cta rounded-full px-9 shadow-soft">
                <Link href={slide.href}>
                  See product
                  <ArrowRight
                    className="size-4 transition-transform duration-300 group-hover/cta:translate-x-0.5"
                    aria-hidden="true"
                  />
                </Link>
              </Button>
            </Reveal>
          </div>
        </Container>
      </div>
    </section>
  );
}
