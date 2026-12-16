import { Container } from "@canaveda/ui";
import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { getPublishedContentPage } from "@/lib/content";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const page = await getPublishedContentPage(slug);

  return page
    ? {
        title: page.seoTitle || page.title,
        description: page.seoDescription || page.excerpt || undefined,
        alternates: { canonical: `/pages/${page.slug}` },
      }
    : { title: "Page not found" };
}

function ContentBody({ body }: { body: string }) {
  const blocks = body
    .split(/\n{2,}/)
    .map((block) => block.trim())
    .filter(Boolean);

  return (
    <div className="grid gap-5">
      {blocks.map((block, index) =>
        block.startsWith("## ") ? (
          <h2 key={index} className="mt-4 font-display text-2xl">
            {block.slice(3)}
          </h2>
        ) : (
          <p
            key={index}
            className="whitespace-pre-line text-base leading-relaxed text-muted-foreground"
          >
            {block}
          </p>
        ),
      )}
    </div>
  );
}

export default async function ContentPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const page = await getPublishedContentPage(slug);

  if (!page) {
    notFound();
  }

  return (
    <main id="main">
      <Container className="max-w-3xl py-14 lg:py-20">
        <h1 className="mt-3 font-display text-4xl leading-tight sm:text-5xl">{page.title}</h1>
        {page.excerpt ? (
          <p className="mt-5 text-lg leading-relaxed text-muted-foreground">{page.excerpt}</p>
        ) : null}
        <div className="mt-10 border-t border-border pt-8">
          <ContentBody body={page.body} />
        </div>
      </Container>
    </main>
  );
}
