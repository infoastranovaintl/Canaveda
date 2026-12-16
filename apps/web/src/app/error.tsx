"use client";

import { Button } from "@canaveda/ui";
import { useEffect } from "react";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Error reporting moves to Sentry in a later phase. Do not log user data.
    console.error("Application error", error.digest ?? error.name);
  }, [error]);

  return (
    <main className="mx-auto flex min-h-dvh max-w-2xl flex-col justify-center px-6 py-20">
      <h1 className="mt-4 font-display text-4xl leading-tight sm:text-5xl">
        The page could not be shown.
      </h1>
      <p className="mt-4 max-w-md text-base leading-relaxed text-muted-foreground">
        Try the request again. If the problem continues, return later.
      </p>
      <div className="mt-8">
        <Button onClick={reset}>Try again</Button>
      </div>
    </main>
  );
}
