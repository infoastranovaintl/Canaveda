import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col bg-background">
      <header className="border-b border-border">
        <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-5 sm:px-8">
          <Link href="/" aria-label="CANAVEDA home">
            <Image
              src="/brand/canaveda-wordmark.svg"
              alt=""
              width={1011}
              height={148}
              priority
              unoptimized
              className="h-5 w-auto dark:brightness-0 dark:invert sm:h-6"
            />
          </Link>
          <Link
            href="/"
            className="text-sm text-muted-foreground underline-offset-4 transition-colors hover:text-foreground hover:underline"
          >
            Back to store
          </Link>
        </div>
      </header>
      <main id="main" className="flex flex-1 items-center justify-center px-5 py-12 sm:py-16">
        {children}
      </main>
    </div>
  );
}
