export function SectionHeading({ title, intro, light = false }: { title: string; intro?: string; light?: boolean }) {
  return <div className="max-w-3xl">
    <h2 className={`font-heading text-3xl font-bold leading-tight tracking-tight md:text-4xl lg:text-5xl ${light ? "text-cream" : "text-forest"}`}>{title}</h2>
    {intro && <p className={`mt-5 text-[1rem] leading-8 ${light ? "text-cream/72" : "text-ink/70"}`}>{intro}</p>}
  </div>;
}
