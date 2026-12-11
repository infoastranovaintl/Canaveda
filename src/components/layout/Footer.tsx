import Link from "next/link";
import Image from "next/image";
import { Linkedin, Instagram, Youtube, Mail, MapPin, ArrowRight } from "lucide-react";

export function Footer({
  site,
  nav,
  content,
}: {
  site: any;
  nav: { label: string; href: string }[];
  content: any;
}) {
  const labelByHref = new Map<string, string>();
  for (const link of nav) {
    if (link?.href && link?.label && !labelByHref.has(link.href)) {
      labelByHref.set(link.href, link.label);
    }
  }

  const socials = [
    { Icon: Linkedin, label: "LinkedIn", href: site.socials?.linkedin },
    { Icon: Instagram, label: "Instagram", href: site.socials?.instagram },
    { Icon: Youtube, label: "YouTube", href: site.socials?.youtube },
  ].filter((s) => s.href);

  return (
    <footer className="bg-forest text-cream/90">
      <div className="container-shell py-14 md:py-18">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-4">
            <Link href="/" className="flex items-center gap-3" aria-label="Canaveda home">
              <Image src={site.logo} alt={site.name} width={54} height={54} className="h-12 w-12 object-contain" />
              <span className="font-heading text-2xl font-bold tracking-[0.08em] text-cream">{site.name}</span>
            </Link>
            <p className="mt-6 max-w-sm text-[0.93rem] leading-7 text-cream/70">{site.description}</p>

            <ul className="mt-6 space-y-3 text-[0.88rem] text-cream/70">
              <li className="flex gap-3"><MapPin size={16} className="mt-0.5 shrink-0 text-sand" /><span>{site.address}</span></li>
              <li className="flex gap-3"><Mail size={16} className="mt-0.5 shrink-0 text-sand" /><a href={`mailto:${site.email}`} className="hover:text-cream">{site.email}</a></li>
            </ul>

            {socials.length > 0 && (
              <div className="mt-6 flex gap-3">
                {socials.map(({ Icon, label, href }) => (
                  <a key={label} href={href} target="_blank" rel="noreferrer" aria-label={label} className="footer-social inline-flex h-10 w-10 items-center justify-center rounded-full border border-cream/20 text-cream/75 transition-colors hover:bg-cream/10 hover:text-cream">
                    <Icon size={17} />
                  </a>
                ))}
              </div>
            )}
          </div>

          {content.groups.map((group: any) => (
            <div key={group.title} className="lg:col-span-2">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-sand">{group.title}</p>
              <ul className="mt-5 space-y-2.5">
                {group.hrefs.filter((href: string) => labelByHref.has(href)).map((href: string) => (
                  <li key={href}>
                    <Link href={href} className="footer-link inline-flex text-[0.88rem] text-cream/70 transition-colors hover:text-cream">{labelByHref.get(href)}</Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          <div className="lg:col-span-4">
            <Link href="/partnerships" className="group relative block aspect-[4/3] overflow-hidden rounded-2xl">
              <Image
                src={content.cardImage}
                alt={content.cardTitle}
                fill
                sizes="(max-width:1024px) 100vw, 33vw"
                className="object-cover transition-transform duration-700 group-hover:scale-[1.04]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-forest via-forest/50 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-5">
                <p className="font-heading text-lg text-cream">{content.cardTitle}</p>
                <p className="mt-1 text-sm text-cream/70">{content.cardBody}</p>
                <span className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-sand group-hover:text-cream">
                  {content.cardCta} <ArrowRight size={15} />
                </span>
              </div>
            </Link>
          </div>
        </div>
      </div>

      <div className="border-t border-cream/10">
        <div className="container-shell flex flex-col gap-3 py-5 text-xs text-cream/50 md:flex-row md:items-center md:justify-between">
          <p>© {new Date().getFullYear()} {site.name}. All rights reserved.</p>
          <div className="flex gap-5">
            {content.legalLinks.map((link: any) => (
              <Link key={link.href} href={link.href} className="hover:text-cream/80">{link.label}</Link>
            ))}
            <Link href="/admin/login" className="hover:text-cream/80">{content.adminLabel}</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
