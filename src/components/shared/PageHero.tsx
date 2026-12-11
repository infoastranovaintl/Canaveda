import Image from "next/image";
import Link from "next/link";

type Props = {
  title: string;
  description?: string;
  image?: string | null;
  primary?: { label: string; href: string };
  secondary?: { label: string; href: string };
  compact?: boolean;
};

export function PageHero({ title, description, image, primary, secondary, compact }: Props) {
  return (
    <section className={`hero-media relative mx-auto mb-3 mt-3 flex w-[calc(100%-1rem)] max-w-[1520px] items-end overflow-hidden rounded-[1.75rem] bg-forest text-cream sm:rounded-[2.5rem] ${compact ? "min-h-[46vh]" : "min-h-[62vh]"}`}>
      {image && <Image src={image} alt={title} fill priority className="object-cover" sizes="100vw" />}
      <div className="absolute inset-0 bg-gradient-to-r from-forest/90 via-forest/65 to-forest/25" />
      <div className="absolute inset-0 bg-gradient-to-t from-forest/60 via-transparent to-forest/10" />
      <div className="relative container-shell py-16 md:py-24">
        <div className="max-w-3xl">
          <h1 className={`rise font-heading font-bold leading-[1.06] tracking-tight text-cream ${compact ? "text-4xl md:text-5xl" : "text-4xl md:text-6xl"}`}>{title}</h1>
          {description && <p className="rise mt-6 max-w-2xl text-base md:text-lg leading-8 text-cream/85" style={{ "--d": "0.12s" } as React.CSSProperties}>{description}</p>}
          {(primary || secondary) && (
            <div className="rise mt-8 flex flex-wrap gap-4" style={{ "--d": "0.22s" } as React.CSSProperties}>
              {primary && <Link href={primary.href} className="btn-primary !bg-beige !text-forest !border-beige hover:!bg-cream">{primary.label}</Link>}
              {secondary && <Link href={secondary.href} className="btn-outline-light">{secondary.label}</Link>}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
