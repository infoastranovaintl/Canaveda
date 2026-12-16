import Link from "next/link";

import { buttonVariants } from "@canaveda/ui";

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-2xl flex-col justify-center px-6 py-20">
      <h1 className="mt-4 font-display text-4xl leading-tight sm:text-5xl">
        This page is not here.
      </h1>
      <p className="mt-4 max-w-md text-base leading-relaxed text-muted-foreground">
        The address may have changed, or the page may not be part of the site yet.
      </p>
      <div className="mt-8">
        <Link href="/" className={buttonVariants()}>
          Return home
        </Link>
      </div>
    </main>
  );
}
