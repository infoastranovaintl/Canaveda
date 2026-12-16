"use client";

import { Button, Container, Input } from "@canaveda/ui";
import { Search, ShoppingBag, User, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import { Reveal } from "@/components/motion/reveal";

const navigation = [
  { href: "/shop", label: "Shop" },
  { href: "/collections", label: "Collections" },
  { href: "/materials", label: "Materials" },
  { href: "/about", label: "About" },
];

export function SiteHeader() {
  const [scrolled, setScrolled] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchValue, setSearchValue] = useState("");
  const inputRef = useRef<HTMLInputElement | null>(null);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!searchOpen) return;
    const t = window.setTimeout(() => inputRef.current?.focus(), 50);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSearchOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener("keydown", onKey);
    };
  }, [searchOpen]);

  useEffect(() => {
    setSearchOpen(false);
  }, [pathname]);

  function submitSearch(e: React.FormEvent) {
    e.preventDefault();
    const q = searchValue.trim();
    setSearchOpen(false);
    router.push(q ? `/shop?q=${encodeURIComponent(q)}` : "/shop");
  }

  function isActive(href: string) {
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  return (
    <header
      className={`sticky top-0 z-[100] bg-background/95 backdrop-blur-sm transition-[border-color,box-shadow] duration-300 ${
        scrolled ? "border-b border-border" : "border-b border-transparent"
      }`}
    >
      <Container className="grid grid-cols-2 grid-rows-2 items-center gap-x-3 gap-y-2 py-2.5 sm:h-16 sm:grid-cols-[1fr_auto_1fr] sm:grid-rows-1 sm:gap-6 sm:py-0">
        <nav
          aria-label="Main"
          className="col-start-1 row-start-2 flex items-center gap-3 text-xs sm:row-start-1 sm:gap-5 sm:text-sm"
        >
          {navigation.map((item, i) => {
            const active = isActive(item.href);
            return (
              <Reveal key={item.href} immediate y={7} delay={0.03 * i}>
                <Link
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={`relative py-1 underline underline-offset-[6px] transition-[color,text-decoration-color] duration-200 hover:text-foreground hover:decoration-current ${
                    active
                      ? "text-foreground decoration-current"
                      : "text-muted-foreground decoration-transparent"
                  }`}
                >
                  {item.label}
                </Link>
              </Reveal>
            );
          })}
        </nav>

        <Reveal
          immediate
          y={7}
          delay={0.12}
          className="col-span-2 row-start-1 flex justify-center sm:col-span-1 sm:col-start-2"
        >
          <Link href="/" aria-label="CANAVEDA home">
            <Image
              src="/brand/canaveda-wordmark.svg"
              alt=""
              width={1011}
              height={148}
              priority
              unoptimized
              className="h-5 w-auto transition-[filter,opacity] duration-200 dark:brightness-0 dark:invert sm:h-6"
            />
          </Link>
        </Reveal>

        <Reveal
          immediate
          y={7}
          delay={0.16}
          className="col-start-2 row-start-2 flex items-center justify-self-end gap-1.5 sm:col-start-3 sm:row-start-1 sm:gap-2"
        >
          <button
            type="button"
            aria-label="Open search"
            aria-expanded={searchOpen}
            aria-controls="site-search-popup"
            onClick={() => setSearchOpen((v) => !v)}
            className="btn-fill inline-flex size-8 items-center justify-center rounded-full border border-border-strong bg-transparent text-foreground sm:size-9"
          >
            {searchOpen ? (
              <X className="size-4" aria-hidden="true" />
            ) : (
              <Search className="size-4" aria-hidden="true" />
            )}
          </button>

          <Link
            href="/cart"
            aria-label="Open cart"
            className="btn-fill inline-flex size-8 items-center justify-center rounded-full border border-border-strong bg-transparent text-foreground sm:size-9"
          >
            <ShoppingBag className="size-4" aria-hidden="true" />
          </Link>

          <Link
            href="/account"
            aria-label="Open account"
            className="btn-fill inline-flex size-8 items-center justify-center rounded-full border border-border-strong bg-transparent text-foreground sm:size-9"
          >
            <User className="size-4" aria-hidden="true" />
          </Link>

          <Button asChild variant="outline" size="sm" className="hidden sm:inline-flex">
            <Link href="/shop">Explore products</Link>
          </Button>
        </Reveal>
      </Container>

      {searchOpen ? (
        <div
          id="site-search-popup"
          className="absolute inset-x-0 top-full z-[110] border-b border-border bg-background/98 px-4 py-4 shadow-soft backdrop-blur-sm sm:px-6"
        >
          <form
            onSubmit={submitSearch}
            className="mx-auto flex w-full max-w-2xl items-center gap-3"
          >
            <div className="relative min-w-0 flex-1">
              <Search
                className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden="true"
              />
              <Input
                ref={inputRef}
                type="search"
                value={searchValue}
                onChange={(e) => setSearchValue(e.target.value)}
                placeholder="Search products, fibres, collections..."
                aria-label="Search products"
                className="h-12 rounded-full pr-4 pl-11"
              />
            </div>
            <Button type="submit" variant="outline" size="sm" className="h-12 rounded-full px-6">
              Search
            </Button>
          </form>
        </div>
      ) : null}
    </header>
  );
}
