import { Container } from "@canaveda/ui";

import { Reveal } from "@/components/motion/reveal";

const workAreas = [
  {
    title: "Fibre research",
    text: "Understanding what each material can do, where it comes from and how it behaves.",
  },
  {
    title: "Yarn and fabric",
    text: "Developing preparation, spinning and weaving methods step by step.",
  },
  {
    title: "Finished textiles",
    text: "Designing useful pieces that show the character of the fibre instead of hiding it.",
  },
] as const;

export function DirectionPanel() {
  return (
    <section className="py-14 lg:py-20">
      <Container>
        <div className="feature-panel rounded-3xl px-6 py-14 sm:px-10 lg:px-16 lg:py-20">
          <div className="grid gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:gap-16">
            <div>
              <Reveal y={12}>
                <h2 className="max-w-2xl font-display text-4xl leading-tight text-balance sm:text-5xl">
                  Material honesty. Patient craft. Textiles made to last.
                </h2>
              </Reveal>
              <Reveal y={10} delay={0.06}>
                <p className="mt-6 max-w-xl text-base leading-relaxed text-panel-foreground/75">
                  The direction is long-term: understand the fibre, improve how it is prepared, and
                  design products that do not need to be replaced often. The work moves from
                  material study to yarn, fabric and finished form.
                </p>
              </Reveal>
            </div>

            <div className="self-end">
              <dl className="grid gap-6 border-t border-panel-foreground/20 pt-6">
                {workAreas.map((area, i) => (
                  <Reveal key={area.title} y={9} delay={0.03 * i}>
                    <div>
                      <dt className="font-medium">{area.title}</dt>
                      <dd className="mt-2 text-sm leading-relaxed text-panel-foreground/70">
                        {area.text}
                      </dd>
                    </div>
                  </Reveal>
                ))}
              </dl>
              <Reveal y={8} delay={0.14}>
                <p className="mt-8 text-sm leading-relaxed text-panel-foreground/60">
                  These are areas of work in development. They are not statements of current
                  production capacity or certification.
                </p>
              </Reveal>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
