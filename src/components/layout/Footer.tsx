import Link from "next/link";
import Image from "next/image";
import { Linkedin, Instagram, Youtube, Mail, MapPin, ArrowUpRight } from "lucide-react";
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

export function Footer({ site, nav }: { site?: any; nav?: {label:string;href:string}[] }) {
  const links = nav && nav.length ? nav : defaultNav;
  const s = { name: "CANAVEDA", tagline: "Inspired by Nature, Made for Life", description: "A natural-fiber research and development company building next-generation materials, textiles and products.", email: "info@canaveda.com", address: "Natural Fiber Innovation", ...(site||{}) };
  return (
    <footer className="bg-forest text-cream/90">
      <div className="container-shell py-14 md:py-18">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-4">
            <div className="flex items-center gap-3">
              <Image src="/logo/logo.jpeg" alt="Canaveda logo" width={54} height={54} className="h-12 w-12 object-contain" />
              <div>
                <p className="font-heading text-2xl font-bold tracking-[0.08em] text-cream">{s.name}</p>
              </div>
            </div>
            <p className="mt-6 max-w-sm text-[0.93rem] leading-7 text-cream/72">{s.description}</p>
            <div className="mt-6 flex gap-3">
              {[{ Icon: Linkedin, label: "LinkedIn", href: siteData.socials.linkedin }, { Icon: Instagram, label: "Instagram", href: siteData.socials.instagram }, { Icon: Youtube, label: "YouTube", href: siteData.socials.youtube }].map(({ Icon, label, href }) => (
                <a key={label} href={href} target="_blank" rel="noreferrer" aria-label={label} className="footer-social inline-flex h-10 w-10 items-center justify-center rounded-full border border-cream/20 text-cream/75 hover:bg-cream/10 hover:text-cream transition-colors">
                  <Icon size={17} />
                </a>
              ))}
            </div>
          </div>
          <div className="lg:col-span-4">
            <p className="text-xs font-semibold tracking-[0.2em] uppercase text-sand">Navigation</p>
            <ul className="mt-5 grid grid-cols-2 gap-x-6 gap-y-2.5">
              {links.map((l) => (
                <li key={l.href + l.label}><Link href={l.href} className="footer-link text-[0.88rem] text-cream/72 hover:text-cream transition-colors inline-flex items-center gap-1">{l.label}</Link></li>
              ))}
            </ul>
          </div>
          <div className="lg:col-span-4">
            <p className="text-xs font-semibold tracking-[0.2em] uppercase text-sand">Contact</p>
            <ul className="mt-5 space-y-4 text-[0.88rem] text-cream/72">
              <li className="flex gap-3"><MapPin size={17} className="text-sand shrink-0 mt-0.5" /><span>{s.address}</span></li>
              <li className="flex gap-3"><Mail size={17} className="text-sand shrink-0 mt-0.5" /><a href={`mailto:${s.email}`} className="hover:text-cream">{s.email}</a></li>
            </ul>
            <div className="mt-7 border border-cream/15 bg-cream/5 p-5">
              <p className="font-heading text-lg text-cream">Build with natural fibers.</p>
              <p className="mt-2 text-sm text-cream/65">Explore partnership, product development and research collaboration.</p>
              <Link href="/partnerships" className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-sand hover:text-cream">Partner With Us <ArrowUpRight size={15} /></Link>
            </div>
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
