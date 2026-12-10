"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { X, Search, ArrowRight } from "lucide-react";

const defaultNav = [
  { label: "About", href: "/about" },
  { label: "Natural Fibers", href: "/natural-fibers" },
  { label: "Technology & IP", href: "/technology" },
  { label: "Products", href: "/products" },
  { label: "Applications", href: "/applications" },
  { label: "R&D Lab", href: "/rd-lab" },
  { label: "Commercialization", href: "/commercialization" },
  { label: "News", href: "/news" },
];

// Only these four links appear in the desktop navbar.
const NAVBAR_HREFS = ["/about", "/natural-fibers", "/technology", "/products"];

export function Header({ navLinks }: { navLinks?: { label: string; href: string }[] }) {
  const links = navLinks && navLinks.length ? navLinks : defaultNav;
  const matched = NAVBAR_HREFS.map((href) => links.find((l) => l.href === href)).filter(
    Boolean
  ) as { label: string; href: string }[];
  const navbarLinks = matched.length === 4 ? matched : links.slice(0, 4);

  const [scrolled, setScrolled] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [q, setQ] = useState("");
  const headerRef = useRef<HTMLElement | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const pathname = usePathname();
  const router = useRouter();

  const isActive = (href: string) =>
    pathname === href || (href !== "/" && pathname.startsWith(href));

  useEffect(() => {
    let frame = 0;
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => setScrolled(window.scrollY > 8));
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  useEffect(() => {
    const closeOnOutside = (event: PointerEvent) => {
      if (!headerRef.current?.contains(event.target as Node)) {
        setSearchOpen(false);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setSearchOpen(false);
        searchInputRef.current?.blur();
      }
    };
    document.addEventListener("pointerdown", closeOnOutside);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", closeOnOutside);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  useEffect(() => {
    setSearchOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!searchOpen) return;
    const timer = window.setTimeout(() => searchInputRef.current?.focus(), 140);
    return () => window.clearTimeout(timer);
  }, [searchOpen]);

  const onSearch = (event: React.FormEvent) => {
    event.preventDefault();
    const term = q.trim();
    if (!term) {
      searchInputRef.current?.focus();
      return;
    }
    setSearchOpen(false);
    router.push(`/products?q=${encodeURIComponent(term)}`);
  };

  return (
    <header
      ref={headerRef}
      className={`site-header${scrolled ? " is-scrolled" : ""}`}
    >
      <div className="site-header__inner">
        <Link href="/" className="brand" aria-label="Canaveda home">
          <Image
            src="/logo/canaveda-icon.png"
            alt="Canaveda"
            width={320}
            height={320}
            className="brand__mark"
            priority
          />
          <span className="brand__text">CANAVEDA</span>
        </Link>

        <nav className="nav-links" aria-label="Primary navigation">
          {navbarLinks.map((l) => (
            <Link
              key={`${l.href}-${l.label}`}
              href={l.href}
              aria-current={isActive(l.href) ? "page" : undefined}
              className={`nav-link${isActive(l.href) ? " is-active" : ""}`}
            >
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="nav-actions">
          <button
            type="button"
            aria-label={searchOpen ? "Close search" : "Open search"}
            aria-expanded={searchOpen}
            aria-controls="header-search-panel"
            onClick={() => setSearchOpen((value) => !value)}
            className={`nav-icon-btn${searchOpen ? " is-open" : ""}`}
          >
            {searchOpen ? <X size={18} /> : <Search size={18} />}
          </button>
          <Link href="/partnerships" className="btn-primary nav-cta">
            Partner With Us <ArrowRight size={15} />
          </Link>
        </div>
      </div>

      <div
        id="header-search-panel"
        className={`header-search${searchOpen ? " is-open" : ""}`}
        role="search"
      >
        <form onSubmit={onSearch} className="header-search__row">
          <div className="header-search__field">
            <Search size={17} aria-hidden />
            <input
              ref={searchInputRef}
              type="search"
              value={q}
              onChange={(event) => setQ(event.target.value)}
              placeholder="Search products, technologies, fibers…"
              aria-label="Search the site"
            />
            {q && (
              <button
                type="button"
                className="header-search__clear"
                aria-label="Clear search"
                onClick={() => {
                  setQ("");
                  searchInputRef.current?.focus();
                }}
              >
                <X size={14} />
              </button>
            )}
          </div>
          <button type="submit" className="btn-primary header-search__submit">
            Search
          </button>
        </form>
        <p className="header-search__hint">
          Search products, technologies and fibers · press Esc to close
        </p>
      </div>
    </header>
  );
}
