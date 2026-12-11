import Link from "next/link";
import Image from "next/image";
import { Linkedin, Instagram, Youtube, Mail, MapPin, ArrowRight } from "lucide-react";
import { site as siteData } from "@/data/site";

const defaultNav = [
  { label: "About", href: "/about" },
  { label: "Natural Fibers", href: "/natural-fibers" },
  { label: "Technology & IP", href: "/technology" },
  { label: "Products", href: "/products" },
  { label: "Applications", href: "/applications" },
  { label: "R&D Lab", href: "/rd-lab" },
  { label: "Commercialization", href: "/commercialization" },
  { label: "Partnerships", href: "/partnerships" },
  { label: "News", href: "/news" },
  { label: "Contact", href: "/contact" },
];

// Curated footer groups keep the footer from mirroring the header nav. Labels
// still come from the CMS menu when available.
const PLATFORM_LINKS = [
  { href: "/natural-fibers", label: "Natural Fibers" },
  { href: "/technology", label: "Technology & IP" },
  { href: "/products", label: "Products" },
  { href: "/applications", label: "Applications" },
];
const COMPANY_LINKS = [
  { href: "/about", label: "About" },
  { href: "/rd-lab", label: "R&D Lab" },
  { href: "/commercialization", label: "Commercialization" },
  { href: "/news", label: "News" },
];

export function Footer({ site, nav }: { site?: any; nav?: {label:string;href:string}[] }) {
  const links = nav && nav.length ? nav : defaultNav;

  // Build a label lookup and collapse duplicate rows (old seeds could insert
  // the same menu multiple times).
  const labelByHref = new Map<string, string>();
  for (const link of links) {
    if (link?.href && link?.label && !labelByHref.has(link.href)) {
      labelByHref.set(link.href, link.label);
    }
  }
  const withLabel = (item: { href: string; label: string }) => ({
    href: item.href,
    label: labelByHref.get(item.href) || item.label,
  });
  const platform = PLATFORM_LINKS.map(withLabel);
  const company = COMPANY_LINKS.map(withLabel);

  const s = {
    name: "CANAVEDA",
    tagline: "Inspired by Nature, Made for Life",
    description: "A natural-fiber research and development company building next-generation materials, textiles and products.",
    email: "info@canaveda.com",
    address: "Natural Fiber Innovation",
    ...(site || {}),
  };

  return (
    <footer className="bg-forest text-cream/90">
      <div className="container-shell py-14 md:py-18">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-4">
            <Link href="/" className="flex items-center gap-3" aria-label="Canaveda home">
              <Image src="/logo/logo.jpeg" alt="Canaveda logo" width={54} height={54} className="h-12 w-12 object-contain" />
              <span className="font-heading text-2xl font-bold tracking-[0.08em] text-cream">{s.name}</span>
            </Link>
            <p className="mt-6 max-w-sm text-[0.93rem] leading-7 text-cream/70">{s.description}</p>

            <ul className="mt-6 space-y-3 text-[0.88rem] text-cream/70">
              <li className="flex gap-3"><MapPin size={16} className="mt-0.5 shrink-0 text-sand" /><span>{s.address}</span></li>
              <li className="flex gap-3"><Mail size={16} className="mt-0.5 shrink-0 text-sand" /><a href={`mailto:${s.email}`} className="hover:text-cream">{s.email}</a></li>
            </ul>

            <div className="mt-6 flex gap-3">
              {[
                { Icon: Linkedin, label: "LinkedIn", href: siteData.socials.linkedin },
                { Icon: Instagram, label: "Instagram", href: siteData.socials.instagram },
                { Icon: Youtube, label: "YouTube", href: siteData.socials.youtube },
              ].map(({ Icon, label, href }) => (
                <a key={label} href={href} target="_blank" rel="noreferrer" aria-label={label} className="footer-social inline-flex h-10 w-10 items-center justify-center rounded-full border border-cream/20 text-cream/75 transition-colors hover:bg-cream/10 hover:text-cream">
                  <Icon size={17} />
                </a>
              ))}
            </div>
          </div>

          <div className="lg:col-span-2">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-sand">Platform</p>
            <ul className="mt-5 space-y-2.5">
              {platform.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="footer-link inline-flex text-[0.88rem] text-cream/70 transition-colors hover:text-cream">{l.label}</Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-2">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-sand">Company</p>
            <ul className="mt-5 space-y-2.5">
              {company.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="footer-link inline-flex text-[0.88rem] text-cream/70 transition-colors hover:text-cream">{l.label}</Link>
                </li>
              ))}
              <li>
                <Link href="/partnerships" className="footer-link inline-flex text-[0.88rem] text-cream/70 transition-colors hover:text-cream">
                  {labelByHref.get("/partnerships") || "Partnerships"}
                </Link>
              </li>
              <li>
                <Link href="/contact" className="footer-link inline-flex text-[0.88rem] text-cream/70 transition-colors hover:text-cream">
                  {labelByHref.get("/contact") || "Contact"}
                </Link>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-4">
            <Link href="/partnerships" className="group relative block aspect-[4/3] overflow-hidden rounded-2xl">
              <Image
                src="https://images.unsplash.com/photo-1464226184884-fa280b87c399?auto=format&fit=crop&w=1200&q=80"
                alt="Natural fiber field"
                fill
                sizes="(max-width:1024px) 100vw, 33vw"
                className="object-cover transition-transform duration-700 group-hover:scale-[1.04]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-forest via-forest/50 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-5">
                <p className="font-heading text-lg text-cream">Build with natural fibers.</p>
                <p className="mt-1 text-sm text-cream/70">Explore product development and research collaboration.</p>
                <span className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-sand group-hover:text-cream">
                  Partner With Us <ArrowRight size={15} />
                </span>
              </div>
            </Link>
          </div>
        </div>
      </div>

      <div className="border-t border-cream/10">
        <div className="container-shell flex flex-col gap-3 py-5 text-xs text-cream/50 md:flex-row md:items-center md:justify-between">
          <p>© {new Date().getFullYear()} {s.name}. All rights reserved.</p>
          <div className="flex gap-5">
            <Link href="/privacy-policy" className="hover:text-cream/80">Privacy Policy</Link>
            <Link href="/terms" className="hover:text-cream/80">Terms &amp; Conditions</Link>
            <Link href="/admin/login" className="hover:text-cream/80">Admin</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
