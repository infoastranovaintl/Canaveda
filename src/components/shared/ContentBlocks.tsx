import Image from "next/image";
import { Reveal } from "@/components/shared/Reveal";
import { contentIcons } from "@/lib/content-icons";

export type ContentBlock = {
  type: "text" | "cards" | "stats" | "quote";
  title?: string;
  intro?: string;
  paragraphs?: string[];
  image?: string;
  imageAlt?: string;
  reverse?: boolean;
  tone?: "light" | "cream" | "botanical" | "forest";
  note?: string;
  numbered?: boolean;
  columns?: 2 | 3 | 4;
  items?: any[];
  list?: { items: string[]; numbered?: boolean };
};

const tones: Record<string, string> = {
  light: "bg-offwhite",
  cream: "bg-cream",
  botanical: "bg-botanical",
  forest: "bg-forest text-cream",
};

function Section({ block, children }: { block: ContentBlock; children: React.ReactNode }) {
  return <section className={`section-pad ${tones[block.tone || "light"]}`}>{children}</section>;
}

function TextBlock({ block }: { block: ContentBlock }) {
  const light = block.tone === "forest";
  return (
    <Section block={block}>
      <div className="container-shell">
        <div className={`grid gap-12 ${block.image ? "lg:grid-cols-2 lg:items-center" : ""}`}>
          <div className={block.image && block.reverse ? "lg:order-2" : ""}>
            {block.title && <h2 className={`section-title ${light ? "section-title-light" : ""}`}>{block.title}</h2>}
            {(block.paragraphs || []).map((p) => (
              <p key={p} className={`mt-6 leading-8 ${light ? "text-cream/75" : "text-ink/75"}`}>{p}</p>
            ))}
            {block.list && (
              <ol className="mt-8 space-y-4">
                {block.list.items.map((item, index) => (
                  <li key={item} className="flex items-start gap-4">
                    {block.list?.numbered && (
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-forest text-xs font-semibold text-cream">{index + 1}</span>
                    )}
                    <p className={`pt-1 font-heading font-semibold ${light ? "text-cream" : "text-forest"}`}>{item}</p>
                  </li>
                ))}
              </ol>
            )}
          </div>
          {block.image && (
            <div className={`relative min-h-[380px] overflow-hidden rounded-[1.75rem] ${block.reverse ? "lg:order-1" : ""}`}>
              <Image src={block.image} alt={block.imageAlt || block.title || ""} fill className="object-cover" sizes="(max-width:1024px) 100vw, 50vw" />
            </div>
          )}
        </div>
      </div>
    </Section>
  );
}

function CardsBlock({ block }: { block: ContentBlock }) {
  const light = block.tone === "forest";
  const cols = block.columns === 4 ? "sm:grid-cols-2 lg:grid-cols-4" : block.columns === 2 ? "md:grid-cols-2" : "sm:grid-cols-2 lg:grid-cols-3";
  return (
    <Section block={block}>
      <div className="container-shell">
        {block.title && <h2 className={`section-title ${light ? "section-title-light" : ""}`}>{block.title}</h2>}
        {block.intro && <p className={`mt-5 max-w-3xl leading-8 ${light ? "text-cream/75" : "text-ink/75"}`}>{block.intro}</p>}
        <div className={`mt-12 grid gap-6 ${cols}`}>
          {(block.items || []).map((item, i) => {
            const Icon = contentIcons[item.icon] || contentIcons.Leaf;
            const highlight = item.highlight;
            return (
              <Reveal key={item.title} delay={i * 40}>
                <div className={`h-full rounded-3xl border p-7 ${highlight ? "border-forest bg-forest text-cream" : light ? "border-cream/15" : "border-beige/50 bg-cream"}`}>
                  <Icon size={28} strokeWidth={1.4} className={highlight ? "text-beige" : light ? "text-beige" : "text-natural"} />
                  {block.numbered && <p className={`mt-4 text-[0.68rem] font-semibold uppercase tracking-[0.16em] ${light ? "text-beige/70" : "text-natural"}`}>Stage {i + 1}</p>}
                  <h3 className={`mt-2 font-heading text-xl font-semibold ${highlight ? "text-cream" : light ? "text-cream" : "text-forest"}`}>{item.title}</h3>
                  <p className={`mt-3 text-sm leading-7 ${highlight ? "text-cream/75" : light ? "text-cream/70" : "text-ink/70"}`}>{item.text}</p>
                </div>
              </Reveal>
            );
          })}
        </div>
        {block.note && <p className={`mt-8 max-w-3xl text-sm ${light ? "text-cream/55" : "text-ink/55"}`}>{block.note}</p>}
      </div>
    </Section>
  );
}

function StatsBlock({ block }: { block: ContentBlock }) {
  const light = block.tone === "forest";
  return (
    <Section block={block}>
      <div className="container-shell grid gap-10 lg:grid-cols-2 lg:items-center">
        <div>
          {block.title && <h2 className={`section-title ${light ? "section-title-light" : ""}`}>{block.title}</h2>}
          {block.intro && <p className={`mt-6 leading-8 ${light ? "text-cream/75" : "text-ink/75"}`}>{block.intro}</p>}
        </div>
        <div className="grid grid-cols-2 gap-6">
          {(block.items || []).map((item, i) => (
            <Reveal key={item.label} delay={i * 60}>
              <div className={`rounded-2xl border p-6 ${light ? "border-cream/15" : "border-beige/60 bg-cream"}`}>
                <p className={`font-heading text-3xl font-bold ${light ? "text-beige" : "text-forest"}`}>{item.value}</p>
                <p className={`mt-2 text-sm ${light ? "text-cream/70" : "text-ink/65"}`}>{item.label}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </Section>
  );
}

function QuoteBlock({ block }: { block: ContentBlock }) {
  return (
    <section className="bg-forest py-16 text-cream">
      <div className="container-shell text-center">
        <p className="font-heading text-2xl italic text-beige md:text-3xl">&ldquo;{block.title}&rdquo;</p>
      </div>
    </section>
  );
}

export function ContentBlocks({ blocks }: { blocks: ContentBlock[] }) {
  return (
    <>
      {blocks.map((block, i) => {
        if (block.type === "cards") return <CardsBlock key={i} block={block} />;
        if (block.type === "stats") return <StatsBlock key={i} block={block} />;
        if (block.type === "quote") return <QuoteBlock key={i} block={block} />;
        return <TextBlock key={i} block={block} />;
      })}
    </>
  );
}
