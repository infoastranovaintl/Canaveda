import { Container } from "@canaveda/ui";

export type LegalSection = {
  id: string;
  title: string;
  paragraphs?: readonly string[];
  bullets?: readonly string[];
};

type LegalPageProps = {
  title: string;
  updated: string;
  updatedLabel: string;
  intro: string;
  sections: readonly LegalSection[];
  contact: {
    title: string;
    paragraphs: readonly string[];
  };
};

export function LegalPage({
  title,
  updated,
  updatedLabel,
  intro,
  sections,
  contact,
}: LegalPageProps) {
  return (
    <main id="main">
      <Container className="py-14 lg:py-20">
        <div className="max-w-3xl">
          <p className="text-[11px] font-medium tracking-[0.18em] text-muted-foreground uppercase">
            Legal
          </p>
          <h1 className="mt-3 font-display text-4xl leading-tight sm:text-5xl">{title}</h1>
          <p className="mt-4 text-sm text-muted-foreground">
            Last updated{" "}
            <time dateTime={updated} className="text-foreground">
              {updatedLabel}
            </time>
          </p>
          <p className="mt-6 text-lg leading-relaxed text-muted-foreground">{intro}</p>
        </div>

        <div className="mt-12 grid gap-10 border-t border-border pt-10 lg:grid-cols-[210px_minmax(0,1fr)] lg:gap-16">
          <aside className="hidden lg:block">
            <nav aria-label="On this page" className="lg:sticky lg:top-28">
              <p className="text-[11px] font-medium tracking-[0.16em] text-muted-foreground uppercase">
                On this page
              </p>
              <ol className="mt-4 grid gap-2 text-sm text-muted-foreground">
                {sections.map((section) => (
                  <li key={section.id}>
                    <a
                      href={`#${section.id}`}
                      className="underline-offset-4 transition-colors hover:text-foreground hover:underline"
                    >
                      {section.title}
                    </a>
                  </li>
                ))}
              </ol>
            </nav>
          </aside>

          <div className="max-w-3xl">
            <details className="rounded-2xl border border-border bg-surface px-4 py-3 lg:hidden">
              <summary className="cursor-pointer text-sm font-medium text-foreground">
                On this page
              </summary>
              <ol className="mt-3 grid gap-2 text-sm text-muted-foreground">
                {sections.map((section) => (
                  <li key={section.id}>
                    <a
                      href={`#${section.id}`}
                      className="underline-offset-4 transition-colors hover:text-foreground hover:underline"
                    >
                      {section.title}
                    </a>
                  </li>
                ))}
              </ol>
            </details>

            <div className="mt-8 grid gap-10 lg:mt-0">
              {sections.map((section) => (
                <section key={section.id} id={section.id} className="scroll-mt-28">
                  <h2 className="font-display text-2xl leading-tight sm:text-[1.7rem]">
                    {section.title}
                  </h2>
                  {section.paragraphs?.map((paragraph, index) => (
                    <p key={index} className="mt-3 text-base leading-relaxed text-muted-foreground">
                      {paragraph}
                    </p>
                  ))}
                  {section.bullets?.length ? (
                    <ul className="mt-4 grid gap-2">
                      {section.bullets.map((bullet, index) => (
                        <li
                          key={index}
                          className="flex gap-3 text-base leading-relaxed text-muted-foreground"
                        >
                          <span
                            aria-hidden="true"
                            className="mt-[0.7em] size-1.5 shrink-0 rounded-full bg-border-strong"
                          />
                          <span>{bullet}</span>
                        </li>
                      ))}
                    </ul>
                  ) : null}
                </section>
              ))}
            </div>

            <div className="mt-12 rounded-2xl border border-border bg-surface px-5 py-5 sm:px-6">
              <h2 className="font-display text-2xl">{contact.title}</h2>
              {contact.paragraphs.map((paragraph, index) => (
                <p key={index} className="mt-3 text-base leading-relaxed text-muted-foreground">
                  {paragraph}
                </p>
              ))}
            </div>
          </div>
        </div>
      </Container>
    </main>
  );
}
