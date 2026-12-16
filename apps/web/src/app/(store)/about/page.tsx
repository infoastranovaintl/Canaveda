import { Button, Container } from "@canaveda/ui";
import type { Metadata } from "next";
import Link from "next/link";

import { Reveal } from "@/components/motion/reveal";

export const metadata: Metadata = {
  title: "About",
  description:
    "CANAVEDA is a natural-fibre company working with hemp, nettle, flax, banana fibre and other fibres.",
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  return (
    <main id="main">
      <Container className="py-14 lg:py-24">
        <Reveal immediate y={10} className="max-w-3xl">
          <h1 className="mt-3 font-display text-5xl leading-[1.02] sm:text-6xl">
            Material honesty.
            <br />
            Patient craft.
          </h1>
          <p className="mt-8 text-lg leading-relaxed text-muted-foreground">
            CANAVEDA is a natural-fibre company with a Nepal association. The work starts with the
            fibre: what it is, where it comes from and how it behaves. From there, the work moves
            toward yarn, fabric and useful finished textiles.
          </p>
        </Reveal>

        <div className="mt-16 grid gap-10 border-t border-border pt-10 md:grid-cols-3">
          <Reveal y={10}>
            <section>
              <h2 className="font-display text-2xl">Material study</h2>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                Hemp, nettle, flax, banana fibre, cotton and wool form the material territory. Each
                fibre has its own character, supply chain and best use.
              </p>
            </section>
          </Reveal>
          <Reveal y={10} delay={0.05}>
            <section>
              <h2 className="font-display text-2xl">Yarn and cloth</h2>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                The direction is to understand preparation, spinning and weaving step by step, then
                design pieces that show the character of the fibre.
              </p>
            </section>
          </Reveal>
          <Reveal y={10} delay={0.1}>
            <section>
              <h2 className="font-display text-2xl">Clear product facts</h2>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                Product pages list only the fibre content, origin and care that staff have
                confirmed. Certifications and production claims are not added without evidence.
              </p>
            </section>
          </Reveal>
        </div>

        <Reveal y={12}>
          <div className="feature-panel mt-14 rounded-3xl px-6 py-12 sm:px-10 lg:px-14">
            <h2 className="max-w-2xl font-display text-3xl leading-tight sm:text-4xl">
              Start with the material. Keep what is worth keeping.
            </h2>
            <div className="mt-7 flex flex-wrap gap-3">
              <Button
                asChild
                variant="outline"
                className="border-panel-foreground/40 text-panel-foreground"
              >
                <Link href="/shop">Shop the collection</Link>
              </Button>
              <Button
                asChild
                variant="ghost"
                className="border-panel-foreground/30 text-panel-foreground"
              >
                <Link href="/materials">Explore the fibres</Link>
              </Button>
            </div>
          </div>
        </Reveal>
      </Container>
    </main>
  );
}
